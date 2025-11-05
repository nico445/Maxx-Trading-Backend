export type NotificationType = "NEW_AD" | "NEW_MESSAGE" | "SYSTEM";

export interface NotificationPayload {
  type: NotificationType;
  tokens: string[];
  data: any;
}
