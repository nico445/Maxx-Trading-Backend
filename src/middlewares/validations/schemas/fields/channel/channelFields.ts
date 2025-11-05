import { z } from "zod";

export const channelName = z
  .string()
  .min(1, "Channel name must be at least 1 character long")
  .max(50, "Channel name must be at most 50 characters long");
export const description = z
  .string()
  .min(1, "Description must be at least 1 character long")
  .max(100, "Description must be at most 100 characters long");
export const link = z.string();
