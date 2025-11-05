import { NextFunction, Request, Response } from "express";
import { validateDataSchemas } from "../../index.js";
import {
  createAdSchema,
  updateAdSchema,
} from "../../schemas/objects/ad/adSchemas.js";
import { ClientError, NotFoundError } from "../../../../utils/errors/errors.js";
import { adService } from "../../../../services/index.js";
import { adDateTimeSchema } from "../../schemas/fields/ad/adFields.js";
import { idSchema } from "../../schemas/objects/ids/idsSchema.js";
import { AdStatus } from "../../../../models/ad/Ad.js";

export const validateIdAd = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    const ad = await adService.getBy({ id: parseInt(id) });
    if (!ad) {
      throw new ClientError("Ad not found");
    }
    res.locals.ad = ad;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateAddMetricsAd = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    const ad = await adService.getBy({
      id: parseInt(id),
      status: AdStatus.ACTIVE,
    });
    if (!ad) {
      throw new ClientError("Ad not found");
    }
    res.locals.ad = ad;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateCreateAd = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const file = req.file;
    if (!file) {
      throw new ClientError("Image is required");
    }

    // Validaciones de esquema base y de fechas/horas
    validateDataSchemas(req.body, createAdSchema);
    validateDataSchemas(
      {
        startDate: req.body.startDate,
        startTime: req.body.startTime,
        endDate: req.body.endDate,
        endTime: req.body.endTime,
      },
      adDateTimeSchema
    );

    res.locals.file = file;
    next();
  } catch (error) {
    console.log("❌ Error en validateCreateAd:", error);
    next(error);
  }
};

export const validateUpdateAd = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    validateDataSchemas(req.body, updateAdSchema);
    const ad = await adService.getBy({ id: Number(id) });

    if (!id) {
      throw new ClientError("Id is required");
    }
    res.locals.adChecked = ad;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
