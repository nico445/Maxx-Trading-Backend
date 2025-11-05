import { NextFunction, Request, Response } from "express";
import axios from "axios";
import FormData from "form-data";
import config from "../../config/config.js";
import { generateJWTToken, isValidPassword } from "../../utils/index.js";
import {
  blacklistService,
  userChannelService,
  userService,
} from "../../services/index.js";
import { UserStatus, User, UserRole } from "../../models/user/User.js";
import { ClientError, UnauthorizedError } from "../../utils/errors/errors.js";
import {
  IAuthCredentials,
  IUserData,
} from "../../interfaces/session/sessionInterfaces.js";
import { AppDataSource } from "../../config/database.js";
import bcrypt from "bcryptjs";
import { IUser } from "../../interfaces/models/user/UserInterface.js";

/**
 * Sube la versión del token del usuario e inmediatamente firma un JWT con esa versión.
 * Esto invalida todas las sesiones anteriores (web y móvil).
 */
const signWithBumpedVersion = async (userId: number, basePayload: any) => {
  const repo = AppDataSource.getRepository(User);
  // 1) Incrementar versión => invalida tokens anteriores
  await repo.increment({ id: userId }, "tokenVersion", 1);
  // 2) Leer versión actualizada
  const updated = await repo.findOneByOrFail({ id: userId });
  // 3) Firmar el JWT incluyendo v = tokenVersion actual
  return generateJWTToken({ ...basePayload, v: updated.tokenVersion });
};

const signIn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const credentials: IAuthCredentials = req.body;

    // 0) Superadmin
    const superAdminToken = await validateSuperAdmin(credentials);
    if (superAdminToken) {
      return res.status(200).json({ token: superAdminToken });
    }

    if (credentials.email) {
      const blackListUser = await blacklistService.getBy({
        email: credentials.email,
      });
      if (blackListUser) {
        throw new UnauthorizedError("User account is deactivated");
      }
    }

    // 1) Intento contra backend externo A (large trader)
    let authResponse: any;
    let urlUsed = "";
    try {
      authResponse = await makeAuthRequest(
        config.url_back.url_large_trader,
        credentials
      );
      urlUsed = config.url_back.url_large_trader;
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return res.status(403).json({ error: true, message: error.message });
      }
      throw error;
    }

    // 2) Si dijo "no", pruebo contra backend externo B (maxx_merghetti)
    if (authResponse.result === "no") {
      try {
        authResponse = await makeAuthRequest(
          config.url_back.url_maxx_merghetti,
          credentials
        );
        urlUsed = config.url_back.url_maxx_merghetti;
      } catch (error) {
        if (error instanceof UnauthorizedError) {
          return res.status(403).json({ error: true, message: error.message });
        }
        throw error;
      }

      // 3) Si ambos dijeron "no" y tengo email+password → login local
      if (
        authResponse.result === "no" &&
        credentials.email &&
        credentials.password
      ) {
        const localToken = await validateLocalUser(
          credentials.email,
          credentials.password
        );
        if (localToken) {
          return res.status(200).json({ token: localToken });
        }
      }
    }

    // 4) Alguno de los externos validó
    if (authResponse.result !== "no") {
      const repo = AppDataSource.getRepository(User);

      // Traer usuario local por email (si existe)
      let localUser = await userService.getBy({ email: authResponse.email });

      // Base del payload para el JWT (ID definitivo se pisa abajo)
      const basePayload: any = {
        userId: localUser?.id ?? authResponse.id,
        id: localUser?.id ?? authResponse.id,
        email: authResponse.email,
        channels: authResponse.channels || null,
        role: "User", // el rol real lo seguirá validando el middleware
        source:
          urlUsed === config.url_back.url_large_trader
            ? "large_trader"
            : "maxx_merghetti",
      };

      // 🔧 Asegurar usuario no nulo (upsert si no existe)
      let ensuredUser: IUser;

      if (!localUser) {
        const randomPass = Math.random().toString(36).slice(2);
        const hashed = await bcrypt.hash(randomPass, 10);

        const entity = repo.create({
          firstName: authResponse.firstName ?? "User",
          lastName: authResponse.lastName ?? "",
          email: authResponse.email,
          password: hashed,
          role: UserRole.PUBLISHER, // rol por defecto
          // tokenVersion se inicializa en 0 por defecto
        });

        const created = await repo.save(entity);

        ensuredUser = {
          id: created.id,
          firstName: created.firstName,
          lastName: created.lastName,
          email: created.email,
          password: created.password,
          tokenVersion: created.tokenVersion ?? 0,
          status: created.status,
          role: created.role,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
        };
      } else {
        ensuredUser = localUser;
      }

      // Pisamos los IDs del payload con el ID definitivo asegurado
      basePayload.userId = ensuredUser.id!;
      basePayload.id = ensuredUser.id!;

      // 🔐 SIEMPRE firmamos con versión (revoca sesiones previas en web y móvil)
      const token = await signWithBumpedVersion(ensuredUser.id!, basePayload);
      return res.status(200).json({ token });
    }

    return res.status(401).json({ message: "Invalid credentials" });
  } catch (error) {
    console.error("Error en autenticación:", error);
    if (error instanceof UnauthorizedError) {
      return res.status(403).json({ error: true, message: error.message });
    }
    next(error);
  }
};

