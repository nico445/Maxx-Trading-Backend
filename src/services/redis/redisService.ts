import { Server } from "socket.io";
import redis from "../../config/redis.js";
import { IAd } from "../../interfaces/models/ad/AdInterfaces.js";
import { IMessage } from "../../interfaces/models/message/messageInterface.js";
import { AdStatus } from "../../models/ad/Ad.js";
import { adQueue } from "../../utils/queue/queue.js";
import { adService, userFcmTokenService } from "../index.js";
import striptags from "striptags";
import { sendCustomPushNotification } from "../../notificationPush/customPush.js";
import { firstName } from "../../middlewares/validations/schemas/fields/user/userFields.js";

const CACHE_LIMIT = 10;

export const saveMessageToCache = async (chatId: number, message: IMessage) => {
  try {
    const cacheKey = `chat:${chatId}:messages`;
    console.log("message", message);
    // Sanear el mensaje: sólo los campos públicos
    const sanitized = {
      id: message.id,
      content: message.content,
      timestamp: message.timestamp,
      scheduledAt: message.scheduledAt,
      status: message.status,
      image: message.image,
      chat: { id: message.chat.id },
      userId: message.userId
        ? {
            id: message.userId.id,
            firstName: message.userId.firstName,
            lastName: message.userId.lastName,
            email: message.userId.email,
          }
        : null,
      system_sender: message.system_sender
        ? {
            firstName: message.system_sender.firstName,
            lastName: message.system_sender.lastName,
          }
        : null,
      // Inicialmente sin reacciones
      messageReactions: [] as Array<{
        id: number;
        email: string;
        reaction: string;
        reactedAt: string;
      }>,
    };
    // Evitar duplicados comparando ID (no JSON completo)
    const existing = await redis.lRange(cacheKey, 0, -1);
    if (existing.some((item) => JSON.parse(item).id === sanitized.id)) {
      return;
    }

    // Push y recortar
    await redis.lPush(cacheKey, JSON.stringify(sanitized));
    await redis.lTrim(cacheKey, 0, CACHE_LIMIT - 1);
  } catch (err) {
    console.error("❌ Error saving message to Redis:", err);
  }
};

export const getMessagesFromCache = async (
  chatId: number
): Promise<IMessage[]> => {
  try {
    const cacheKey = `chat:${chatId}:messages`;
    const cachedMessages = await redis.lRange(cacheKey, 0, -1);
    console.log("cachedMessages", cachedMessages);
    return cachedMessages.map((msg) => JSON.parse(msg)) || [];
  } catch (error) {
    console.error("❌ Error retrieving messages from Redis:", error);
    return [];
  }
};

export const updateMessageInCache = async (
  chatId: number,
  updatedMessage: IMessage
) => {
  try {
    const cacheKey = `chat:${chatId}:messages`;
    const cachedMessages = await redis.lRange(cacheKey, 0, -1);

    // Reemplazar el mensaje en la caché si existe
    const updatedMessages = cachedMessages.map((msg) => {
      const parsedMsg = JSON.parse(msg);
      return parsedMsg.id === updatedMessage.id
        ? JSON.stringify(updatedMessage)
        : msg;
    });

    await redis.del(cacheKey); // Elimina la lista existente
    await redis.rPush(cacheKey, updatedMessages); // Guarda los mensajes actualizados
  } catch (error) {
    console.error("❌ Error updating message in Redis:", error);
  }
};

export const deleteMessageFromCache = async (
  chatId: number,
  messageId: number
) => {
  try {
    const cacheKey = `chat:${chatId}:messages`;
    const cachedMessages = await redis.lRange(cacheKey, 0, -1);

    // Filtrar los mensajes, eliminando el que tenga el ID proporcionado
    const filteredMessages = cachedMessages.filter(
      (msg) => JSON.parse(msg).id !== messageId
    );

    await redis.del(cacheKey); // Elimina la lista existente
    await redis.rPush(cacheKey, filteredMessages); // Guarda los mensajes sin el eliminado
  } catch (error) {
    console.error("❌ Error deleting message from Redis:", error);
  }
};

/**
 * Schedules the activation and expiration of an ad using a job queue.
 *
 * @param {IAd} ad - The advertisement to schedule.
 * @param {Server} io - The Socket.IO server instance for emitting events.
 */
export async function handleAdScheduling(ad: IAd, io: Server) {
  const now = Date.now();
  const { id, startDateTime, endDateTime } = ad;
  console.log(ad, "ad");
  // Ensure the ad has a valid ID
  if (!id) {
    console.error("❌ Ad ID is undefined, cannot proceed.");
    return;
  }

  const start = startDateTime.getTime();
  const end = endDateTime.getTime();

  // If the ad should be active now
  if (start <= now) {
    // Update ad status to active
    await adService.update(id, { status: AdStatus.ACTIVE });
    // Emit event for a newly active ad
    io.emit("newActiveAd", { ...ad });
    const tokens = await userFcmTokenService.getAllTokens();

    if (tokens.length) {
      const cleanDescription = ad.description ? striptags(ad.description) : "";

      await sendCustomPushNotification({
        type: "NEW_AD",
        tokens,
        data: {
          title: ad.title,
          description: cleanDescription,
        },
      });
    }
    // Schedule expiration if the ad hasn't ended yet
    if (end > now) {
      const delay = end - now;
      await adQueue.add("expireAd", { adId: id }, { delay });
    } else {
      // Update ad status to finished if already past end time
      await adService.update(id, { status: AdStatus.FINISHED });
    }
  } else {
    // Schedule future activation and expiration
    const activationDelay = start - now;
    const expirationDelay = end - now;

    await adQueue.add("activateAd", { adId: id }, { delay: activationDelay });
    await adQueue.add("expireAd", { adId: id }, { delay: expirationDelay });
  }
}
