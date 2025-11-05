import { z } from "zod";
import * as fields from "../../fields/channel/channelFields.js";

export const createChannelSchema = z.object({
  name: fields.channelName,
  description: fields.description,
  link: fields.link,
});

export const updateChannelSchema = z.object({
  name: fields.channelName.optional(),
  description: fields.description.optional(),
  link: fields.link.optional(),
});
