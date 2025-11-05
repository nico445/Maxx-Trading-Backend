import express, { Router } from "express";
import auth from "../../middlewares/authorizations/auth.js";
import { validateReactToMessage } from "../../middlewares/validations/validators/chat/messageReactionValidations.js";
import MessageReactionsController from "../../controllers/messages/MessageReactionsController.js";

const router: Router = express.Router();

router.get("/reactions", auth, MessageReactionsController.getMessageReactions);

router.post(
  "/reaction",
  auth,
  validateReactToMessage,
  MessageReactionsController.reactToMessage
);

export default router;
