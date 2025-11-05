import { IDao } from "../../dao/DaoInterface.js";
import { IUserFcmToken } from "../../interfaces/models/userFcmToken/userFcmTokenInterface.js";
import { UserFcmToken } from "../../models/userFcmToken/UserFcmToken.js";
import GenericQueries from "../GenericQueries.js";
import { Not, IsNull } from "typeorm";
// User fcm Service
export default class UserFcmTokenService extends GenericQueries<IUserFcmToken> {
  constructor(dao: IDao) {
    super(dao, UserFcmToken); // Se utiliza el mismo nombre que definimos en User.model
  }

  async getAllTokens(): Promise<string[]> {
    try {
      const repository = this.dao.getRepository(UserFcmToken);

      const tokens = await repository.find({
        select: ["fcmToken"], // Solo queremos el token
        where: { fcmToken: Not(IsNull()) }, // Solo tokens que no sean null
      });

      return tokens.map((t) => t.fcmToken);
    } catch (error) {
      console.error("❌ Error al obtener los tokens FCM:", error);
      throw new Error("Failed to fetch FCM tokens");
    }
  }

  async getTokensForChannelExcludingUser(
    channelId: number,
    userEmail: string
  ): Promise<string[]> {
    const repository = this.dao.getRepository(UserFcmToken);

    const allTokens = await repository.find({
      where: { fcmToken: Not(IsNull()) },
    });

    const filtered = allTokens.filter((token) => {
      if (token.email === userEmail) return false;
      if (token.source === "local") return true;
      if (Array.isArray(token.channels)) {
        return token.channels.includes(channelId);
      }
      return false;
    });

    return filtered.map((t) => t.fcmToken);
  }

  async getTokensForChannel(channelId: number): Promise<string[]> {
    try {
      const repository = this.dao.getRepository(UserFcmToken);

      const allTokens = await repository.find({
        where: { fcmToken: Not(IsNull()) },
      });

      const filtered = allTokens.filter((token) => {
        if (token.source === "local") return true;
        if (Array.isArray(token.channels)) {
          return token.channels.includes(channelId);
        }
        return false;
      });

      return filtered.map((t) => t.fcmToken);
    } catch (error) {
      console.error("❌ Error al obtener tokens filtrados por canal:", error);
      throw new Error("Failed to fetch FCM tokens for channel");
    }
  }
}
