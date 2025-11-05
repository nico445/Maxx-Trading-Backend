import { IDao } from "../../dao/DaoInterface.js";
import { IAdMetrics } from "../../interfaces/models/ad/AdInterfaces.js";
import { AdClick } from "../../models/ad/AdClick.js";
import GenericQueries from "../GenericQueries.js";

export default class AdClickService extends GenericQueries<IAdMetrics> {
  constructor(dao: IDao) {
    super(dao, AdClick); // Se utiliza el mismo nombre que definimos en Ad.model
  }

  async userHasClickedAd(userId: number, adId: number): Promise<boolean> {
    const repository = this.dao.getRepository(AdClick);

    const existingClick = await repository
      .createQueryBuilder("adClick")
      .where("JSON_EXTRACT(adClick.user, '$.id') = :userId", { userId }) // ✅ Extrae el id del JSON
      .andWhere("adClick.ad_id = :adId", { adId }) // ✅ Usa el alias correcto
      .getOne();

    return !!existingClick;
  }
}
