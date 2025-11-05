import { Chat } from "../../../models/chat/Chat.js";
import {
  Message,
  MessageStatus,
} from "../../../models/message/messageModel.js";
import { ISuperAdmin } from "../../index.js";
import { IChat } from "../chat/chatInterface.js";
import { IUser } from "../user/UserInterface.js";

export const allowedTypes = ["image", "video", "audio", "raw", "auto"] as const;
export type AllowedType = (typeof allowedTypes)[number];

export interface IMessage {
  id?: number;
  chat: IChat;
  userId: IUser | null;
  content: string;
  timestamp?: Date;
  scheduledAt?: string | null;
  status?: MessageStatus;
  system_sender?: ISuperAdmin | null;
  image?: {
    type: "image" | "video" | "audio" | "raw" | "auto";
    url: string;
    publicId: string;
    duration?: number;
  };
}

export type ISendMessage = Pick<
  IMessage,
  "id" | "userId" | "chat" | "content" | "image" | "system_sender"
>;

export type ISendScheduledMessage = Pick<
  IMessage,
  | "id"
  | "userId"
  | "chat"
  | "content"
  | "image"
  | "scheduledAt"
  | "status"
  | "system_sender"
> & {
  timezone?: string;
};
export interface MessageData {
  chatId: number;
  userId: number;
  content: string;
}

export interface IPinnedMessage {
  id?: number;
  chat: Chat;
  message: Message;
}
