import { NextFunction, Request, Response } from "express";
import { response } from "../../utils/response/response.js";
import { userFcmTokenService } from "../../services/index.js";
import { IUserFcmToken } from "../../interfaces/models/userFcmToken/userFcmTokenInterface.js";

const getUserFcmToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const email = req.user?.email;
  const source = req.user?.source;

  try {
    const userFcmTokenData = await userFcmTokenService.getBy({
      email,
      source,
    });
    if (!userFcmTokenData) {
      throw new Error("User FCM token not found");
    }
    response(res, 200, userFcmTokenData);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const newUserFcmToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { fcmToken } = req.body;
  const email = res.locals.email;
  const source = res.locals.source;
  const channels = req.user?.channels;
  const userToken = res.locals.userToken;
  try {
    const data: IUserFcmToken = {
      email,
      source,
      fcmToken,
      channels,
    };
    if (userToken) {
      await userFcmTokenService.update(Number(userToken.id), data);
      response(res, 200, "User FCM token updated successfully");
    } else {
      await userFcmTokenService.insert(data);
      response(res, 200, "User FCM token created successfully");
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const deleteUserFcmToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userToken = res.locals.userToken;
  try {
    console.log("userToken", userToken);
    await userFcmTokenService.delete(userToken.id);
    response(res, 200, "User FCM token deleted successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export default {
  getUserFcmToken,
  newUserFcmToken,
  deleteUserFcmToken,
};
