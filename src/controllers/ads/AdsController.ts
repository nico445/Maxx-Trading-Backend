import { NextFunction, Request, Response } from "express";
import { response } from "../../utils/response/response.js";
import { deleteFile, deleteFolder, uploadSingle } from "../../coudinary/cloudinary.js";
import { adClickService, adService, adViewService } from "../../services/index.js";
import { AppDataSource } from "../../config/database.js";
import AnunciosData from "../../utils/data/dataAnuncios.json" with { type: "json" };
import { Ad, AdStatus } from "../../models/ad/Ad.js";
import {  convertAdTimesToUTC } from "../../utils/index.js";
import { handleAdScheduling } from "../../services/redis/redisService.js";
import { IAd } from "../../interfaces/models/ad/AdInterfaces.js";
import { tryCatch } from "bullmq";
import { NotFoundError } from "../../utils/errors/errors.js";

const getSeeder = async (req: Request, res: Response, next: NextFunction) => {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  try {
    const ads = AnunciosData;
    for (const ad of ads) {
      const existingAds = await adService.getAll({ title: ad.title });
      if(existingAds.length > 0) {
        console.log(`Anuncio ${ad.title} ya existe`);
        continue;
      }
      const ahora = new Date();
      const membresia = queryRunner.manager.create(Ad, {
        ...ad,
        redirectUrl: ad.redirectUrl,
        imageUrl: ad.imageUrl,
        createdAt: ahora,
        updatedAt: ahora,
      });
      await queryRunner.manager.save(Ad, membresia);
    }
    await queryRunner.commitTransaction();
    response(res, 200, "Anuncios creados correctamente");
  }
  catch (error) {
    console.log(error);
    next(error);
  }
}
const getAds = async (req: Request, res: Response, next: NextFunction) => {
  const { page = 1, limit = 5 } = req.query;
  try {
     const paginatedData = await adService.getAllChannelPaginated(
          Number(page),
          Number(limit)
        );
    response(res, 200, paginatedData);
  } catch (error) {
    console.log(error);
    next(error);
  }
};


const getActiveAds = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ads =  await adService.getAll({status: AdStatus.ACTIVE});
    response(res, 200, ads);
  } catch (error) {
    console.log(error)
    next(error)
  }
}

