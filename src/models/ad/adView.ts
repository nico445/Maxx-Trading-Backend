import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import {
  IAd,
  IAdMetrics,
  userSubscriber,
} from "../../interfaces/models/ad/AdInterfaces.js";
import { Ad } from "./Ad.js";

@Entity({ name: "ads_views" })
export class AdView implements IAdMetrics {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "json" })
  user!: userSubscriber;

  @ManyToOne(() => Ad, { onDelete: "CASCADE" })
  @JoinColumn({ name: "ad_id" })
  ad!: Ad;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt!: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updatedAt!: Date;
}
