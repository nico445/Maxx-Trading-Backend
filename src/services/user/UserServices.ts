// services/UserService.ts
import { IDao } from "../../dao/DaoInterface.js";
import { IUser } from "../../interfaces/models/user/UserInterface.js";
import { User } from "../../models/user/User.js";
import GenericQueries from "../GenericQueries.js";
import { AppDataSource } from "../../config/database.js";
import bcrypt from "bcryptjs";

export default class UserService extends GenericQueries<IUser> {
  constructor(dao: IDao) {
    super(dao, User);
  }

  // 👇 Importante: garantizamos que siempre retorna tokenVersion
  async getBy(where: Partial<IUser>): Promise<IUser | null> {
    const repo = this.dao.getRepository(User);
    return repo.findOne({
      where: where as any,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        password: true,
        tokenVersion: true, // 🔐 necesario para comparar en el middleware
        createdAt: true,
        updatedAt: true,
      },
      // relations: { userChannels: false }, // (opcional) deja en false si no lo necesitas aquí
    });
  }

  async getAllPaginated(
    page: any,
    limit: any,
    filter: Partial<IUser> = {}
  ): Promise<{
    users: IUser[];
    total: number;
    page: number;
    totalPages: number;
    message?: string;
  }> {
    try {
      const MAX_LIMIT = 20;

      const parsedPage = parseInt(page, 10);
      let parsedLimit = parseInt(limit, 10);

      if (isNaN(parsedPage) || parsedPage < 1) {
        throw new Error("Page must be a positive integer");
      }
      if (isNaN(parsedLimit) || parsedLimit < 1) {
        throw new Error("Limit must be a positive integer");
      }

      const repository = this.dao.getRepository(User);
      const total = await repository.count({ where: filter });

      parsedLimit = Math.min(parsedLimit, total, MAX_LIMIT);
      const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

      if (parsedPage > totalPages) {
        return {
          users: [],
          total,
          page: parsedPage,
          totalPages,
          message: `Page ${parsedPage} exceeds the total number of pages (${totalPages}).`,
        };
      }

      const skip = (parsedPage - 1) * parsedLimit;

      const users = await repository.find({
        where: filter as any,
        order: { createdAt: "DESC" },
        skip,
        take: parsedLimit,
        select: [
          "id",
          "firstName",
          "lastName",
          "email",
          "role",
          "status",
          "createdAt",
          "updatedAt",
          // NOTA: aquí normalmente no necesitas tokenVersion
        ],
      });

      return { users, total, page: parsedPage, totalPages };
    } catch (error) {
      console.error(error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to get paginated users"
      );
    }
  }

  async changePassword(id: number, newPassword: string): Promise<boolean> {
    const repository = AppDataSource.getRepository(User);
    const user = await repository.findOne({
      where: { id },
      select: { id: true, password: true, tokenVersion: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 🔐 Al cambiar la contraseña, revoca TODAS las sesiones activas
    user.password = hashedPassword;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    await repository.save(user);
    return true;
  }
}
