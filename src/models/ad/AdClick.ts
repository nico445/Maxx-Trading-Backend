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

@Entity({ name: "ads_clicks" })
export class AdClick implements IAdMetrics {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "json" })
  user!: userSubscriber;

  @ManyToOne(() => Ad, (ad) => ad.id, { onDelete: "CASCADE" })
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
