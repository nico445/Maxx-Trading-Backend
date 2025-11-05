import { NextFunction, Request, Response } from "express";
import {
  channelService,
  chatService,
  messageReactionService,
  messageService,
  pinnedMessageService,
  userFcmTokenService,
  userService,
} from "../../services/index.js";
import {
  AllowedType,
  allowedTypes,
  ISendMessage,
  ISendScheduledMessage,
} from "../../interfaces/models/message/messageInterface.js";
import {
  ClientError,
  InternalServerError,
  NotFoundError,
} from "../../utils/errors/errors.js";
import { response } from "../../utils/response/response.js";
import { deleteFile, uploadSingle } from "../../coudinary/cloudinary.js";
import { DateTime } from "luxon";
import {
  convertToItalyTime,
  shouldUseRedis,
  superAdminUser,
} from "../../utils/index.js";
import { Message, MessageStatus } from "../../models/message/messageModel.js";
import { Channel } from "../../models/channel/Channel.js";
import { Chat } from "../../models/chat/Chat.js";
import {
  deleteMessageFromCache,
  getMessagesFromCache,
  saveMessageToCache,
  updateMessageInCache,
} from "../../services/redis/redisService.js";
import { messageQueue } from "../../utils/queue/messageQueue.js";
import striptags from "striptags";
import { sendCustomPushNotification } from "../../notificationPush/customPush.js";

const getChatIdByChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { channelId } = req.params;
  try {
    const channel = await channelService.getBy({ id: Number(channelId) });
    if (!channel) {
      throw new ClientError("Chat not found");
    }
    const chat = await chatService.getBy({
      channelId: { id: channel.id } as Channel,
    });

    response(res, 200, chat);
  } catch (error) {
    next(error);
  }
};

const getAllMessageByChatId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { chatId } = req.params;
  const { page = 1, limit = 10, search = "", before } = req.query;

  try {
    const parsedChatId = Number(chatId);
    const parsedPage = Math.max(Number(page), 1);
    const parsedLimit = Math.min(Math.max(Number(limit), 1), 100);
    const searchTerm = String(search).trim();
    const beforeDate = before ? new Date(before as string) : undefined;

    const chat = await chatService.getBy({ id: parsedChatId });
    if (!chat) throw new NotFoundError("Chat not found");

    // 1) Cursor-based scroll hacia arriba
    if (beforeDate) {
      const result = await messageService.getMessagesCursorBefore(
        parsedChatId,
        parsedLimit,
        searchTerm,
        beforeDate
      );
      return response(res, 200, {
        messages: result.messages.reverse(),
        hasMore: result.hasMore,
        prevCursor: result.prevCursor,
      });
    }

    // 2) Página 1 → Redis + total real
    if (parsedPage === 1 && !searchTerm) {
      const cached = await getMessagesFromCache(parsedChatId);
      if (cached.length) {
        const ids = cached.map((m) => m.id);
        const reactions = await messageReactionService.findByMessageIds(
          ids.filter((id): id is number => id !== undefined)
        );

        const map = reactions.reduce<Record<number, any[]>>((acc, r) => {
          const msgId = r.message.id;
          if (!acc[msgId]) acc[msgId] = [];
          acc[msgId].push({
            id: r.id,
            email: r.email,
            reaction: r.reaction,
            reactedAt: r.reactedAt.toISOString(),
          });
          return acc;
        }, {});

        const messagesWithReactions = cached.reverse().map((m) => ({
          ...m,
          messageReactions: m.id !== undefined ? map[m.id] || [] : [],
        }));

        // 🔥 total real
        const realTotal = await messageService.getTotalMessagesCount(
          parsedChatId,
          searchTerm
        );
        const totalPages = Math.max(1, Math.ceil(realTotal / parsedLimit));
        console.log("messagesWithReactions", messagesWithReactions);
        return response(res, 200, {
          messages: messagesWithReactions,
          total: realTotal,
          page: 1,
          totalPages,
          fromCache: true,
        });
      }
    }

    // 3) Paginado tradicional (con total real y limit respetado)
    const paginated = await messageService.getAllMessagesPaginated(
      parsedPage,
      parsedLimit,
      parsedChatId,
      searchTerm
    );
    console.log("paginated", paginated);
    return response(res, 200, paginated);
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const getPinnedMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { chatId } = req.params;
  try {
    const pinnedMes = await pinnedMessageService.getBy(
      {
        chat: { id: Number(chatId) } as Chat,
      },
      ["chat", "message"]
    );
    response(res, 200, pinnedMes);
  } catch (error) {
    next(error);
  }
};

const sendNewMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { chatId, content } = req.body;
  const file = req.file;
  const chat = res.locals.chat;
  const user = res.locals.user;
  const superAdmin = req.superAdmin;
  let uploadedPublicId: string | null = null; // Variable for rollback
  try {
    let image;
    console.log(req.file);

    if (file) {
      const uploadResult = await uploadSingle(
        file.buffer as Buffer,
        "message",
        chatId,
        file.originalname,
        file.mimetype
      );

      const fileType = file.mimetype.split("/")[0];
      const resolvedType: AllowedType = allowedTypes.includes(
        fileType as AllowedType
      )
        ? (fileType as AllowedType)
        : (uploadResult.resource_type as AllowedType);

      // Save the `public_id` for rollback in case of error
      uploadedPublicId = uploadResult.public_id;
      image = {
        type: resolvedType,
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
        duration: uploadResult.duration
          ? Math.round(uploadResult.duration)
          : undefined,
      };
    }

    const message: ISendMessage = {
      chat,
      userId: user ? user : null,
      system_sender: user ? null : superAdmin ? superAdminUser : null,
      content,
      image: image || undefined,
    };

    const newMessage = await messageService.insert(message);

    // ✅ Guardar el mensaje en Redis
    await saveMessageToCache(Number(chatId), newMessage);

    // Emitir el mensaje por sockets
    req.io.to(String(chatId)).emit("newMessage", {
      ...newMessage,
      timestamp: new Date().toISOString(),
    });

    // 🔔 Notifications Push
    const cleanContent = newMessage.content
      ? striptags(newMessage.content)
      : "";

    const channelId = newMessage.chat.channelId.id;
    const senderEmail = user?.email ?? superAdmin?.email ?? "";
    const tokens = await userFcmTokenService.getTokensForChannelExcludingUser(
      channelId,
      senderEmail
    );

    if (tokens.length) {
      await sendCustomPushNotification({
        type: "NEW_MESSAGE",
        tokens,
        data: {
          title: newMessage.chat.channelId.name,
          content: cleanContent,
          image: newMessage.image,
        },
      });
    }
    response(res, 200, newMessage);
  } catch (error) {
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }
    console.log(error);
    next(error);
  }
};

const sendScheduledMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { chatId, content, userId, scheduledAt } = req.body;
  const file = req.file;
  const chat = res.locals.chat;
  const user = res.locals.user;
  const superAdmin = req.superAdmin;
  let uploadedPublicId: string | null = null; // Variable for rollback

  try {
    let image;

    if (file) {
      const uploadResult = await uploadSingle(
        file?.buffer as Buffer,
        "message",
        chatId,
        file?.originalname as string,
        file.mimetype
      );

      uploadedPublicId = uploadResult.public_id;

      const fileType = file.mimetype.split("/")[0];
      const resolvedType: AllowedType = allowedTypes.includes(
        fileType as AllowedType
      )
        ? (fileType as AllowedType)
        : (uploadResult.resource_type as AllowedType);

      image = {
        type: resolvedType,
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
        duration: uploadResult.duration
          ? Math.round(uploadResult.duration)
          : undefined,
      };
    }

    const message = {
      chat,
      userId: user ? user.id : null,
      system_sender: user ? null : superAdmin ? superAdminUser : null,
      content,
      image: image || undefined,
      scheduledAt: scheduledAt,
      status: MessageStatus.PENDING,
    };

    const newMessage = await messageService.insert(message);

    console.log("📌 Mensaje programado en la cola");

    const convertTime = convertToItalyTime(scheduledAt);
    console.log("convertTime", convertTime);

    const delay = Math.max(
      DateTime.fromFormat(convertTime, "yyyy-MM-dd HH:mm", {
        zone: "Europe/Rome",
      }).toMillis() - DateTime.now().toMillis(),
      0
    );

    await messageQueue.add(
      "scheduledMessage",
      {
        messageId: Number(newMessage.id),
        chatId: Number(chatId),
      },
      { delay }
    );

    if (req.io) {
      req.io.emit(
        "scheduleSuccess",
        "Message scheduled successfully for Italy time"
      );
    }

    response(res, 200, "Message scheduled successfully");
  } catch (error) {
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }
    console.log(error);
    next(error);
  }
};
const pinnedMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const chat = res.locals.chat;
  const message = res.locals.message;
  const existingPinnedMessage = res.locals.existingPinnedMessage;

  try {
    // Si ya hay un mensaje pineado, eliminarlo
    if (existingPinnedMessage) {
      console.log(existingPinnedMessage.id);
      await pinnedMessageService.delete(existingPinnedMessage.id);
    }

    // Crear el nuevo mensaje pineado
    const pinnedMessage = {
      chat: chat.id,
      message: message.id,
    };
    const newPinnedMessage = await pinnedMessageService.insert(pinnedMessage);

    if (newPinnedMessage) {
      console.log("newPinnedMessage", newPinnedMessage);

      // Construir el objeto del autor dependiendo si es usuario o sistema
      const author = message.userId
        ? {
            id: message.userId.id,
            firstName: message.userId.firstName,
            lastName: message.userId.lastName,
          }
        : message.system_sender
        ? {
            id: null, // No hay ID porque no existe en la BD
            firstName: message.system_sender.firstName,
            lastName: message.system_sender.lastName,
          }
        : null;

      // Construir el objeto del mensaje a enviar
      const messageToSend = {
        pinnedMessageId: newPinnedMessage.id,
        chatId: message.chat.id,
        author, // Usamos el autor calculado
        message: {
          id: message.id,
          content: message.content,
          timestamp: message.timestamp,
          image: message.image?.url || null,
        },
      };

      console.log("messageToSend", messageToSend);

      // Emitir el evento al chat
      const chatRoomId = chat.id.toString();
      req.io.to(chatRoomId).emit("newPinnedMessage", messageToSend);

      response(res, 200, "Message Pinned");
    }
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const updateMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const message = res.locals.message;
  const body = req.body;
  const file = req.file;
  const chat = res.locals.chatId;
  let uploadedPublicId: string | null = null;

  try {
    let updatedData: any = { ...body };

    if (file) {
      // Subir nueva imagen
      const uploadResult = await uploadSingle(
        file.buffer as Buffer,
        "message",
        chat,
        file.originalname,
        file.mimetype
      );

      uploadedPublicId = uploadResult.public_id;
      const newImage = {
        type: uploadResult.resource_type,
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
      };

      // Borrar la imagen anterior si existía
      if (message.image?.publicId) {
        await deleteFile(message.image.publicId);
      }

      updatedData.image = newImage;
    }

    // Actualizar mensaje en la base de datos
    const updatedMessage = await messageService.update(message.id, updatedData);

    if (!updatedMessage) {
      throw new InternalServerError("Error updating message");
    }

    // 🔁 Volver a traer el mensaje con relaciones completas (userId y chat)
    const enrichedMessage = await messageService.getBy({ id: message.id }, [
      "userId",
      "chat",
    ]);

    if (!enrichedMessage) {
      throw new NotFoundError("Message not found after update");
    }

    // 🧠 Actualizar en Redis con datos enriquecidos
    await updateMessageInCache(chat, {
      ...enrichedMessage,
    });

    // 🔊 Emitir mensaje actualizado
    req.io.to(chat.toString()).emit("updatedMessage", {
      chat,
      updatedMessage: enrichedMessage,
    });

    response(res, 200, "Message updated successfully");
  } catch (error) {
    // Rollback si hubo subida de imagen
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }
    console.log(error);
    next(error);
  }
};

const deleteMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const message = res.locals.messageId;
  const chat = res.locals.chatId;
  try {
    const updatedMessage = await messageService.update(message, {
      status: MessageStatus.DELETED,
    });
    if (!updatedMessage) {
      throw new InternalServerError("Error deleting message");
    }
    if (updatedMessage.id !== undefined) {
      await deleteMessageFromCache(chat, updatedMessage.id);
    } else {
      throw new InternalServerError("Message ID is undefined");
    }

    const pinned = await pinnedMessageService.getBy({
      message: { id: Number(updatedMessage.id) } as Message,
    });
    if (pinned) {
      req.io
        .to(chat.toString())
        .emit("pinnedMessageDeleted", { updatedMessage });
    }
    const reformedMessage = {
      chat,
      message: message,
    };
    req.io.to(chat.toString()).emit("deletedMessage", reformedMessage);

    response(res, 200, "Message deleted successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export default {
  getAllMessageByChatId,
  getChatIdByChannel,
  getPinnedMessage,
  sendNewMessage,
  sendScheduledMessage,
  pinnedMessage,
  updateMessage,
  deleteMessage,
};
