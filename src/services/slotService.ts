import api from './api';
import type { TimeSlot } from '../types';

export interface BackendSlot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  isAvailable: boolean;
}

export interface CreateSlotPayload {
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  isAvailable: boolean;
}

interface SlotListResponse {
  success: boolean;
  data: {
    slots: BackendSlot[];
    pagination?: unknown;
  };
}

interface SingleSlotResponse {
  success: boolean;
  data: {
    slot: BackendSlot;
  };
}

const getPeriod = (
  startTime: string
): 'Morning' | 'Afternoon' | 'Evening' => {
  const hour = Number(startTime.split(':')[0]);

  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
};

const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = Number(hours);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minutes} ${suffix}`;
};

const mapSlot = (slot: BackendSlot): TimeSlot => ({
  id: slot._id,
  date: slot.date,
  label: `${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`,
  startTime: slot.startTime,
  endTime: slot.endTime,
  period: getPeriod(slot.startTime),
  capacity: slot.capacity,
  bookedCount: slot.bookedCount,
  available: slot.isAvailable && slot.bookedCount < slot.capacity,
  hostelBlock: 'All Blocks',
});

export const slotService = {
  getAll: async (params?: {
    date?: string;
    availableOnly?: boolean;
  }) => {
    const response = await api.get<SlotListResponse>('/slots', {
  params: { limit: 100, ...params },
});

    return {
      ...response,
      data: response.data.data.slots.map(mapSlot),
    };
  },
    generateMonthly: async (year: number, month: number) => {
    const response = await api.post('/slots/generate-month', {
      year,
      month,
    });

    return response.data.data as {
      created: number;
      existing: number;
      total: number;
    };
  },

  create: async (payload: CreateSlotPayload) => {
    const response = await api.post<SingleSlotResponse>('/slots', payload);
    return mapSlot(response.data.data.slot);
  },
    update: async (id: string, patch: Partial<CreateSlotPayload>) => {
    const response = await api.patch<SingleSlotResponse>(`/slots/${id}`, {
      ...patch,
      ...(patch.isAvailable !== undefined
        ? { isAvailable: patch.isAvailable }
        : {}),
    });
    return mapSlot(response.data.data.slot);
  },

  remove: (id: string) => api.delete(`/slots/${id}`),
};