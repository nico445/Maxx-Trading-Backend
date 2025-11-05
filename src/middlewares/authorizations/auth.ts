// src/middlewares/authorizations/auth.ts
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { userService } from "../../services/index.js";
import config from "../../config/config.js";

const auth = async (req: Request, res: Response, next: NextFunction) => {
  const apiSecret = req.header("x-api-secret");

  // 0) Bypass por x-api-secret (tu caso de envío de mensajes)
  if (apiSecret && apiSecret === config.code.send_message) {
    req.superAdmin = {
      email: config.superadmin.email,
      role: "Superadmin",
      source: "Local",
    };
    return next();
  }

  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied." });
  }

  try {
    // 1) Decodificar token
    const decoded = jwt.verify(token, config.jwt.secret_key) as {
      userId?: string | number;
      id?: string | number;
      firstName?: string;
      lastName?: string;
      email: string;
      role: string;
      channels?: number[];
      v?: number; // <-- versión del token
      iat: number;
      exp?: number;
      source: string;
    };

    // 2) Superadmin (sin versionado) -> dejar pasar
    if (
      decoded.email === config.superadmin.email &&
      decoded.role === "Superadmin"
    ) {
      req.superAdmin = {
        email: decoded.email,
        role: "Superadmin",
        source: "Local",
      };
      return next();
    }

    // 3) Buscar usuario local (preferir id; si no, por email)
    const byId = decoded.id ?? decoded.userId;
    let user =
      (byId && (await userService.getBy({ id: Number(byId) }))) ||
      (decoded.email && (await userService.getBy({ email: decoded.email })));

    // 3.a) Si NO existe usuario local => flujo "externo" (lo que ya tenías)
    if (!user) {
      // OJO: sin usuario local NO podemos verificar token_version.
      // Si quieres cerrar sesiones también aquí, hagamos upsert local en el login.
      if (decoded.id && decoded.email) {
        req.user = {
          id: decoded.id.toString(),
          firstName: decoded.firstName,
          lastName: decoded.lastName,
          email: decoded.email,
          role: decoded.role || "User",
          channels: decoded.channels || [],
          external: true,
          source: decoded.source,
        };
        return next();
      }
      return res
        .status(401)
        .json({ message: "Invalid token or user does not exist" });
    }

    // 4) Verificación de rol básico (sigues usando tu AuthRoleMiddleware después)
    const allowedRoles = ["Admin", "Publisher", "User", "Superadmin"];
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "Access denied for this role" });
    }

    // 5) 🔐 Comparar versión del token vs DB
    //     - Si el token NO trae 'v' o no coincide => sesión revocada por nuevo login
    if (typeof decoded.v !== "number" || decoded.v !== user.tokenVersion) {
      return res
        .status(401)
        .json({ code: "session_revoked", message: "Sesión cerrada en otro dispositivo" });
    }

    // 6) Adjuntar usuario a la request
    req.user = {
      id: user.id?.toString() || "",
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      source: decoded.source,
      external: false,
    };

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export default auth;
