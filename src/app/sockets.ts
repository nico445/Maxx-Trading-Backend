import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { IDecodedToken } from "../interfaces/socket/DecodedToken.js";
import {
  channelService,
  chatService,
  messageService,
  pinnedMessageService,
  userChannelService,
} from "../services/index.js";
import { convertToItalyTime } from "../utils/index.js";
import { DateTime } from "luxon";
import { ISendMessage } from "../interfaces/models/message/messageInterface.js";
import { Message, MessageStatus } from "../models/message/messageModel.js";
import { uploadSingle } from "../coudinary/cloudinary.js";
import { User } from "../models/user/User.js";
import { Channel } from "../models/channel/Channel.js";
import { Chat } from "../models/chat/Chat.js";

// Store connected users and their sessions
const connectedUsers = new Map<string, IDecodedToken>();

// Verificación del token
const verifyToken = (token: string): IDecodedToken | null => {
  try {
    // Remover el prefijo "Bearer " si existe
    const tokenWithoutBearer = token.replace("Bearer ", "");
    return jwt.verify(
      tokenWithoutBearer,
      config.jwt.secret_key
    ) as IDecodedToken;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
};

export default function configureSockets(io: Server): void {
  io.use((socket: Socket, next) => {
    const token = socket.handshake.headers.authorization; // Obtener el token del header "Authorization"

    if (!token) return next(new Error("Authorization header required"));

    const decoded = verifyToken(token); // Verificar el token
    if (!decoded) return next(new Error("Invalid token"));
    connectedUsers.set(socket.id, decoded); // Guardar el usuario conectado
    next(); // Continuar con la conexión
  });

  io.on("connection", async (socket: Socket) => {
    const user = connectedUsers.get(socket.id); // Obtener el usuario autenticado

    if (!user) return socket.disconnect();

    if (user.role === "Admin" || user.role === "Superadmin") {
      // Unir al admin/superadmin a todos los chats automáticamente
      const allChats = await chatService.getAll({}); // Obtiene todos los chats
      allChats.forEach((chat) => {
        if (chat.id !== undefined) {
          socket.join(chat.id.toString());
        }
      });
    }

    socket.on("joinChat", async ({ channelId, chatId }) => {
      const channelIdNumber = Number(channelId);
      const chatIdNumber = Number(chatId);
      if (isNaN(channelIdNumber) || isNaN(chatIdNumber)) {
        return socket.emit("joinError", "Invalid IDs provided");
      }

      const channel = await channelService.getBy({ id: channelIdNumber });

      const chat = await chatService.getBy({ id: chatIdNumber });
      if (!channel || !chat) {
        return socket.emit("joinError", "Channel or chat not found");
      }

      const chatRoomId = chatId.toString();

      socket.join(chatRoomId);
      io.to(chatRoomId).emit("chatJoined", { chatId: chatRoomId });
    });

    socket.on("deletePinnedMessage", async ({ pinnedMessageId, chatId }) => {
      const chatRoomId = chatId.toString();
      try {
        if (!pinnedMessageId || isNaN(Number(pinnedMessageId))) {
          return io
            .to(chatRoomId)
            .emit("pinnedMessageError", "Invalid message ID");
        }

        const pinnedMessage = await pinnedMessageService.getBy({
          id: Number(pinnedMessageId),
        });
        if (!pinnedMessage) {
          return io
            .to(chatRoomId)
            .emit("pinnedMessageError", "Message not found");
        }
        if (pinnedMessage.id !== undefined) {
          const newPinnedMessage = await pinnedMessageService.delete(
            pinnedMessage.id
          );
          io.to(chatRoomId).emit("pinnedMessageDeleted", { newPinnedMessage });
        } else {
          io.to(chatRoomId).emit("pinnedMessageError", "Invalid message ID");
        }
      } catch (error) {
        socket
          .to(chatRoomId)
          .emit("pinnedMessageError", `Failed to delete message ${error}`);
      }
    });

    socket.on("leaveChannel", (data: { chatId: string }) => {
      socket.leave(data.chatId);
      socket.emit("channelLeft", data.chatId);
    });

    socket.on("disconnect", () => {
      if (user) {
        connectedUsers.delete(socket.id);
      }
    });
  });
}
