import { NextFunction, Request, Response } from "express";
import { blacklistService, userService } from "../../services/index.js";
import { response } from "../../utils/response/response.js";
import { IUser } from "../../interfaces/models/user/UserInterface.js";
import { createHash } from "../../utils/index.js";
import { UserStatus } from "../../models/user/User.js";
import { ClientError } from "../../utils/errors/errors.js";
import bcrypt from "bcryptjs";
import { AppDataSource } from "../../config/database.js";
import { User } from "../../models/user/User.js";

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  const { page = 1, limit = 5 } = req.query;
  try {
    const paginatedData = await userService.getAllPaginated(
      Number(page),
      Number(limit)
    );
    response(res, 200, paginatedData);
  } catch (error) {
    console.log(error);
    next(error);
  }
};
const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = res.locals.user;
    response(res, 200, user);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const createUser = async (req: Request, res: Response, next: NextFunction) => {
  const { firstName, lastName, email, password, role } = req.body;
  try {
    const hashedPassword = await createHash(password);
    const user: IUser = {
      firstName,
      lastName,
      email,
      role,
      password: hashedPassword,
    };
    await userService.insert(user);
    response(res, 200, "User created successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  const body = req.body;
  const user = res.locals.user;

  try {
    if (body.password) {
      body.password = await createHash(body.password);
    }

    if (Object.keys(body).length > 0) {
      await userService.update(Number(user.id), body);
    }

    response(res, 200, "User updated successfully");
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  const user = res.locals.user;
  try {
    await userService.update(user.id, { status: UserStatus.DELETED });
    response(res, 200, "User deleted successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const deactivateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const email = res.locals.email;
  try {
    await blacklistService.insert({ email: email });
    response(res, 200, "Account deactivate successfully");
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const toggleUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  const user = res.locals.user;
  const { status } = req.body;

  if (!["active", "deleted"].includes(status)) {
    return res.status(400).json({ message: "Invalid status value." });
  }

  try {
    await userService.update(user.id, { status });
    response(res, 200, `User ${status === "deleted" ? "deactivated" : "activated"} successfully`);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!id || !newPassword) {
      return res
        .status(400)
        .json({ message: "ID and new password are required" });
    }

    const user = await AppDataSource.getRepository(User).findOneBy({ id: Number(id) });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await AppDataSource.getRepository(User).update(id, {
      password: hashedPassword,
    });

    return res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
};
export default {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deactivateUser,
  toggleUserStatus,
  changePassword,
};
