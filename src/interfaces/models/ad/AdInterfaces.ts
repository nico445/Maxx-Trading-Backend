import { AdStatus } from "../../../models/ad/Ad.js";

interface IAd {
  id?: number;
  title: string;
  description?: string;
  image?: { url: string; publicId: string } | null;
  redirectUrl?: string;
  startDateTime: Date; // Combinación de startDate y startTime
  endDateTime: Date; // Combinación de endDate y endTime
  status?: AdStatus;
  views?: number;
  clicks?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface userSubscriber {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface IAdMetrics {
  user: userSubscriber;
  ad: IAd;
}

export { IAd };
