import { NextFunction, Request, Response } from "express";
import {
  chatService,
  messageService,
  pinnedMessageService,
  userChannelService,
  userService,
} from "../../../../services/index.js";
import { ClientError, NotFoundError } from "../../../../utils/errors/errors.js";
import { Chat } from "../../../../models/chat/Chat.js";
import { validateDataSchemas } from "../../index.js";
import {
  messageScheduled,
  messageUpdateFields,
} from "../../schemas/objects/message/messageSchemas.js";
import { MessageStatus } from "../../../../models/message/messageModel.js";
import { Channel } from "../../../../models/channel/Channel.js";
import { User, UserRole } from "../../../../models/user/User.js";

export const validateUserChannelAssignment = async (
  role: string,
  user: number,
  channel: number
) => {
  if (role === UserRole.PUBLISHER) {
    const canSend = await userChannelService.getBy({
      channel: { id: channel } as unknown as Channel,
      user: { id: user } as unknown as User,
    });

    console.log("canSend", canSend);

    if (!canSend) {
      throw new ClientError("User is not assigned to this channel");
    }
  }
};

export const validateSendMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { content, chatId } = req.body;
  const superAdmin = req.superAdmin;
  const user = req.user;

  try {
    if (!user && !superAdmin) {
      throw new NotFoundError("User not found");
    }
    if (!content && !req.file) {
      throw new ClientError("Message must have content or a file");
    }
    if (content) {
      validateDataSchemas({ content }, messageUpdateFields);
    }

    if (!chatId) {
      throw new ClientError("Chat ID is required");
    }

    const chat = await chatService.getBy({ id: Number(chatId) }, ["channelId"]);
    if (!chat) {
      throw new NotFoundError("Chat not found");
    }

    if (!user && !superAdmin) {
      throw new ClientError("User not found");
    }

    if (user && user.role === UserRole.PUBLISHER) {
      await validateUserChannelAssignment(
        user.role,
        Number(user.id),
        chat.channelId.id
      );
    }

    res.locals.chat = chat;
    res.locals.user = user;

    next();
  } catch (error) {
    console.log("🚨 Security Alert:", error);
    next(error);
  }
};

export const validateSendScheduledMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { content, scheduledAt, chatId } = req.body;
  const superAdmin = req.superAdmin;
  const user = req.user;
  try {
    if (!superAdmin && !user) {
      throw new NotFoundError("Super admin and user not found");
    }

    if (!user && !superAdmin) {
      throw new NotFoundError("User not found");
    }

    const dataToValidate = {
      content: content,
      scheduledAt: scheduledAt,
    };

    validateDataSchemas(dataToValidate, messageScheduled);

    if (!chatId) {
      throw new ClientError("Chat ID are required");
    }

    const chat = await chatService.getBy({ id: Number(chatId) }, ["channelId"]);

    if (!chat) {
      throw new NotFoundError("Chat not found");
    }

    if (user && user.role === UserRole.PUBLISHER) {
      await validateUserChannelAssignment(
        user.role,
        Number(user.id),
        chat.channelId.id
      );
    }

    if (user) {
      res.locals.user = user;
    }

    res.locals.chat = chat;
    next();
  } catch (error) {
    console.log("🚨 Security Alert:", error);
    next(error);
  }
};

export const validatePinnedMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { chatId, messageId } = req.body;
  const user = req.user;
  try {
    console.log("chatId", chatId);
    console.log("messageId", messageId);
    const chat = await chatService.getBy({ id: Number(chatId) }, ["channelId"]);

    const message = await messageService.getBy({ id: Number(messageId) }, [
      "chat",
      "userId",
    ]);

    if (!chat || !message) {
      throw new NotFoundError("Chat or Message not found");
    }

    if (user && user.role === UserRole.PUBLISHER) {
      await validateUserChannelAssignment(
        user.role,
        Number(user.id),
        chat.channelId.id
      );
    }
    const existingPinnedMessage = await pinnedMessageService.getBy({
      chat: { id: chat.id } as Chat,
    });
    res.locals.existingPinnedMessage = existingPinnedMessage;
    res.locals.chat = chat;
    res.locals.message = message;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateUpdateMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { messageId } = req.params;
  const body = req.body;
  const user = req.user;
  const superAdmin = req.superAdmin;
  try {
    if (!user && !superAdmin) {
      throw new ClientError("User not found");
    }
    if (!messageId) {
      throw new ClientError("Message ID is required");
    }

    //validateDataSchemas(messageUpdateFields, body);
    const message = await messageService.getBy({ id: Number(messageId) }, [
      "chat",
      "chat.channelId",
      "userId",
    ]);

    if (!message) {
      throw new NotFoundError("Message not found");
    }

    if (user && user.role === UserRole.PUBLISHER) {
      await validateUserChannelAssignment(
        user.role,
        Number(user.id),
        message.chat.channelId.id!
      );
    }

    res.locals.message = message;
    res.locals.chatId = message.chat.id;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateDeleteMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { messageId } = req.params;
  const user = req.user;
  const superAdmin = req.superAdmin;
  try {
    if (!user && !superAdmin) {
      throw new ClientError("User not found");
    }
    const message = await messageService.getBy({ id: Number(messageId) }, [
      "chat",
      "chat.channelId",
    ]);
    if (!message) {
      throw new NotFoundError("Message not found");
    }
    if (message.status === MessageStatus.DELETED) {
      throw new ClientError("Message already deleted");
    }

    if (user && user.role === UserRole.PUBLISHER) {
      await validateUserChannelAssignment(
        user.role,
        Number(user.id),
        message.chat.channelId.id!
      );
    }

    res.locals.messageId = message.id;
    res.locals.chatId = message.chat.id;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
