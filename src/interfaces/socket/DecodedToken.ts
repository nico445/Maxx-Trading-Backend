export interface IDecodedToken {
  userId: string;
  role: "Superadmin" | "Admin" | "Publisher";
  channels: string[];
}
