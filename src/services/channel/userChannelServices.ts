import { IDao } from "../../dao/DaoInterface.js";
import { IUserChannel } from "../../interfaces/models/channel/ChannelInterfaces.js";
import { IUser } from "../../interfaces/models/user/UserInterface.js";
import { UserChannel } from "../../models/channel/UserChannel.js";
import GenericQueries from "../GenericQueries.js";

export default class UserChannelService extends GenericQueries<IUserChannel> {
  constructor(dao: IDao) {
    super(dao, UserChannel); // Se utiliza el mismo nombre que definimos en User.model
  }

  /**
   * Método para obtener los canales asociados a un usuario específico
   * @param userId ID del usuario
   * @returns Lista de UserChannel incluyendo los datos del canal
   */
  async getChannelsByUserId(userId: number): Promise<IUserChannel[]> {
    return this.dao.getAll(
      { user: { id: userId } }, // Filtro por usuario
      UserChannel,
      ["channel"] // Relación con tabla channel
    );
  }

  async getUsersByChannel(
    channelId: number
  ): Promise<{ role: string; user: Partial<IUser> }[]> {
    try {
      return await this.dao
        .getRepository(UserChannel)
        .createQueryBuilder("userChannel")
        .leftJoinAndSelect("userChannel.user", "user") // Trae los datos del usuario
        .where("userChannel.channel = :channelId", { channelId })
        .select([
          "user.role",
          "user.id",
          "user.firstName",
          "user.lastName",
          "user.email",
        ])
        .getRawMany();
    } catch (error) {
      console.log(error);
      throw new Error("Error getting users");
    }
  }
}
