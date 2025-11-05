import { NextFunction, Request, Response } from "express";
import { userChannelService } from "../../services/index.js";
import { response } from "../../utils/response/response.js";
import { AppDataSource } from "../../config/database.js";

const getUsersByChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const channel = res.locals.channel;
  try {
    const users = await userChannelService.getUsersByChannel(
      parseInt(channel.id)
    );
    response(res, 200, users);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const updateUserChannel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  const usersToAdd = res.locals.usersToAdd; // Ya validados en `validateUpdateUserChannel`
  const usersToRemove = res.locals.usersToRemove; // Ya validados en `validateUpdateUserChannel`

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  try {
    await Promise.all(
      usersToRemove.map(async (user: any) => {
        await userChannelService.deleteMany(
          { user: user, channel: parseInt(id) },
          queryRunner
        );
      })
    );

    if (usersToAdd.length > 0) {
      const newRelations = usersToAdd.map((user: any) => ({
        user: user.id,
        channel: parseInt(id),
      }));
      await userChannelService.insertMany(newRelations, queryRunner);
    }

    await queryRunner.commitTransaction();
    await queryRunner.release();
    response(res, 200, "Users updated in channel successfully");
  } catch (error) {
    await queryRunner.rollbackTransaction();
    await queryRunner.release();
    console.log(error);
    next(error);
  }
};

export default { updateUserChannel, getUsersByChannel };
