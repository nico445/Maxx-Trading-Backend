import { NextFunction, Request, Response } from "express";
import { validateDataSchemas } from "../../index.js";
import {
  createChannelSchema,
  updateChannelSchema,
} from "../../schemas/objects/channel/channelSchemas.js";
import { ClientError, NotFoundError } from "../../../../utils/errors/errors.js";
import { channelService, userService } from "../../../../services/index.js";
import { idSchema } from "../../schemas/objects/ids/idsSchema.js";
import { In } from "typeorm";
import { IUser } from "../../../../interfaces/models/user/UserInterface.js";

export const validateGetChannelById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { channelId } = req.params;
  try {
    const parsedId = Number(channelId);
    if (isNaN(parsedId)) {
      throw new ClientError("Invalid channel ID format");
    }
    validateDataSchemas({ id: parsedId }, idSchema);
    const channel = await channelService.getBy({ id: parsedId });
    console.log(parsedId);
    console.log(channel);
    if (!channel) {
      throw new NotFoundError("Channel not found");
    }
    res.locals.channel = channel;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateCreateChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const file = req.file;
  try {
    // Validar datos con el esquema
    validateDataSchemas(req.body, createChannelSchema);

    // Si no se envían usersId, continuar sin validarlos
    const usersIds = req.body.usersId ? JSON.parse(req.body.usersId) : [];
    let users: IUser[] = [];

    if (usersIds.length > 0) {
      users = await userService.getAll({ id: In(usersIds) });

      const foundUserIds = new Set(users.map((user) => user.id));

      const missingUsers: number[] = [];
      const inactiveUsers: number[] = [];

      for (const id of usersIds) {
        if (!foundUserIds.has(id)) {
          missingUsers.push(id);
        }
      }

      for (const user of users) {
        if (user.status !== "active") {
          inactiveUsers.push(user.id!);
        }
      }

      let errorMessage = "";
      if (missingUsers.length > 0) {
        errorMessage += `The following users were not found: ${missingUsers.join(
          ", "
        )}. `;
      }
      if (inactiveUsers.length > 0) {
        errorMessage += `The following users are not active: ${inactiveUsers.join(
          ", "
        )}.`;
      }
      if (errorMessage) {
        throw new ClientError(errorMessage.trim());
      }
    }

    if (!file) {
      throw new ClientError("Image is required");
    }

    res.locals.users = users;
    res.locals.file = file;
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
};

export const validateUpdateChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    validateDataSchemas(req.body, updateChannelSchema);
    if (!id) {
      throw new ClientError("Id is required");
    }
    const channelChecked = await channelService.getBy({ id: Number(id) });
    if (!channelChecked) {
      throw new NotFoundError("Channel not found");
    }
    res.locals.channelChecked = channelChecked;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const validateIdChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    const channel = await channelService.getBy({ id: Number(id) });
    if (!channel) {
      throw new ClientError(`Channel whit id:${id} not found`, 404);
    }
    res.locals.channel = channel;
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
};
