import { apiClient } from '../api/apiClient';
import { Notification } from '../types';

export interface NotificationsResponse {
  success: boolean;
  message?: string;
  data: Notification[];
}

export const notificationService = {
  /**
   * Fetch system notifications (GET /notifications)
   */
  async getNotifications(): Promise<NotificationsResponse> {
    const response = await apiClient.get<NotificationsResponse>('/notifications');
    return response.data;
  },

  /**
   * Mark notification as read (optional, gracefully handled if not on backend)
   */
  async markRead(id: number | string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>(`/notifications/${id}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read (optional)
   */
  async markAllRead(): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.put<{ success: boolean; message: string }>('/notifications/read-all');
    return response.data;
  },
};
