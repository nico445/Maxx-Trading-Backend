import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { IAd } from "../../interfaces/models/ad/AdInterfaces.js";

export enum AdStatus {
  ACTIVE = "active",
  PENDING = "pending",
  FINISHED = "finished",
  DELETED = "deleted",
}

@Entity({ name: "ads" })
export class Ad implements IAd {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  title!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "json", nullable: true })
  image?: { url: string; publicId: string } | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  redirectUrl?: string;

  @Column({ type: "datetime" })
  startDateTime!: Date;

  @Column({ type: "datetime" })
  endDateTime!: Date;
  @Column({ type: "int", unsigned: true, default: 0 })
  views!: number;

  @Column({ type: "int", unsigned: true, default: 0 })
  clicks!: number;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt!: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updatedAt!: Date;

  @Column({
    type: "enum",
    enum: AdStatus,
    default: AdStatus.PENDING,
  })
  status!: AdStatus;
}
