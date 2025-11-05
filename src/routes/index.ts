import express from "express";
import { resErrors } from "../utils/errors/resErrors.js";
import userRouter from "./user/UserRoutes.js"; // Importamos el userRouter
import sessionRouter from "./user/SessionRoutes.js";
import channelRouter from "./channel/channelRoutes.js";
import adsRouter from "./ads/adsRoutes.js";
import usersChannelRouter from "./channel/userChannelRoutes.js";
import messageRouter from "./message/messageRoutes.js";
import messageReactionRouter from "./message/messageReactionRoutes.js";
import blackListRouter from "./blacklist/blacklistRoutes.js";
import userFcmTokenRouter from "./userFcmToken/UserFcmTokenRoutes.js";
const apiRouter = (app: express.Application) => {
  const router = express.Router();

  // We define the routes under the prefix "/api"
  router.use("/api/users", userRouter);
  router.use("/api/sessions", sessionRouter);
  router.use("/api/channels", channelRouter);
  router.use("/api/messages", messageRouter);
  router.use("/api/messageReactions", messageReactionRouter);
  router.use("/api/usersChannel", usersChannelRouter);
  router.use("/api/blacklist", blackListRouter);
  router.use("/api/ads", adsRouter);
  router.use("/api/userFcmTokens", userFcmTokenRouter);
  // Route to handle non-existent routes
  router.use("*", (req, res) => {
    resErrors(res, 404, "Ruta inexistente");
  });

  // Add router to the application
  app.use(router);
};

export default apiRouter;
