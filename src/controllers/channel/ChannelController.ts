import { NextFunction, Request, Response } from "express";
import { response } from "../../utils/response/response.js";
import {
  channelService,
  chatService,
  userChannelService,
} from "../../services/index.js";
import {
  deleteFile,
  deleteFolder,
  uploadSingle,
} from "../../coudinary/cloudinary.js";
import { IChannel } from "../../interfaces/models/channel/ChannelInterfaces.js";
import { User, UserRole } from "../../models/user/User.js";
import { AppDataSource } from "../../config/database.js";
import { Channel, ChannelStatus } from "../../models/channel/Channel.js";
import { In } from "typeorm";

const getChannels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const channels = await channelService.getAll({
      status: In([ChannelStatus.ACTIVE, ChannelStatus.ARCHIVED]),
    });

    response(res, 200, channels);
  } catch (error) {
    console.log(error);
    next(error);
  }
};


const getChannelById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const channel = res.locals.channel;
  try {
    response(res, 200, channel);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const createChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name, description, link } = req.body;
  const file = res.locals.file;
  const users: User[] = res.locals.users || [];
  let uploadedPublicId: string | null = null;

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // 1️⃣ Crear el canal sin imagen
    const newChannel = (await channelService.insert(
      {
        name,
        description,
        image: null,
        link,
      },
      queryRunner
    )) as Channel & { id: number };

    if (!newChannel || !newChannel.id) {
      throw new Error("Channel not created");
    }

    // 2️⃣ Subir imagen usando el ID del canal como nombre de carpeta
    const uploadResult = await uploadSingle(
      file?.buffer as Buffer,
      "channels",
      newChannel.id, // 📂 Maxx/channels/<channelId>/
      file?.originalname as string,
      file.mimetype
    );

    uploadedPublicId = uploadResult.public_id;

    // 3️⃣ Actualizar canal con la imagen
    const updatedImage = {
      type: uploadResult.resource_type,
      url: uploadResult.secure_url,
      publicId: uploadedPublicId,
    };

    await channelService.update(
      newChannel.id,
      { image: updatedImage },
      queryRunner
    );

    // 4️⃣ Crear su chat asociado
    const savedChannel = await queryRunner.manager.findOne(Channel, {
      where: { id: newChannel.id },
    });

    if (savedChannel) {
      await chatService.insert({ channelId: savedChannel }, queryRunner);
    }

    // 5️⃣ Asignar usuarios si hay
    if (newChannel.id && users.length > 0) {
      const userChannelsData = users.map((user: User) => ({
        user,
        channel: { id: newChannel.id, name: newChannel.name },
        role: UserRole.PUBLISHER,
      }));
      await userChannelService.insertMany(userChannelsData, queryRunner);
    }

    await queryRunner.commitTransaction();
    await queryRunner.release();
    response(res, 200, { payload: newChannel });
  } catch (error) {
    await queryRunner.rollbackTransaction();
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }

    console.error(error);
    next(error);
  } finally {
    await queryRunner.release();
  }
};

const updateChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  const body = req.body;
  const channelChecked = res.locals.channelChecked;
  const file = req.file;
  let uploadedPublicId: string | null = null;

  try {
    if (!file) {
      await channelService.update(Number(id), body);
      response(res, 200, "Channel updated successfully");
      return;
    }
    if (file) {
      // Subir la nueva imagen con el nombre correcto
      const uploadResult = await uploadSingle(
        file.buffer as Buffer,
        "channels",
        channelChecked.id,
        file?.originalname as string,
        file.mimetype
      );

      uploadedPublicId = uploadResult.public_id;

      // Guardar la nueva imagen
      const newImage = {
        type: uploadResult.resource_type,
        url: uploadResult.secure_url,
        publicId: uploadedPublicId,
      };
      console.log(channelChecked);

      await deleteFile(channelChecked.image.publicId);
      await channelService.update(Number(id), { image: newImage });
    }

    // Asegurarnos de que hay datos en `body` antes de actualizar
    if (Object.keys(body).length > 0) {
      await channelService.update(Number(id), body);
    }

    response(res, 200, "Channel updated successfully");
  } catch (error) {
    if (uploadedPublicId) {
      await deleteFile(uploadedPublicId);
    }
    console.log(error);
    next(error);
  }
};

const deleteChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const channel = res.locals.channel;

    await channelService.update(Number(id), { status: ChannelStatus.DELETED });
    response(res, 200, `channel: ${channel.name} deleted successfully`);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const toggleArchiveChannel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const channel = await channelService.getBy({ id: Number(id) });

    if (!channel) {
      return response(res, 404, "Channel not found");
    }

    let newStatus: ChannelStatus;
    if (channel.status === ChannelStatus.ACTIVE) {
      newStatus = ChannelStatus.ARCHIVED;
    } else if (channel.status === ChannelStatus.ARCHIVED) {
      newStatus = ChannelStatus.ACTIVE;
    } else {
      return response(res, 400, "Cannot archive a deleted channel");
    }

    await channelService.update(Number(id), { status: newStatus });
    response(res, 200, `Channel ${channel.name} status updated to ${newStatus}`);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export default {
  getChannelById,
  createChannel,
  deleteChannel,
  updateChannel,
  getChannels,
  toggleArchiveChannel,
};
