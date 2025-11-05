import { NextFunction, Request, Response } from "express";
import { response } from "../../utils/response/response.js";
import { messageReactionService } from "../../services/index.js";

const getMessageReactions = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const message = res.locals.message;
  try {
    const messageReactions = await messageReactionService.getAll(message.id);
    response(res, 200, messageReactions);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const reactToMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { reaction } = req.body;
  const message = res.locals.message;
  const email = req.user?.email;

  try {
    if (!email) {
      throw new Error("User email is required");
    }

    const result = await messageReactionService.reactOrUpdateOrDelete({
      message,
      email,
      reaction,
    });

    const { type, messageReaction, previouslyReaction } = result;

    if (type === "deleted") {
      req.io.to(message.chat.id.toString()).emit("messageReactionDeleted", {
        messageReactionId: messageReaction.id,
        previouslyReaction,
      });
    } else {
      req.io.to(message.chat.id.toString()).emit("messageReaction", {
        messageReaction,
        type,
        ...(previouslyReaction && { previouslyReaction }),
      });
    }

    response(res, 200, {
      message: `Reaction ${type} successfully`,
      ...(previouslyReaction && { previouslyReaction }),
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export default {
  getMessageReactions,
  reactToMessage,
};
