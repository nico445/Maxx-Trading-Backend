import { NextFunction, Response, Request } from "express";
import { validateDataSchemas } from "../../index.js";
import { sessionSchema } from "../../schemas/objects/user/userSchemas.js";
import config from "../../../../config/config.js";

// Middleware to validate user login data
export const validateSignIn = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email, password } = req.body;
  try {
    // Validate user data using Zod schemas
    validateDataSchemas(req.body, sessionSchema);

    // If the Superadmin is logging in, skip further validation
    if (email === config.superadmin.email) {
      return next();
    }
    // Proceed to the next middleware/controller
    next();
  } catch (error) {
    console.error(error); // Log the error for debugging
    next(error); // Pass the error to the error-handling middleware
  }
};
