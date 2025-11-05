import { z } from "zod";
import * as fields from "../../fields/ad/adFields.js";

export const createAdSchema = z.object({
  title: fields.title,
  description: fields.description,
  redirectUrl: fields.redirectUrl,
  startDate: fields.startDate,
  startTime: fields.startTime,
  endDate: fields.endDate,
  endTime: fields.endTime,
});

export const updateAdSchema = z
  .object({
    title: fields.title,
    description: fields.description,
    redirectUrl: fields.redirectUrl,
    startDate: fields.startDate,
    startTime: fields.startTime,
    status: fields.adStatus,
  })
  .partial();
