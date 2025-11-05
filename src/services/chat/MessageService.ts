import { IDao } from "../../dao/DaoInterface.js";
import { IMessage } from "../../interfaces/models/message/messageInterface.js";
import { Message, MessageStatus } from "../../models/message/messageModel.js";
import GenericQueries from "../GenericQueries.js";
import { FindOptionsWhere, ILike } from "typeorm";

export default class MessageService extends GenericQueries<IMessage> {
  constructor(dao: IDao) {
    super(dao, Message);
  }

  async getTotalMessagesCount(
    chatId: number,
    search?: string
  ): Promise<number> {
    const repo = this.dao.getRepository(Message);
    const qb = repo
      .createQueryBuilder("message")
      .where("message.chat = :chatId", { chatId })
      .andWhere("message.status = :status", { status: MessageStatus.SEND });

    if (search?.trim()) {
      qb.andWhere("LOWER(message.content) LIKE :search", {
        search: `%${search.trim().toLowerCase()}%`,
      });
    }

    return await qb.getCount();
  }

  async getAllMessagesPaginated(
    page: number,
    limit: number,
    chatId: number,
    searchTerm?: string
  ): Promise<{
    messages: IMessage[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const MAX_LIMIT = 100;
    const MIN_LIMIT = 1;

    const parsedLimit = Number(limit);
    const parsedPage = Math.max(1, Number(page));
    const finalLimit = Math.min(Math.max(parsedLimit, MIN_LIMIT), MAX_LIMIT);
    const skip = (parsedPage - 1) * finalLimit;

    const repo = this.dao.getRepository(Message);
    const qb = repo
      .createQueryBuilder("message")
      // join chat para poder devolver el id
      .leftJoin("message.chat", "chat")
      // join usuario
      .leftJoin("message.userId", "user")
      // join reacciones
      .leftJoin("message.messageReactions", "reaction")
      // proyección: solo campos que necesitamos
      .select([
        "message.id",
        "message.content",
        "message.timestamp",
        "message.scheduledAt",
        "message.status",
        "message.image",
        "chat.id",
        "user.id",
        "user.firstName",
        "user.lastName",
        "user.email",
        "reaction.id",
        "reaction.reaction",
        "reaction.email",
        "reaction.reactedAt",
      ])
      .where("message.status = :status", { status: MessageStatus.SEND })
      .andWhere("message.chat = :chatId", { chatId });

    if (searchTerm?.trim()) {
      qb.andWhere("LOWER(message.content) LIKE :search", {
        search: `%${searchTerm.trim().toLowerCase()}%`,
      });
    }

    const [messages, total] = await qb
      .orderBy("message.timestamp", "DESC")
      .skip(skip)
      .take(finalLimit)
      .getManyAndCount();

    return {
      messages,
      total,
      page: parsedPage,
      totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
    };
  }

  async getMessagesCursorBefore(
    chatId: number,
    limit: number = 10,
    search?: string,
    before?: Date
  ): Promise<{
    messages: IMessage[];
    hasMore: boolean;
    prevCursor: string | null;
  }> {
    const MAX_LIMIT = 100;
    const finalLimit = Math.min(Math.max(limit, 1), MAX_LIMIT);

    const repo = this.dao.getRepository(Message);
    const qb = repo
      .createQueryBuilder("message")
      .leftJoin("message.userId", "user")
      .leftJoin("message.messageReactions", "reaction")
      .select([
        "message.id",
        "message.content",
        "message.timestamp",
        "message.scheduledAt",
        "message.status",
        "message.image",
        "user.id",
        "user.firstName",
        "user.lastName",
        "user.email",
        "reaction.id",
        "reaction.reaction",
        "reaction.email",
        "reaction.reactedAt",
      ])
      .where("message.status = :status", { status: MessageStatus.SEND })
      .andWhere("message.chat = :chatId", { chatId });

    // 👇 Clave para el cursor hacia atrás (scroll hacia arriba)
    if (before) {
      qb.andWhere("message.timestamp < :before", { before });
    }

    if (search?.trim()) {
      qb.andWhere("LOWER(message.content) LIKE :search", {
        search: `%${search.trim().toLowerCase()}%`,
      });
    }

    // 👇 Pedimos uno extra para saber si hay más
    const results = await qb
      .orderBy("message.timestamp", "DESC") // mensajes más antiguos primero
      .take(finalLimit + 1)
      .getMany();

    // 👇 Detectamos si hay más y eliminamos el extra si lo hay
    const hasMore = results.length > finalLimit;
    if (hasMore) results.pop();

    // 👇 Enviamos el prevCursor (timestamp del último mensaje retornado)
    const prevCursor = results.length
      ? results[
          results[results.length - 1] ? results.length - 1 : 0
        ].timestamp.toISOString()
      : null;

    return {
      messages: results,
      hasMore, // ✅ Indica si hay más mensajes para seguir cargando
      prevCursor, // 👈 Se usa en el query param para la siguiente carga
    };
  }
}
