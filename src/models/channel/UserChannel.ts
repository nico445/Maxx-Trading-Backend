import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { IUserChannel } from "../../interfaces/models/channel/ChannelInterfaces.js";
import { Channel } from "./Channel.js";
import { User, UserRole } from "../user/User.js";

@Entity({ name: "userschannels" })
export class UserChannel implements IUserChannel {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, (user) => user.userChannels, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: User;

  @ManyToOne(() => Channel, (channel) => channel.userChannels, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "channel_id" })
  channel!: Channel;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.PUBLISHER,
  })
  role!: UserRole;
}