const getAdById = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const ad = await adService.getBy({ id: Number(id) });
  try {
    response(res, 200, ad);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const addClickToAd = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const user = req.user;
  const ad = res.locals.ad
  try {
    // Si no hay usuario, salimos
    if (!user) {
      return response(res, 401, "Unauthorized");
    }

    // Verificar si el usuario ya hizo click en este ad
    const hasClicked = await adClickService.userHasClickedAd(Number(user.id), Number(id))
    console.log(hasClicked)

    // Si el usuario ya hizo click, no sumamos nada
    if (hasClicked) {
      return response(res, 200, "User already clicked on this ad");
    }

    // Crear el nuevo click
    const newClick = {
      user: {
        id: Number(user?.id),
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
      },
      ad: {
        id: Number(id),
        title: ad.title,
        image: ad.image,
        startDateTime: ad.startDateTime,
        endDateTime: ad.endDateTime,
      },
    };

    // Insertar el click
    await adClickService.insert(newClick);

    // Sumar +1 a los clicks del ad
    if (ad.clicks !== undefined) {
      await adService.update(id, { clicks: ad.clicks + 1 });
    } else {
      throw new Error("Ad clicks count is undefined");
    }

    response(res, 200, "Click added successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const addViewToAd = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const user = req.user;
  const ad = res.locals.ad
  try {
    if (!user) {
      return response(res, 401, "Unauthorized");
    }

    const hasViewed = await adViewService.userHasViewedAd(Number(user.id), Number(id));

    if (hasViewed) {
      return response(res, 200, "User already viewed this ad");
    }

    const newView = {
      user: {
        id: Number(user?.id),
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
      },
      ad: {
        id: Number(id),
        title: ad.title,
        image: ad.image,
        startDateTime: ad.startDateTime,
        endDateTime: ad.endDateTime,
      },
    };

    // Inserta la vista
    await adViewService.insert(newView);

    // Incrementa views en el Ad
    if (ad.views !== undefined) {
      await adService.update(id, { views: ad.views + 1 });
    } else {
      throw new Error("Ad views count is undefined");
    }

    response(res, 200, "View added successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};


const getAdMetricsById = async (req: Request, res: Response, next: NextFunction) => {
  const ad = res.locals.ad;
  try {
    const [clicks, views] = await Promise.all([
      adClickService.getAll({ ad: { id: ad.id } as Ad }),
      adViewService.getAll({ ad: { id: ad.id } as Ad })
    ]);

    response(res, 200, {
      adId: ad.id,
      title: ad.title,
      clicks: clicks.length,
      views: views.length,
      clickDetails: clicks,
      viewDetails: views
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const createAd = async (req: Request, res: Response, next: NextFunction) => {
  const { title, description, redirectUrl, startDate, startTime, endDate, endTime } = req.body;
  const file = res.locals.file;

  let uploadedPublicId: string | null = null;
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
  try {
    const startDateTime = convertAdTimesToUTC(startDate, startTime);
    const endDateTime = convertAdTimesToUTC(endDate, endTime);

    if (!startDateTime || !endDateTime) {
      throw new Error("Invalid start or end date");
    }

    // 1️⃣ Crear el Ad sin imagen aún
    const ad = await adService.insert({
      title,
      description,
      image: null, 
      redirectUrl,
      startDateTime,
      endDateTime,
    }, queryRunner);

    if(!ad){
      throw new Error("Ad not created");
    }

    // 2️⃣ Subir imagen con el ID del ad como parte del path
    const uploadResult = await uploadSingle(
      file?.buffer as Buffer,
      "ads",
      ad.id!, // folder: Maxx/ads/<ad.id>/
      file?.originalname as string,
      file.mimetype
    );
    uploadedPublicId = uploadResult.public_id;
    // 3️⃣ Actualizar ad con datos de imagen
    if (ad.id === undefined) {
      throw new Error("Ad ID is undefined");
    }
    const updatedAd = await adService.update(ad.id, {
      image: {
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
      },
    },queryRunner);

    // 4️⃣ Emitir notificación si es futura
    if (startDateTime.getTime() > Date.now()) {
      req.io.emit("newPendingAd", { ...updatedAd });
    }
    if (updatedAd) {
      await handleAdScheduling(updatedAd, req.io);
    } else {
      throw new Error("Updated ad is null");
    }
    await queryRunner.commitTransaction();
    await queryRunner.release();
    response(res, 200, "Ad created successfully");
  } catch (error) {
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }
    await queryRunner.rollbackTransaction();
    await queryRunner.release();
    console.error(error);
    next(error);
  }
};

const updateAd = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const body = req.body;
  const adChecked = res.locals.adChecked;
  const file = req.file;

  let uploadedPublicId: string | null = null;

  try {
    const updates: Partial<IAd> = { ...body };

    // 📸 Si se subió una nueva imagen
    if (file) {
      // 1️⃣ Subir imagen con el ID como nombre de carpeta
      const uploadResult = await uploadSingle(
        file.buffer,
        "ads",
        adChecked.id, // carpeta: Maxx/ads/<adId>/
        file.originalname,
        file.mimetype
      );

      uploadedPublicId = uploadResult.public_id;

      // 2️⃣ Eliminar imagen anterior si existía
      if (adChecked.image?.publicId) {
        await deleteFile(adChecked.image.publicId);
      }

      // 4️⃣ Agregar nueva imagen al update
      updates.image = {
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
      };
    }

    // 5️⃣ Hacer el update si hay algo que actualizar
    if (Object.keys(updates).length > 0) {
      await adService.update(Number(id), updates);
    }

    response(res, 200, "Ad updated successfully");
  } catch (error) {
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId); // rollback en caso de error
    }
    console.error(error);
    next(error);
  }
};


const deleteAd = async (req: Request, res: Response, next: NextFunction) => {
  const ad = res.locals.ad
  try {
    await deleteFile(ad.image.publicId);
    await adService.delete(ad.id);
    response(res, 200, "Ad deleted successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export default {
  getActiveAds,
  createAd,
  deleteAd,
  addClickToAd,
  addViewToAd,
  getAdMetricsById,
  updateAd,
  getAdById,
  getAds,
  getSeeder
};
