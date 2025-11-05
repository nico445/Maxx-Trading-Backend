import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from "typeorm";
import { IUserFcmToken } from "../../interfaces/models/userFcmToken/userFcmTokenInterface.js";

@Entity({ name: "user_fcm_tokens" })
@Unique(["email", "source"])
export class UserFcmToken implements IUserFcmToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar" })
  email!: string;

  @Column({ type: "varchar" })
  source!: string;

  @Column({ type: "text" })
  fcmToken!: string;

  @Column({ type: "json", nullable: true })
  channels?: number[];

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
