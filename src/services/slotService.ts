import api from './api';
import type { TimeSlot } from '../types';

export interface CreateSlotPayload {
  label: string;
  startTime: string;
  endTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  capacity: number;
  hostelBlock: string;
  available?: boolean;
}

/**
 * Proposed Slot API contracts for future backend integration.
 * Endpoints are NOT live in this frontend-only build.
 */
export const slotService = {
  /** GET /api/slots */
  getAll: (params?: { date?: string; hostelBlock?: string }) =>
    api.get<TimeSlot[]>('/slots', { params }),

  /** POST /api/slots */
  create: (payload: CreateSlotPayload) => api.post<TimeSlot>('/slots', payload),

  /** PATCH /api/slots/:id (optional extension for edits/availability toggles) */
  update: (id: string, payload: Partial<CreateSlotPayload>) =>
    api.patch<TimeSlot>(`/slots/${id}`, payload),
};
