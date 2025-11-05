import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from "typeorm";
import { Chat } from "../chat/Chat.js";
import { Message } from "../message/messageModel.js";
import { IPinnedMessage } from "../../interfaces/models/message/messageInterface.js";

@Entity({ name: "pinned_messages" })
export class PinnedMessage implements IPinnedMessage {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Chat, (chat) => chat.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "chat_id" })
  chat!: Chat;

  @ManyToOne(() => Message, { onDelete: "SET NULL" })
  @JoinColumn({ name: "message_id" })
  message!: Message;
}
