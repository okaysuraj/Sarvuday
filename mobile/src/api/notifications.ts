import { api } from './client';

export const notificationsApi = {
  getNotifications: async () => api.get('/notifications'),

  markAsRead: async (notificationId: string) =>
    api.patch('/notifications/{notification_id}/read', {
      path: { notification_id: notificationId },
    }),
};
