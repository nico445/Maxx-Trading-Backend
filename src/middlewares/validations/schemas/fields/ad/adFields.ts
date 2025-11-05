import { z } from "zod";
import { DateTime } from "luxon";
export const title = z
  .string()
  .min(1, "Title must be at least 1 character long")
  .max(255, "Title must be 255 characters or less");

export const description = z.string().nullable();

export const redirectUrl = z
  .string()
  .max(500, "Redirect URL must be 500 characters or less")
  .nullable();

export const startDate = z
  .string()
  .regex(/^\d{4}[-/]\d{2}[-/]\d{2}$/, "Invalid date format")
  .transform((val) => new Date(val.replace(/\//g, "-")));

export const endDate = z
  .string()
  .regex(/^\d{4}[-/]\d{2}[-/]\d{2}$/, "Invalid date format")
  .transform((val) => new Date(val.replace(/\//g, "-")));

export const startTime = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Start time must be in HH:MM format");
export const endTime = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "End time must be in HH:MM format");

export const adDateTimeSchema = z
  .object({
    startDate: startDate,
    startTime: startTime,
    endDate: endDate,
    endTime: endTime,
  })
  .refine(
    (data) => {
      const start = DateTime.fromFormat(
        `${data.startDate.toISOString().split("T")[0]} ${data.startTime}`,
        "yyyy-MM-dd HH:mm",
        { zone: "Europe/Rome" }
      );
      const end = DateTime.fromFormat(
        `${data.endDate.toISOString().split("T")[0]} ${data.endTime}`,
        "yyyy-MM-dd HH:mm",
        { zone: "Europe/Rome" }
      );
      return end >= start;
    },
    {
      message: "endDateTime must be greater than or equal to startDateTime",
      path: ["endTime"],
    }
  );

export const adStatus = z.enum(["active", "finished", "deleted"]);
