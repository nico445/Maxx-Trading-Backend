import chunk from "lodash.chunk";
import { userFcmTokenService } from "../services/index.js"; // o donde lo tengas
import { getMessaging } from "firebase-admin/messaging";
import type { MulticastMessage } from "firebase-admin/messaging";
export const sendPushNotificationToMany = async (
  tokens: string[],
  title: string,
  body: string
) => {
  const CHUNK_SIZE = 500;
  const tokenChunks = chunk(tokens, CHUNK_SIZE);

  for (const tokenGroup of tokenChunks) {
    const message: MulticastMessage = {
      notification: { title, body },
      tokens: tokenGroup,
      android: { priority: "high" },
      apns: { payload: { aps: { sound: "default" } } },
    };

    console.log("📦 Tokens a enviar:", tokenGroup);
    console.log("📨 Payload:", { title, body });

    try {
      const response = await getMessaging().sendEachForMulticast(message);
      console.log(
        `✅ Enviadas ${response.successCount} de ${tokenGroup.length}`
      );

      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          console.error(`❌ Token inválido (${tokens[idx]}):`, resp.error);
        }
      });

      // Manejar errores
      const invalidTokens: string[] = [];

      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const errorCode = resp.error?.code;
          const isUnregistered =
            errorCode === "messaging/invalid-registration-token" ||
            errorCode === "messaging/registration-token-not-registered";

          if (isUnregistered) {
            invalidTokens.push(tokenGroup[idx]);
          }
        }
      });

      // Eliminar tokens inválidos
      if (invalidTokens.length > 0) {
        //await userFcmTokenService.deleteMany(invalidTokens);
        console.log("🧹 Tokens inválidos eliminados:", invalidTokens.length);
      }
    } catch (err) {
      console.error("❌ Error al enviar notificaciones:", err);
    }
  }
};
