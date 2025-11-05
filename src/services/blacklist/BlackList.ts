import { IDao } from "../../dao/DaoInterface.js";
import GenericQueries from "../GenericQueries.js";
import { IBlackList } from "../../interfaces/models/blacklist/blacklist.js";
import { BlackList } from "../../models/blackList/BlackList.js";

export default class BlackListListService extends GenericQueries<IBlackList> {
  constructor(dao: IDao) {
    super(dao, BlackList);
  }
}
