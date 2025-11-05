import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { UserChannel } from "../models/channel/UserChannel.js";
import { Channel, ChannelStatus } from "../models/channel/Channel.js";
import { User, UserRole } from "../models/user/User.js";
import config from "./config.js";
import { Ad, AdStatus } from "../models/ad/Ad.js";
import { hash } from "bcrypt";
import { AdClick } from "../models/ad/AdClick.js";
import { Chat } from "../models/chat/Chat.js";
import { Message } from "../models/message/messageModel.js";
import { MessageView } from "../models/message/MessageView.js";
import { MessageReaction } from "../models/message/MessageReaction.js";
import { BlackList } from "../models/blackList/BlackList.js";
import { PinnedMessage } from "../models/message/pinnedMessage.js";
import { UserFcmToken } from "../models/userFcmToken/UserFcmToken.js";
import { AdView } from "../models/ad/adView.js";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "mysql",
  ...(config.db.environment === "production"
    ? { url: process.env.MYSQL_URL }
    : {
        host: config.db.host,
        port: config.db.port,
        username: config.db.username,
        password: config.db.password,
        database: config.db.database,
      }),
  entities: [
    Channel,
    UserChannel,
    User,
    Ad,
    AdClick,
    AdView,
    User,
    Chat,
    Message,
    MessageView,
    MessageReaction,
    BlackList,
    PinnedMessage,
    UserFcmToken,
  ],
  extra: {
    connectionLimit: 20,
  },
  synchronize: false,
  logging: false,
  migrations: [
    config.db.environment === "production"
      ? "dist/migrations/*.js"
      : "src/migrations/*.ts",
  ],
  relationLoadStrategy: "query",
});
