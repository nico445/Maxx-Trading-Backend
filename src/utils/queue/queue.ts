import { Queue, Worker, Job } from "bullmq";
import { adService, userFcmTokenService } from "../../services/index.js";
import { AdStatus } from "../../models/ad/Ad.js";
import { redisBull } from "../../config/redis.js";
import { Server } from "socket.io";
import striptags from "striptags";
import { sendCustomPushNotification } from "../../notificationPush/customPush.js";
// Instancia de la cola de anuncios
const adQueue = new Queue("adQueue", { connection: redisBull });

// Función para inicializar el Worker con Socket.io
export function initAdWorker(io: Server) {
  console.log("🚀 Ad Worker iniciado...");
  const adWorker = new Worker(
    "adQueue",
    async (job) => {
      const { adId } = job.data;
      try {
        const ad = await adService.getBy({ id: adId });
        if (!ad) {
          console.log(`⚠️ Ad ${adId} not found.`);
          return;
        }

        switch (job.name) {
          case "activateAd":
            if (ad.status === AdStatus.PENDING) {
              const newActiveAd = await adService.update(adId, {
                status: AdStatus.ACTIVE,
              });
              console.log("ad actualizada", newActiveAd);
              io.emit("newActiveAd", { ...newActiveAd });
              const tokens = await userFcmTokenService.getAllTokens();

              if (tokens.length) {
                console.log(tokens);
                const cleanDescription = ad.description
                  ? striptags(ad.description)
                  : "";

                await sendCustomPushNotification({
                  type: "NEW_AD",
                  tokens,
                  data: {
                    title: ad.title,
                    description: cleanDescription,
                  },
                });
              }
              console.log(`✅ Ad ${ad.id} updated to ACTIVE status.`);
            } else {
              console.log(`⚠️ Ad ${adId} is not in PENDING status.`);
            }
            break;

          case "expireAd":
            if (ad.status === AdStatus.ACTIVE) {
              const expiredAd = await adService.update(adId, {
                status: AdStatus.FINISHED,
              });

              io.emit("expiredAd", { ...expiredAd });

              console.log(`✅ Ad ${ad.id} updated to FINISHED status.`);
            } else {
              console.log(`⚠️ Ad ${adId} is not in ACTIVE status.`);
            }
            break;

          default:
            console.log(`⚠️ Job ${job.name} not recognized.`);
        }
      } catch (error) {
        console.error(
          `❌ Error processing job ${job.name} for Ad ${adId}:`,
          error
        );
      }
    },
    {
      connection: redisBull,
    }
  );

  adWorker.on("failed", (job, error) => {
    console.error(`🚨 Job ${job?.id} (${job?.name}) failed:`, error);
  });

  return adWorker;
}
export { adQueue };
