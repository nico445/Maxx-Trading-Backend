import express, { Router } from "express";
import ChannelController from "../../controllers/channel/ChannelController.js";
import { uploadSingleImage } from "../../coudinary/cloudinary.js";
import {
  validateCreateChannel,
  validateIdChannel,
  validateUpdateChannel,
} from "../../middlewares/validations/validators/channel/channelValidations.js";
import auth from "../../middlewares/authorizations/auth.js";
import AuthRoleMiddleware from "../../middlewares/authorizations/authRole.js";
import { UserRole } from "../../models/user/User.js";

const router: Router = express.Router();

router.get("/", auth, ChannelController.getChannels);

router.get(
  "/channel/:id",
  auth,
  validateIdChannel,
  ChannelController.getChannelById
);

router.post(
  "/",
  uploadSingleImage,
  validateCreateChannel,
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  ChannelController.createChannel
);

router.patch(
  "/channel/:id",
  uploadSingleImage,
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateUpdateChannel,
  ChannelController.updateChannel
);

router.delete(
  "/:id",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateIdChannel,
  ChannelController.deleteChannel
);

router.patch(
  "/channel/:id/archive",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN]),
  validateIdChannel,
  ChannelController.toggleArchiveChannel
);

export default router;
