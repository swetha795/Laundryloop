export type UserRole = 'student' | 'admin';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type TrackingStage =
  | 'Booking Confirmed'
  | 'Laundry Collected'
  | 'Washing'
  | 'Drying'
  | 'Ready for Collection'
  | 'Completed';

export type LaundryServiceType =
  | 'Standard Wash & Fold'
  | 'Express 4-Hour Wash'
  | 'Delicate Cold Cycle'
  | 'Heavy Bedding & Linens';

export type NotificationCategory =
  | 'booking'
  | 'reminder'
  | 'ready'
  | 'cancellation'
  | 'announcement';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  registerNumber?: string;
  hostelBlock?: string;
  floor?: string;
  roomNumber?: string;
  phone?: string;
  joinedDate: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  registerNumber: string;
  email: string;
  hostelBlock: string;
  floor?: string;
  roomNumber: string;
  joinedDate: string;
  status: 'Active' | 'On Leave';
  ecoPreference: 'Cold Wash' | 'Balanced' | 'Standard';
}

export interface TimeSlot {
  id: string;
  date: string;
  label: string;
  startTime: string;
  endTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  capacity: number;
  bookedCount: number;
  available: boolean;
  hostelBlock: string;
}



export interface BookingStageEvent {
  stage: TrackingStage;
  timestamp: string | null;
  note: string;
}

export interface Booking {
  id: string;
  studentId: string;
  studentName: string;
  registerNumber: string;
  hostelBlock: string;
  floor?: string;
  roomNumber: string;
  date: string; // YYYY-MM-DD
  slotId: string;
  slotLabel: string;
  serviceType: LaundryServiceType;
  bagCount: number;
  estimatedWeightKg: number;
  status: BookingStatus;
  trackingStage: TrackingStage;
  stageHistory: BookingStageEvent[];
  machineAssigned?: string;
  specialInstructions?: string;
  createdAt: string;
  ecoWaterSavedLiters: number;
}

export interface NotificationItem {
  id: string;
  recipientRole: 'student' | 'admin' | 'all';
  recipientId?: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  bookingId?: string;
}

export interface ServiceOption {
  id: LaundryServiceType;
  shortTitle: string;
  durationLabel: string;
  description: string;
  waterSavedPerBagLiters: number;
  ecoTag: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}
