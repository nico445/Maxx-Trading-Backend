import { z } from "zod";

export const idField = z
  .string()
  .min(1, "ID is required")
  .regex(/^\d+$/, "ID must be a number")
  .transform(Number);
