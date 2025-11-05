import { ChannelStatus } from "../../../models/channel/Channel.js";

export interface IChannel {
  id?: number;
  name: string;
  description: string;
  image: { type: string; url: string; publicId: string } | null;
  status?: ChannelStatus;
  link: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserChannel {
  id?: number;
  user: number | { id: number; firstName: string; lastName: string };
  channel: number | { id: number; name: string };
  role?: string;
}
