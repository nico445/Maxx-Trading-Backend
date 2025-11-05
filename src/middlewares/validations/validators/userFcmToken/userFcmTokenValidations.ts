import { NextFunction, Request, Response } from "express";
import { userFcmTokenService } from "../../../../services/index.js";
import { ClientError } from "../../../../utils/errors/errors.js";

export const validateCreateUserFcmToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const email =
    req.user?.email ||
    req.superAdmin?.email ||
    req.publisher?.email ||
    req.admin?.email;

  const source =
    req.user?.source ||
    req.superAdmin?.source ||
    req.publisher?.source ||
    req.admin?.source;

  console.log("email:", email, typeof email); // <-- chequea claramente
  console.log("source:", source, typeof source); // <-- chequea claramente

  try {
    if (!email || !source) {
      throw new ClientError(
        `User is not authenticated: email(${email}), source(${source})`
      );
    }

    const userToken = await userFcmTokenService.getBy({ email, source });
    res.locals.userToken = userToken;
    res.locals.email = email;
    res.locals.source = source;
    next();
  } catch (error) {
    console.error("Error en validateCreateUserFcmToken:", error);
    next(error);
  }
};

export const validateDeleteUserFcmToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const email = req.user?.email || req.superAdmin?.email;
  const source = req.user?.source || req.superAdmin?.source;
  try {
    console.log(email, source);
    console.log("SuperAdmin", email);

    if (!email || !source) {
      throw new ClientError("User is not authenticated");
    }
    const userToken = await userFcmTokenService.getBy({ email, source });
    if (!userToken) {
      throw new ClientError("User FCM token not found");
    }
    res.locals.userToken = userToken;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
