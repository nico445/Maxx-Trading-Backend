import { IDao } from "../../dao/DaoInterface.js";
import { IAd } from "../../interfaces/models/ad/AdInterfaces.js";
import { Ad } from "../../models/ad/Ad.js";
import GenericQueries from "../GenericQueries.js";
import { FindOptionsWhere } from "typeorm";
export default class AdService extends GenericQueries<IAd> {
  constructor(dao: IDao) {
    super(dao, Ad); // Se utiliza el mismo nombre que definimos en Ad.model
  }

  async getAllChannelPaginated(
    page: any,
    limit: any,
    filter: Partial<IAd> = {}
  ): Promise<{
    ads: IAd[];
    total: number;
    page: number;
    totalPages: number;
    message?: string;
  }> {
    try {
      // Definir límite máximo permitido
      const MAX_LIMIT = 20;

      // Validaciones de page y limit
      const parsedPage = parseInt(page, 10);
      let parsedLimit = parseInt(limit, 10);

      if (isNaN(parsedPage) || parsedPage < 1) {
        throw new Error("Page must be a positive integer");
      }

      if (isNaN(parsedLimit) || parsedLimit < 1) {
        throw new Error("Limit must be a positive integer");
      }

      const cleanFilter = Object.fromEntries(
        Object.entries(filter).filter(([key, value]) => {
          // Evitar error con image: null
          if (key === "image" && value === null) return false;
          return value !== undefined;
        })
      ) as FindOptionsWhere<Ad>;

      const repository = this.dao.getRepository(Ad);
      const total = await repository.count({ where: cleanFilter });

      // Ajustar el límite si es mayor que la cantidad total de usuarios
      parsedLimit = Math.min(parsedLimit, total, MAX_LIMIT);

      // Calcular el total de páginas
      const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

      // Si la página es mayor al total de páginas, devolver un mensaje
      if (parsedPage > totalPages) {
        return {
          ads: [],
          total,
          page: parsedPage,
          totalPages,
          message: `Page ${parsedPage} exceeds the total number of pages (${totalPages}).`,
        };
      }

      // Definir cuántos registros saltar
      const skip = (parsedPage - 1) * parsedLimit;

      const ads = await repository.find({
        where: cleanFilter,
        order: { createdAt: "DESC" },
        skip,
        take: parsedLimit,
      });

      return {
        ads,
        total,
        page: parsedPage,
        totalPages,
      };
    } catch (error) {
      console.error(error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to get paginated users"
      );
    }
  }
}
