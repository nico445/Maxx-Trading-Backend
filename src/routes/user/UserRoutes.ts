import express, { Router } from "express";
import {
  validateCreateUser,
  validateDeleteUser,
  validateUpdateUser,
  validateUserById,
  validateChangePassword,
} from "../../middlewares/validations/validators/user/userValidators.js";
import UserController from "../../controllers/user/UserController.js";
import auth from "../../middlewares/authorizations/auth.js";
import { UserRole } from "../../models/user/User.js";
import AuthRoleMiddleware from "../../middlewares/authorizations/authRole.js";

const router: Router = express.Router();

router.get(
  "/",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  UserController.getAllUsers
);

router.get(
  "/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateUserById,
  UserController.getUserById
);

router.post(
  "/",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateCreateUser,
  UserController.createUser
);

router.patch(
  "/user/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateUpdateUser,
  UserController.updateUser
);

router.get(
  "/user/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateUpdateUser,
  UserController.updateUser
);

router.patch(
  "/user/:id/delete",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateDeleteUser,
  UserController.deleteUser
);

router.patch(
  "/user/:id/status",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateDeleteUser, // Este ya valida el ID, así que puede mantenerse
  UserController.toggleUserStatus
);
router.patch(
  "/user/:id/password",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateChangePassword,
  UserController.changePassword
);


export default router;
