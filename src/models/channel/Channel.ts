import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { IChannel } from "../../interfaces/models/channel/ChannelInterfaces.js";
import { UserChannel } from "./UserChannel.js";

export enum ChannelStatus {
  ACTIVE = "active",
  ARCHIVED = "archived",
  DELETED = "deleted",
}

@Entity({ name: "channels" })
export class Channel implements IChannel {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 500 })
  description!: string;

  @Column({ type: "json", nullable: true })
  image!: { type: string; url: string; publicId: string } | null;

  @Column({ type: "enum", enum: ChannelStatus, default: ChannelStatus.ACTIVE })
  status!: ChannelStatus;

  @Column({ type: "varchar", length: 255 })
  link!: string;

  @CreateDateColumn({ type: "timestamp", nullable: false })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp", nullable: false })
  updatedAt!: Date;

  @OneToMany(() => UserChannel, (userChannel) => userChannel.channel)
  userChannels!: Promise<UserChannel[]>;
}
