import { IDao } from "../../dao/DaoInterface.js";
import { IAdMetrics } from "../../interfaces/models/ad/AdInterfaces.js";
import { AdView } from "../../models/ad/adView.js";
import GenericQueries from "../GenericQueries.js";

export default class AdViewService extends GenericQueries<IAdMetrics> {
  constructor(dao: IDao) {
    super(dao, AdView); // Se utiliza el mismo nombre que definimos en Ad.model
  }
  async userHasViewedAd(userId: number, adId: number): Promise<boolean> {
    const repository = this.dao.getRepository(AdView);

    const existingView = await repository
      .createQueryBuilder("adView")
      .where("JSON_EXTRACT(adView.user, '$.id') = :userId", { userId })
      .andWhere("adView.ad_id = :adId", { adId })
      .getOne();

    return !!existingView;
  }
}
