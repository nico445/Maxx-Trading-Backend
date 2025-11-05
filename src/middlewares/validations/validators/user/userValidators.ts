import { NextFunction, Request, Response } from "express";
import { blacklistService, userService } from "../../../../services/index.js";
import { firstName } from "../../schemas/fields/user/userFields.js";
import { resErrors } from "../../../../utils/errors/resErrors.js";
import { response } from "../../../../utils/response/response.js";
import { validateSchema } from "../../../../utils/validation/validationFunction.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../../schemas/objects/user/userSchemas.js";
import { validateDataSchemas } from "../../index.js";
import { ClientError, NotFoundError } from "../../../../utils/errors/errors.js";
import { idSchema } from "../../schemas/objects/ids/idsSchema.js";

import { body } from "express-validator";
import validate from "../../validate.js";

export const validateUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    const findUser = await userService.getBy({ id: Number(id) });
    if (!findUser) {
      resErrors(res, 404, "User not found");
    }
    res.locals.user = findUser;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }

  next();
};

export const validateCreateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email } = req.body;
  try {
    validateDataSchemas(req.body, createUserSchema);
    const findUser = await userService.getBy({ email: email });
    if (findUser) {
      throw new ClientError("Email not available");
    }
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateUpdateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    validateDataSchemas(req.body, updateUserSchema);
    const user = await userService.getBy({ id: Number(id) });
    if (!user) {
      throw new NotFoundError("User not found");
    }
    res.locals.user = user;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateDeleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    validateDataSchemas({ id }, idSchema);
    const user = await userService.getBy({ id: parseInt(id) });
    if (!user) {
      throw new ClientError("User not found");
    }
    res.locals.user = user;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateDeactivateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const email = req.user?.email;
  try {
    if (!email) {
      throw new ClientError("Email is necesary");
    }
    const user = await blacklistService.getBy({ email: email });
    if (user) {
      throw new ClientError("User already deactivated");
    }
    res.locals.email = email;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
export const validateChangePassword = validate([
  body("newPassword")
    .exists()
    .withMessage("La contraseña es requerida")
    .isLength({ min: 6 })
    .withMessage("La contraseña debe tener al menos 6 caracteres"),
]);
