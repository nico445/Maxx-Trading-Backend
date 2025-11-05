import express, { Router } from "express";
import UserChannelController from "../../controllers/channel/UserChannelController.js";
import {
  validateGetUsersChannel,
  validateUpdateUserChannel,
} from "../../middlewares/validations/validators/channel/userChannelValidations.js";
import AuthRoleMiddleware from "../../middlewares/authorizations/authRole.js";
import { UserRole } from "../../models/user/User.js";
import auth from "../../middlewares/authorizations/auth.js";

const router: Router = express.Router();

router.get(
  "/channel/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateGetUsersChannel,
  UserChannelController.getUsersByChannel
);

router.patch(
  "/channel/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateUpdateUserChannel,
  UserChannelController.updateUserChannel
);

export default router;
