// models/User.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { IUser } from "../../interfaces/models/user/UserInterface.js";
import { UserChannel } from "../channel/UserChannel.js";

export enum UserRole {
  ADMIN = "Admin",
  SUPERADMIN = "Superadmin",
  PUBLISHER = "Publisher",
}

export enum UserStatus {
  ACTIVE = "active",
  DELETED = "deleted",
}

@Entity({ name: "users" })
export class User implements IUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar" })
  firstName!: string;

  @Column({ type: "varchar" })
  lastName!: string;

  @Column({ unique: true, type: "varchar" })
  email!: string;

  @Column({ type: "varchar" })
  password!: string;

  @Column({ name: "token_version", type: "int", default: 0 })
  tokenVersion!: number;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.PUBLISHER,
  })
  role!: UserRole;

  @Column({
    type: "enum",
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status!: UserStatus;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;

  @OneToMany(() => UserChannel, (userChannel) => userChannel.user)
  userChannels!: UserChannel[];
}
