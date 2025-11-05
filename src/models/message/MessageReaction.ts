import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Message } from "./messageModel.js";
import { IMessageReaction } from "../../interfaces/models/message/messageReactionInterfaces.js";

@Entity({ name: "message_reactions" })
export class MessageReaction implements IMessageReaction {
  @PrimaryGeneratedColumn()
  id!: number;

  // rompo el ciclo usando el string "Message" y la propiedad inversa "messageReactions"
  @ManyToOne("Message", "messageReactions", { onDelete: "CASCADE" })
  @JoinColumn({ name: "message_id" })
  message!: Message;

  @Column({ type: "varchar" })
  email!: string;

  @Column({ type: "varchar", length: 20 }) // Puede ser un emoji o nombre de reacción
  reaction!: string;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  reactedAt!: Date;
}
