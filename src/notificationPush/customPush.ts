import striptags from "striptags";
import { NotificationPayload } from "../interfaces/notificationPush/notificationPushInterfaces.js";
import { sendPushNotificationToMany } from "./index.js";

export const sendCustomPushNotification = async ({
  type,
  tokens,
  data,
}: NotificationPayload) => {
  let title = "";
  let body = "";

  switch (type) {
    case "NEW_AD":
      title = data.title;
      body = `${
        data.description?.lenght > 100
          ? data.description.slice(0, 100) + "..."
          : data.description
      }`;
      break;

    case "NEW_MESSAGE":
      title = `${data.title}`;

      const hasText = data.content && striptags(data.content).trim() !== "";
      const mediaType = data.image?.type;
      console.log(mediaType);
      if (hasText && data.image) {
        // Mensaje con texto + archivo
        const typeLabel =
          mediaType === "audio"
            ? `🎤 Audio (${data.image.duration ?? 0}s)`
            : mediaType === "image"
            ? "📷 Image"
            : mediaType === "video"
            ? `🎥 Video (${data.image.duration ?? 0}s)`
            : "📎 Archivo";

        body = `${striptags(data.content).slice(0, 60)} - ${typeLabel}`;
      } else if (hasText) {
        body = striptags(data.content).slice(0, 100);
      } else if (data.image) {
        body =
          mediaType === "audio"
            ? `🎤 New audio (${data.image.duration ?? 0}s)`
            : mediaType === "image"
            ? "📷 New image"
            : mediaType === "video"
            ? `🎥 New video (${data.image.duration ?? 0}s)`
            : "📎 New archive";
      } else {
        // Ni texto ni archivo (raro pero posible)
        body = "📩 New message";
      }

      break;

    default:
      console.warn("⚠️ Type of notification not found:", type);
      return;
  }

  if (!tokens || !tokens.length) {
    console.log("⚠️ No Tokens found.");
    return;
  }

  await sendPushNotificationToMany(tokens, title, body);
};
