import { Server } from "socket.io";
import { messageService, userFcmTokenService } from "../../services/index.js";
import { MessageStatus } from "../../models/message/messageModel.js";
import { Queue, Worker } from "bullmq";
import { redisBull } from "../../config/redis.js";
import striptags from "striptags";
import { sendCustomPushNotification } from "../../notificationPush/customPush.js";
import { saveMessageToCache } from "../../services/redis/redisService.js";

// Usamos esta conexión en la cola de BullMQ
const queue = new Queue("messageQueue", {
  connection: redisBull,
});

// Función para inicializar el worker con `io`
export function initMessageWorker(io: Server) {
  const messageWorker = new Worker(
    "messageQueue",
    async (job) => {
      const { messageId, chatId } = job.data;

      console.log(`🔄 Procesando job ${job.id} para mensaje ${messageId}`);

      try {
        const message = await messageService.getBy({ id: messageId }, [
          "chat",
          "chat.channelId",
          "userId",
        ]);

        if (!message) {
          console.log(`⚠️ Mensaje ${messageId} no encontrado`);
          return;
        }

        if (message.status === MessageStatus.SEND) {
          console.log(`⚠️ Mensaje ${messageId} ya ha sido enviado`);
          return;
        }

        await messageService.update(messageId, { status: MessageStatus.SEND });

        io.to(String(chatId)).emit("newMessage", {
          ...message,
          timestamp: new Date().toISOString(),
        });
        console.log(message);
        // ✅ Guardar el mensaje en Redis
        await saveMessageToCache(Number(chatId), message);
        // 🔔 Push Notifications (for scheduled messages)
        const cleanContent = message.content ? striptags(message.content) : "";
        const channelId = message.chat.channelId.id;
        const senderEmail = message.userId?.email ?? ""; // Excluir este usuario
        const tokens =
          await userFcmTokenService.getTokensForChannelExcludingUser(
            channelId,
            senderEmail
          );

        if (tokens.length) {
          await sendCustomPushNotification({
            type: "NEW_MESSAGE",
            tokens,
            data: {
              title: message.chat.channelId.name,
              content: cleanContent,
            },
          });
        }

        console.log(`✅ Message  ${messageId} sent to the channel ${chatId}`);
      } catch (error) {
        console.error(`❌ Error ${messageId}:`, error);
      }
    },
    {
      connection: redisBull,
    }
  );

  // Manejo de errores en el worker
  messageWorker.on("failed", (job, error) => {
    console.error(`🚨 Error en job ${job?.id}:`, error);
  });

  return messageWorker;
}

// Exportar la cola para agregar trabajos
export { queue as messageQueue };
