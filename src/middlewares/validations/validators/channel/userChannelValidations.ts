import { NextFunction, Request, Response } from "express";
import { ClientError, NotFoundError } from "../../../../utils/errors/errors.js";
import { channelService, userService } from "../../../../services/index.js";
import { In } from "typeorm";
import { validateDataSchemas } from "../../index.js";
import { idSchema } from "../../schemas/objects/ids/idsSchema.js";

export const validateGetUsersChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  try {
    validateDataSchemas({ id }, idSchema);
    const channel = await channelService.getBy({ id: Number(id) });
    if (!channel) {
      throw new NotFoundError("Channel not fount");
    }
    res.locals.channel = channel;
    next();
  } catch (error) {
    console.log(error);
    next();
  }
};

export const validateUpdateUserChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;

  // 🔹 Extraemos directamente los arrays desde req.body
  const usersIdsAdd: number[] = Array.isArray(req.body.usersToAdd)
    ? req.body.usersToAdd
    : [];
  const usersIdsRemove: number[] = Array.isArray(req.body.usersToRemove)
    ? req.body.usersToRemove
    : [];

  try {
    // 🔹 Validar si el canal existe
    const channel = await channelService.getBy({ id: parseInt(id) });
    if (!channel) {
      throw new NotFoundError("Channel not found");
    }

    // 🔹 Validar usuarios a agregar
    if (usersIdsAdd.length > 0) {
      const users = await userService.getAll({ id: In(usersIdsAdd) });
      const foundUserIds = new Set(users.map((user) => user.id));

      const missingUsers = usersIdsAdd.filter((id) => !foundUserIds.has(id));
      const inactiveUsers = users
        .filter((user) => user.status !== "active")
        .map((user) => user.id!);

      if (missingUsers.length > 0 || inactiveUsers.length > 0) {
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
        throw new ClientError(errorMessage.trim());
      }

      // ✅ Guardar usuarios validados en `res.locals`
      res.locals.usersToAdd = users;
    } else {
      res.locals.usersToAdd = [];
    }

    res.locals.usersToRemove = usersIdsRemove;
    next();
  } catch (error) {
    next(error);
  }
};
