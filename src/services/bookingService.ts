
import api from './api';
import type { BookingStatus } from '../types';

export interface CreateBookingPayload {
  date: string;
  slotId: string;
  serviceType: string;
  bagCount: number;
  hostelBlock: string;
  floor: string;
  roomNumber: string;
  specialInstructions?: string;
}

export interface BackendBookingResponse {
  _id: string;
  bookingId: string;
  studentId: any;
  slotId: any;
  bookingDate: string;
  laundryType: string;
  numberOfBags: number;
  specialInstructions?: string;
  status: string;
  createdAt: string;
}

export interface BookingListResponse {
  success: boolean;
  data: {
    bookings: BackendBookingResponse[];
    pagination?: any;
  };
}

export interface SingleBookingResponse {
  success: boolean;
  data: {
    booking: BackendBookingResponse;
  };
}

const getLaundryType = (service: string): string => {
  const mapping: Record<string, string> = {
    'Standard Wash & Fold': 'Regular',
    'Express 4-Hour Wash': 'Express',
    'Delicate Cold Cycle': 'Delicates',
    'Heavy Bedding & Linens': 'Bed Linen',
  };

  return mapping[service] || 'Regular';
};

export const bookingService = {
  getAll: (params?: {
    status?: BookingStatus;
    date?: string;
    studentId?: string;
  }) =>
    api.get<BookingListResponse>('/bookings', { params }),

  create: (payload: CreateBookingPayload) =>
    api.post<SingleBookingResponse>('/bookings', {
      slotId: payload.slotId,
      laundryType: getLaundryType(payload.serviceType),
      numberOfBags: payload.bagCount,
      specialInstructions: payload.specialInstructions || '',
    }),

  getById: (id: string) =>
    api.get<SingleBookingResponse>(`/bookings/${id}`),

   updateStatus: (id: string, payload: { status: BookingStatus }) =>
    api.patch<SingleBookingResponse>(`/bookings/${id}/status`, payload),

  cancel: (id: string) =>
    api.patch<SingleBookingResponse>(`/bookings/${id}/cancel`),
    
};


