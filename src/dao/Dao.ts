import {
  ObjectLiteral,
  Repository,
  DeepPartial,
  EntityTarget,
  FindOptionsWhere,
} from "typeorm";
import { AppDataSource } from "../config/database.js";
import { QueryRunner } from "typeorm/browser";

export default class Dao {
  getRepository<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Repository<T> {
    return queryRunner
      ? queryRunner.manager.getRepository<T>(entity)
      : AppDataSource.getRepository<T>(entity);
  }

  async findOne<T extends ObjectLiteral>(
    options: Partial<T>,
    entity: EntityTarget<T>,
    relations?: string[] // <-- Nuevo parámetro opcional para relaciones
  ): Promise<T | null> {
    try {
      const repository = this.getRepository<T>(entity);
      return await repository.findOne({
        where: options,
        relations, // <-- Agrega las relaciones si existen
      });
    } catch (error) {
      console.error("Error finding document:", error);
      return null;
    }
  }

  async getAll<T extends ObjectLiteral>(
    options: Partial<T> | FindOptionsWhere<T>,
    entity: EntityTarget<T>,
    relations?: string[] // <-- Nuevo parámetro opcional para relaciones
  ): Promise<T[]> {
    try {
      const repository = this.getRepository<T>(entity);
      const results = await repository.find({
        where: options,
        relations,
      });
      return results;
    } catch (error) {
      console.error("Error retrieving documents:", error);
      return [];
    }
  }

  async save<T extends ObjectLiteral>(
    document: T,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T | null> {
    try {
      const repository = this.getRepository<T>(entity, queryRunner);
      const newRecord = repository.create(document);
      return await repository.save(newRecord);
    } catch (error) {
      console.error("Error saving document:", error);
      return null;
    }
  }

  async saveMany<T extends ObjectLiteral>(
    documents: T[],
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T[] | null> {
    try {
      const repository = this.getRepository<T>(entity, queryRunner);
      const newRecords = repository.create(documents);
      return await repository.save(newRecords);
    } catch (error) {
      console.error("Error saving multiple documents:", error);
      return null;
    }
  }

  async update<T extends ObjectLiteral>(
    document: DeepPartial<T> & { id: number | string },
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T | null> {
    try {
      const { id, ...updateData } = document;
      const repository = this.getRepository<T>(entity, queryRunner);

      const updateObject = { ...updateData } as DeepPartial<T>;

      await repository.update(id, updateObject as any);

      const updatedRecord = await repository.findOne({ where: { id } as any });

      if (!updatedRecord) {
        throw new Error("Error updating document");
      }
      return updatedRecord;
    } catch (error) {
      console.error("Error updating document:", error);
      return null;
    }
  }

  async updateMany<T extends ObjectLiteral>(
    filter: Partial<T>,
    updateData: Partial<T>,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null> {
    try {
      const repository = this.getRepository<T>(entity, queryRunner);
      const result = await repository.update(filter, updateData);
      return result.affected || null;
    } catch (error) {
      console.error("Error updating multiple documents:", error);
      return null;
    }
  }

  async delete<T extends ObjectLiteral>(
    filter: Partial<T>,
    entity: EntityTarget<T>
  ): Promise<boolean> {
    try {
      const repository = this.getRepository<T>(entity);
      const result = await repository.delete(filter);
      return (result.affected || 0) > 0;
    } catch (error) {
      console.error("Error deleting document:", error);
      return false;
    }
  }

  async deleteMany<T extends ObjectLiteral>(
    filter: Partial<T>,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null> {
    try {
      const repository = this.getRepository<T>(entity, queryRunner);
      const result = await repository.delete(filter);
      return result.affected || null;
    } catch (error) {
      console.error("Error deleting documents:", error);
      return null;
    }
  }
}
