import { MessageStatus } from "../../models/message/messageModel.js";

export interface IMessage {
  status: MessageStatus;
  id?: number;
  channelId: number;
  content: string;
  userId: number;
  reactions?: Record<number, string>;
  scheduledAt?: string;
  timezone?: string;
  image?: { type: string; url: string; publicId: string };
}

export interface MessageData {
  chatId: number;
  userId: number;
  content: string;
}
