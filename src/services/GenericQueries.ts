import { EntityTarget, FindOptionsWhere } from "typeorm";
import { IDao } from "../dao/DaoInterface.js";

import { ObjectLiteral } from "typeorm";
import { QueryRunner } from "typeorm/browser";

export default class GenericQueries<T extends ObjectLiteral> {
  public dao: IDao; // DAO que realiza las operaciones en la BD.
  public entity: EntityTarget<T>; // Aquí mantenemos EntityTarget<T> como estaba

  constructor(dao: IDao, entity: EntityTarget<T>) {
    this.dao = dao;
    this.entity = entity;
  }

  async getBy(options: Partial<T>, relations?: string[]): Promise<T | null> {
    return this.dao.findOne(options, this.entity, relations);
  }

  async getAll(
    options: Partial<T> | FindOptionsWhere<T>,
    relations?: string[]
  ): Promise<T[]> {
    return this.dao.getAll(options, this.entity, relations);
  }

  async insert(data: T, queryRunner?: QueryRunner): Promise<T> {
    if (!data) throw new Error("Invalid data for insert");
    const result = await this.dao.save(data, this.entity, queryRunner);
    if (!result) throw new Error("Error inserting data");
    return result;
  }

  async insertMany(data: T[], queryRunner?: QueryRunner): Promise<T[]> {
    if (!data || data.length === 0)
      throw new Error("Invalid data for insertMany");

    const result = queryRunner
      ? await this.dao.saveMany(data, this.entity, queryRunner)
      : await this.dao.saveMany(data, this.entity);

    if (!result || result.length === 0)
      throw new Error("Error inserting multiple records");
    return result;
  }

  async update(
    id: number | string,
    document: Partial<T>,
    queryRunner?: QueryRunner
  ): Promise<T | null> {
    const updateData = { id, ...document };
    return queryRunner
      ? this.dao.update(updateData, this.entity, queryRunner)
      : this.dao.update(updateData, this.entity);
  }

  async updateMany(
    filter: Partial<T>,
    updateData: Partial<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null> {
    return this.dao.updateMany(filter, updateData, this.entity, queryRunner);
  }

  async deleteMany(
    filter: Partial<T>,
    queryRunner?: QueryRunner
  ): Promise<number | null> {
    return this.dao.deleteMany(filter, this.entity, queryRunner);
  }

  async delete(id: number | string): Promise<boolean> {
    return this.dao.delete({ id }, this.entity);
  }
}
