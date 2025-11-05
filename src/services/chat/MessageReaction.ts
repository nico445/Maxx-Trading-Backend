import { IDao } from "../../dao/DaoInterface.js";
import { IMessageReaction } from "../../interfaces/models/message/messageReactionInterfaces.js";
import { MessageReaction } from "../../models/message/MessageReaction.js";
import GenericQueries from "../GenericQueries.js";
export default class MessageReactionService extends GenericQueries<IMessageReaction> {
  constructor(dao: IDao) {
    super(dao, MessageReaction); // Se utiliza el mismo nombre que definimos en User.model
  }

  /**
   * Trae todas las reacciones cuyas message.id estén en `ids`,
   * ordenadas por reactedAt ascendente.
   */
  async findByMessageIds(ids: number[]): Promise<MessageReaction[]> {
    if (ids.length === 0) return [];
    return this.dao
      .getRepository(MessageReaction)
      .createQueryBuilder("reaction")
      .leftJoinAndSelect("reaction.message", "message")
      .where("reaction.message_id IN (:...ids)", { ids })
      .orderBy("reaction.reactedAt", "ASC")
      .getMany();
  }

  async reactOrUpdateOrDelete({
    message,
    email,
    reaction,
  }: {
    message: any;
    email: string;
    reaction: string;
  }) {
    const repository = this.dao.getRepository(MessageReaction);

    const existingReaction = await repository.findOne({
      where: {
        message: { id: message.id },
        email,
      },
      relations: ["message", "message.chat"],
    });

    // Si existe y es la misma → eliminar
    if (existingReaction && existingReaction.reaction === reaction) {
      const previouslyReaction = existingReaction.reaction;
      await repository.delete(existingReaction.id);
      return {
        type: "deleted",
        messageReaction: existingReaction,
        previouslyReaction,
      };
    }

    // Si existe pero es diferente → actualizar
    if (existingReaction) {
      const previouslyReaction = existingReaction.reaction;
      existingReaction.reaction = reaction;
      existingReaction.reactedAt = new Date();
      const updated = await repository.save(existingReaction);
      return {
        type: "updated",
        messageReaction: updated,
        previouslyReaction,
      };
    }

    // Si no existe → crear
    const newReaction = repository.create({
      message,
      email,
      reaction,
    });
    const savedReaction = await repository.save(newReaction);
    return {
      type: "created",
      messageReaction: savedReaction,
    };
  }
}
