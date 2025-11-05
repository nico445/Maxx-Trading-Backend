import { Channel } from "../../../models/channel/Channel.js";
import { Message } from "../../../models/message/messageModel.js";

export interface IChat {
  id?: number;
  channelId: Channel;
}
