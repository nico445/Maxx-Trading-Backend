import {
  ObjectLiteral,
  EntityTarget,
  FindOptionsWhere,
  Repository,
} from "typeorm";
import { QueryRunner } from "typeorm/browser";

export interface IDao {
  getRepository<T extends ObjectLiteral>(
    entity: EntityTarget<T>
  ): Repository<T>;
  findOne<T extends ObjectLiteral>(
    options: Partial<T>,
    entity: EntityTarget<T>,
    relations?: string[]
  ): Promise<T | null>;
  getAll<T extends ObjectLiteral>(
    options: Partial<T> | FindOptionsWhere<T>,
    entity: EntityTarget<T>,
    relations?: string[] // <-- Agregamos relaciones opcionales
  ): Promise<T[]>;
  save<T extends ObjectLiteral>(
    data: any,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T | null>;
  saveMany<T extends ObjectLiteral>(
    data: any,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T[] | null>;
  update<T extends ObjectLiteral>(
    data: any,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<T | null>;
  updateMany<T extends ObjectLiteral>(
    filter: Partial<T>,
    updateData: Partial<T>,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null>;
  delete<T extends ObjectLiteral>(
    filter: any,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<boolean>;
  deleteMany<T extends ObjectLiteral>(
    filter: Partial<T>,
    entity: EntityTarget<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null>;
}
