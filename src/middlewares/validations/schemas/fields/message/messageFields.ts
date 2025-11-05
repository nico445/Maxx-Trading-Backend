import { z } from "zod";
import { DateTime } from "luxon";

export const content = z
  .string()
  .min(1, "Content must be at least 1 character long")
  .max(1500, "Content must be at most 1500 characters long");

export const dateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/,
    "Invalid format. Use 'YYYY-MM-DD HH:mm'"
  )
  .refine((dateString) => {
    const dateTime = DateTime.fromFormat(dateString, "yyyy-MM-dd HH:mm", {
      zone: "Europe/Rome",
    });

    if (!dateTime.isValid) return false;
    return dateTime.toMillis() >= DateTime.now().toMillis();
  }, "The date must be equal to or after the current time.");
