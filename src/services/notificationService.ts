import api from './api';
import type { NotificationItem, StudentRecord } from '../types';

/**
 * Proposed Notification API contracts for future backend integration.
 * Endpoints are NOT live in this frontend-only build.
 */
export const notificationService = {
  /** GET /api/notifications */
  getAll: () => api.get<NotificationItem[]>('/notifications'),

  /** PATCH /api/notifications/:id/read (optional extension) */
  markRead: (id: string) => api.patch<NotificationItem>(`/notifications/${id}/read`),
};

/**
 * Proposed Student Directory API contracts for future backend integration.
 * Endpoints are NOT live in this frontend-only build.
 */
export const studentService = {
  /** GET /api/students */
  getAll: (params?: { hostelBlock?: string; search?: string }) =>
    api.get<StudentRecord[]>('/students', { params }),
};
