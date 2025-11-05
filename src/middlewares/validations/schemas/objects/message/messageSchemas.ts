import { z } from "zod";
import * as fields from "../../fields/message/messageFields.js";

export const messageScheduled = z.object({
  content: fields.content,
  scheduledAt: fields.dateSchema,
});

export const messageFields = z.object({
  content: fields.content,
});

export const messageUpdateFields = z
  .object({
    content: fields.content,
  })
  .partial();
