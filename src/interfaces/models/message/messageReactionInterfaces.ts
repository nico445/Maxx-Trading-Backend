import { Message } from "../../../models/message/messageModel.js";

export interface IMessageReaction {
  id?: number;
  message?: Message;
  email?: string;
  reaction?: string;
  reactedAt?: Date;
}
