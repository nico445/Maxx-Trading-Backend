import express, { Router } from "express";
import MessageController from "../../controllers/messages/MessageController.js";
import { uploadSingleImage } from "../../coudinary/cloudinary.js";
import {
  validateDeleteMessage,
  validatePinnedMessage,
  validateSendMessage,
  validateSendScheduledMessage,
  validateUpdateMessage,
} from "../../middlewares/validations/validators/chat/messageValidations.js";
import auth from "../../middlewares/authorizations/auth.js";
import AuthRoleMiddleware from "../../middlewares/authorizations/authRole.js";
import { UserRole } from "../../models/user/User.js";

const router: Router = express.Router();

router.get("/channel/:channelId", auth, MessageController.getChatIdByChannel);

router.get(
  "/pinned-message/chat/:chatId",
  auth,
  MessageController.getPinnedMessage
);

router.get("/chat/:chatId", auth, MessageController.getAllMessageByChatId);

router.post(
  "/",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  uploadSingleImage,
  validateSendMessage,
  MessageController.sendNewMessage
);

router.post(
  "/scheduledMessage",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  uploadSingleImage,
  validateSendScheduledMessage,
  MessageController.sendScheduledMessage
);

router.patch(
  "/pinned-message",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validatePinnedMessage,
  MessageController.pinnedMessage
);

router.patch(
  "/message/:messageId",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  uploadSingleImage,
  validateUpdateMessage,
  MessageController.updateMessage
);

router.delete(
  "/message/:messageId",
  auth,
  AuthRoleMiddleware([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.PUBLISHER]),
  validateDeleteMessage,
  MessageController.deleteMessage
);

export default router;
