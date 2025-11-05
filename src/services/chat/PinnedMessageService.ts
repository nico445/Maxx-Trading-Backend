import { IDao } from "../../dao/DaoInterface.js";
import { IPinnedMessage } from "../../interfaces/models/message/messageInterface.js";
import { PinnedMessage } from "../../models/message/pinnedMessage.js";
import GenericQueries from "../GenericQueries.js";

export default class PinnedMessageService extends GenericQueries<IPinnedMessage> {
  constructor(dao: IDao) {
    super(dao, PinnedMessage);
  }
}
