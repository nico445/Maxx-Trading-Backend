import { NextFunction, Request, Response } from "express";
import {
  messageReactionService,
  messageService,
} from "../../../../services/index.js";
import { NotFoundError } from "../../../../utils/errors/errors.js";

export const validateReactToMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { messageId } = req.body;
  try {
    const message = await messageService.getBy({ id: Number(messageId) }, [
      "chat",
    ]);
    if (!message) {
      throw new NotFoundError("Message not found");
    }
    res.locals.message = message;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
