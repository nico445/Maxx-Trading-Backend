import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { IMessage } from "../../interfaces/models/message/messageInterface.js";
import { IUser } from "../../interfaces/models/user/UserInterface.js";
import { Message } from "./messageModel.js";
import { User } from "../user/User.js";

@Entity({ name: "message_views" })
export class MessageView {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Message, (message) => message.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "message_id" })
  message!: Promise<IMessage>;

  @ManyToOne(() => User, (user) => user.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: Promise<IUser>;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  viewedAt!: Date;
}