const validateSuperAdmin = async (
  credentials: IAuthCredentials
): Promise<string | null> => {
  const { email, password } = credentials;
  if (
    email === config.superadmin.email &&
    password === config.superadmin.password
  ) {
    return generateJWTToken({
      email: config.superadmin.email,
      role: "Superadmin",
      // Superadmin no usa token_version; lo dejamos quieto.
    });
  }
  return null;
};

const createFormData: (credentials: IAuthCredentials) => FormData = (
  credentials
) => {
  const formData = new FormData();
  const { googleid, email, password } = credentials;
  if (googleid) {
    formData.append("googleid", googleid);
  } else if (email && password) {
    formData.append("username", email);
    formData.append("password", password);
  } else {
    throw new Error("Invalid credentials format");
  }
  return formData;
};

const makeAuthRequest = async (
  url: string,
  credentials: IAuthCredentials
): Promise<any> => {
  try {
    const formData = createFormData(credentials);
    const response = await axios.post(url, formData, {
      headers: formData.getHeaders(),
    });
    return response.data;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new Error(`Authentication request failed: ${error}`);
  }
};

const generateUserToken = (userData: IUserData): string => {
  // Compatibilidad: no se usa para versionado; login local ya firma con v usando signWithBumpedVersion
  return generateJWTToken({
    userId: userData.id,
    id: userData.id,
    email: userData.email,
    channels: userData.Channels || null,
    role: userData.role || "User",
    source: userData.source || "local",
  });
};

const validateLocalUser = async (email: string, password: string) => {
  try {
    const user = await userService.getBy({ email });
    if (user && user.status === UserStatus.DELETED) {
      throw new UnauthorizedError("User are deleted");
    }

    if (user && (await isValidPassword(user, password))) {
      const userChannels = await userChannelService.getChannelsByUserId(
        user.id!
      );
      const channelIds = userChannels.map((uc) =>
        typeof uc.channel === "number" ? uc.channel : uc.channel.id
      );

      const basePayload = {
        userId: user.id!,
        id: user.id!,
        email: user.email,
        channels: channelIds.length > 0 ? channelIds : null,
        role: user.role,
        source: "local",
      };

      // 🔐 Cerrar otras sesiones: subir versión y firmar con v
      const token = await signWithBumpedVersion(user.id!, basePayload);
      return token;
    }
    return null;
  } catch (error) {
    if (error instanceof UnauthorizedError) throw error;
    throw new Error(`Authentication request failed: ${error}`);
  }
};

export default {
  signIn,
};
