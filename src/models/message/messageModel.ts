import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
  OneToMany,
} from "typeorm";
import { User } from "../user/User.js";
import { IMessage } from "../../interfaces/models/message/messageInterface.js";
import { Chat } from "../chat/Chat.js";
import { MessageReaction } from "./MessageReaction.js";

export enum MessageStatus {
  SEND = "send",
  PENDING = "pending",
  DELETED = "deleted",
}
@Index("IDX_MESSAGES_CONTENT_FULLTEXT", ["content"], { fulltext: true })
@Entity({ name: "messages" })
export class Message implements IMessage {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Chat, (chat) => chat.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "chat_id" })
  chat!: Chat;

  @ManyToOne(() => User, (user) => user.id, { nullable: true })
  @JoinColumn({ name: "user_id" })
  userId!: User;

  @Column({ type: "json", nullable: true })
  system_sender?: {
    firstName: string;
    lastName: string;
    role: string;
  };

  @Column({ type: "text" })
  content!: string;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  timestamp!: Date;

  @Column({ type: "timestamp", nullable: true })
  scheduledAt?: string;

  @Column({ type: "enum", enum: MessageStatus, default: MessageStatus.SEND })
  status!: MessageStatus;

  @Column({ type: "json", nullable: true })
  image?: {
    type: "image" | "video" | "audio" | "raw" | "auto";
    url: string;
    publicId: string;
    duration?: number;
  };

  // rompo el ciclo usando el string "MessageReaction" y la propiedad inversa "message"
  @OneToMany("MessageReaction", "message")
  messageReactions!: MessageReaction[];
}
