export interface IUserFcmToken {
  id?: number;
  email: string;
  source: string;
  fcmToken: string;
  channels?: number[];
}
