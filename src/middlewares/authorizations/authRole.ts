import { Request, Response, NextFunction } from "express";
import { UserRole } from "../../models/user/User.js";

const AuthRoleMiddleware =
  (requiredRoles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    // Extrae la información de autenticación del usuario o superadmin
    const user = req.user || req.superAdmin || req.admin || req.publisher;
    console.log(user);
    // Si no hay un usuario autenticado, retorna error
    if (!user) {
      res.status(401).json({ error: true, message: "Authentication required" });
      return;
    }

    // Si el rol del usuario está permitido, continúa
    if (requiredRoles.includes(user.role as UserRole)) {
      return next();
    } else {
      throw new Error(
        "You do not have sufficient permissions to access this resource"
      );
    }
  };

export default AuthRoleMiddleware;
