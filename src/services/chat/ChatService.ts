import { IDao } from "../../dao/DaoInterface.js";
import { IChat } from "../../interfaces/models/chat/chatInterface.js";
import { Chat } from "../../models/chat/Chat.js";
import GenericQueries from "../GenericQueries.js";

export default class ChatService extends GenericQueries<IChat> {
  constructor(dao: IDao) {
    super(dao, Chat); // Se utiliza el mismo nombre que definimos en User.model
  }
}
