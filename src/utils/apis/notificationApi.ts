import { axiosInstance } from "@/lib/axios";

export interface AppNotification {
  _id: string;
  type: string;
  title: string;
  message: string;
  /** Admin-portal path, e.g. "full-stack-solutions?open=<contactId>". */
  link?: string;
  actorName?: string;
  read: boolean;
  createdAt: string;
}

export const fetchNotifications = async (): Promise<{ notifications: AppNotification[]; unreadCount: number }> => {
  const res = await axiosInstance.get("/admin/notifications");
  return res.data.data;
};

export const markNotificationRead = async (id: string): Promise<void> => {
  await axiosInstance.patch(`/admin/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await axiosInstance.patch("/admin/notifications/read-all");
};
