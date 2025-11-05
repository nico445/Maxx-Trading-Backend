import { UserRole, UserStatus } from "../../../models/user/User.js";

export interface IUser {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  tokenVersion?: number;
  status?: UserStatus;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ISchemaUser = Omit<IUser, "id">;
