import { IDao } from "../../dao/DaoInterface.js";
import {
  IChannel,
  IUserChannel,
} from "../../interfaces/models/channel/ChannelInterfaces.js";
import { Channel } from "../../models/channel/Channel.js";
import GenericQueries from "../GenericQueries.js";

export default class ChannelService extends GenericQueries<IChannel> {
  constructor(dao: IDao) {
    super(dao, Channel); // Se utiliza el mismo nombre que definimos en User.model
  }
}
