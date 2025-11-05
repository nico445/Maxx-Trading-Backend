import { Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { IChat } from "../../interfaces/models/chat/chatInterface.js";
import { Channel } from "../channel/Channel.js";

@Entity({ name: "chats" })
export class Chat implements IChat {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Channel, (channel) => channel.id, { onDelete: "CASCADE" })
  @JoinColumn({ name: "channel_id" })
  channelId!: Channel;
}
