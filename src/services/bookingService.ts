import api from './api';
import type { Booking, BookingStatus, LaundryServiceType, TrackingStage } from '../types';

export interface CreateBookingPayload {
  date: string;
  slotId: string;
  serviceType: LaundryServiceType;
  bagCount: number;
  hostelBlock: string;
  floor: string;
  roomNumber: string;
  specialInstructions?: string;
}

export interface UpdateBookingStatusPayload {
  status: BookingStatus;
  trackingStage?: TrackingStage;
}

/**
 * Proposed Booking API contracts for future backend integration.
 * Endpoints are NOT live in this frontend-only build.
 */
export const bookingService = {
  /** GET /api/bookings */
  getAll: (params?: { status?: BookingStatus; date?: string; studentId?: string }) =>
    api.get<Booking[]>('/bookings', { params }),

  /** POST /api/bookings */
  create: (payload: CreateBookingPayload) =>
    api.post<Booking>('/bookings', payload),

  /** GET /api/bookings/:id */
  getById: (id: string) => api.get<Booking>(`/bookings/${id}`),

  /** PATCH /api/bookings/:id/status */
  updateStatus: (id: string, payload: UpdateBookingStatusPayload) =>
    api.patch<Booking>(`/bookings/${id}/status`, payload),
};
