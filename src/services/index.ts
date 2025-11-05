import Dao from "../dao/Dao.js";
import { IDao } from "../dao/DaoInterface.js";
import AdClickService from "./ads/AdClickService.js";
import AdService from "./ads/AdsService.js";
import AdViewService from "./ads/AdViewService.js";
import BlackListListService from "./blacklist/BlackList.js";
import ChannelService from "./channel/ChannelServices.js";
import UserChannelService from "./channel/userChannelServices.js";
import ChatService from "./chat/ChatService.js";
import MessageReactionService from "./chat/MessageReaction.js";
import MessageService from "./chat/MessageService.js";
import PinnedMessageService from "./chat/PinnedMessageService.js";
import UserService from "./user/UserServices.js";
import UserFcmTokenService from "./userFcmToken/UserFcmTokenService.js";
// Importa otros servicios según corresponda

// Creamos una instancia del DAO; ya no es necesario pasar config.mongo.
const dao: IDao = new Dao();

// Creamos una instancia del servicio, pasando la clase de la entidad (Channel) en el constructor del servicio.
export const channelService: ChannelService = new ChannelService(dao);
// Creamos una instancia del servicio, pasando la clase de la entidad (User) en el constructor del servicio.
export const userService: UserService = new UserService(dao);
export const messageService: MessageService = new MessageService(dao);
export const messageReactionService: MessageReactionService =
  new MessageReactionService(dao);
export const adService: AdService = new AdService(dao);
export const userChannelService: UserChannelService = new UserChannelService(
  dao
);
export const adClickService: AdClickService = new AdClickService(dao);
export const adViewService: AdViewService = new AdViewService(dao); // Cambia esto si tienes un servicio diferente para AdView
export const chatService: ChatService = new ChatService(dao);
export const blacklistService: BlackListListService = new BlackListListService(
  dao
);
export const pinnedMessageService: PinnedMessageService =
  new PinnedMessageService(dao);
export const userFcmTokenService: UserFcmTokenService = new UserFcmTokenService(
  dao
);
