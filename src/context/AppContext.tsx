import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  DEMO_ADMIN,
  DEMO_STUDENT,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SLOTS,
  INITIAL_STUDENTS,
  SERVICE_OPTIONS,
} from '../data/mockData';
import type {
  Booking,
  BookingStatus,
  LaundryServiceType,
  NotificationCategory,
  NotificationItem,
  StudentRecord,
  TimeSlot,
  ToastMessage,
  TrackingStage,
  UserProfile,
} from '../types';
import {
  TRACKING_STAGES,
  generateBookingId,
  getNextStage,
  stageToStatus,
} from '../utils/formatters';

interface RegisterInput {
  fullName: string;
  registerNumber: string;
  email: string;
  hostelBlock: string;
  roomNumber: string;
}

interface CreateBookingInput {
  date: string;
  slotId: string;
  serviceType: LaundryServiceType;
  bagCount: number;
  hostelBlock: string;
  floor: string;
  roomNumber: string;
  specialInstructions?: string;
}

interface CreateSlotInput {
  label: string;
  startTime: string;
  endTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  capacity: number;
  hostelBlock: string;
  available: boolean;
}

export interface AppContextValue {
  currentUser: UserProfile | null;
  bookings: Booking[];
  slots: TimeSlot[];
  students: StudentRecord[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  loginAsStudent: (email: string) => UserProfile;
  loginAsAdmin: (email: string) => UserProfile;
  registerStudent: (input: RegisterInput) => UserProfile;
  logout: () => void;
  createBooking: (input: CreateBookingInput) => Booking | null;
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus, stage?: TrackingStage) => void;
  advanceBookingStage: (bookingId: string) => void;
  addSlot: (input: CreateSlotInput) => void;
  updateSlot: (slotId: string, patch: Partial<TimeSlot>) => void;
  deleteSlot: (slotId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearReadNotifications: () => void;
  pushAnnouncement: (title: string, message: string) => void;
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'laundryloop_demo_state_v1';

interface PersistedState {
  currentUser: UserProfile | null;
  bookings: Booking[];
  slots: TimeSlot[];
  students: StudentRecord[];
  notifications: NotificationItem[];
}

function loadPersisted(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!Array.isArray(parsed.bookings) || !Array.isArray(parsed.slots)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const initial = loadPersisted();

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(
    initial?.currentUser ?? null
  );
  const [bookings, setBookings] = useState<Booking[]>(
    initial?.bookings ?? INITIAL_BOOKINGS
  );
  const [slots, setSlots] = useState<TimeSlot[]>(initial?.slots ?? INITIAL_SLOTS);
  const [students, setStudents] = useState<StudentRecord[]>(
    initial?.students ?? INITIAL_STUDENTS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initial?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        currentUser,
        bookings,
        slots,
        students,
        notifications,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in demo storage
    }
  }, [currentUser, bookings, slots, students, notifications]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const appendNotification = useCallback(
    (
      recipientRole: NotificationItem['recipientRole'],
      category: NotificationCategory,
      title: string,
      message: string,
      bookingId?: string
    ) => {
      const item: NotificationItem = {
        id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        recipientRole,
        category,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
        bookingId,
      };
      setNotifications((prev) => [item, ...prev]);
    },
    []
  );

  const loginAsStudent = useCallback(
    (email: string): UserProfile => {
      const match = students.find(
        (s) => s.email.toLowerCase() === email.trim().toLowerCase()
      );
      const profile: UserProfile = match
        ? {
            id: match.id,
            fullName: match.fullName,
            registerNumber: match.registerNumber,
            email: match.email,
            role: 'student',
            hostelBlock: match.hostelBlock,
            roomNumber: match.roomNumber,
            joinedDate: match.joinedDate,
          }
        : {
            ...DEMO_STUDENT,
            email: email.trim() || DEMO_STUDENT.email,
          };
      setCurrentUser(profile);
      pushToast(`Welcome back, ${profile.fullName.split(' ')[0]}`, 'Signed in to student workspace (demo mode).');
      return profile;
    },
    [students, pushToast]
  );

  const loginAsAdmin = useCallback(
    (email: string): UserProfile => {
      const profile: UserProfile = {
        ...DEMO_ADMIN,
        email: email.trim() || DEMO_ADMIN.email,
      };
      setCurrentUser(profile);
      pushToast('Warden console ready', 'Signed in with admin demo session.', 'info');
      return profile;
    },
    [pushToast]
  );

  const registerStudent = useCallback(
    (input: RegisterInput): UserProfile => {
      const id = `STU-${String(students.length + 1).padStart(3, '0')}`;
      const today = new Date().toISOString().slice(0, 10);
      const newRecord: StudentRecord = {
        id,
        fullName: input.fullName.trim(),
        registerNumber: input.registerNumber.trim().toUpperCase(),
        email: input.email.trim().toLowerCase(),
        hostelBlock: input.hostelBlock,
        roomNumber: input.roomNumber.trim().toUpperCase(),
        joinedDate: today,
        status: 'Active',
        ecoPreference: 'Balanced',
      };
      setStudents((prev) => [newRecord, ...prev]);

      const profile: UserProfile = {
        id: newRecord.id,
        fullName: newRecord.fullName,
        registerNumber: newRecord.registerNumber,
        email: newRecord.email,
        role: 'student',
        hostelBlock: newRecord.hostelBlock,
        roomNumber: newRecord.roomNumber,
        joinedDate: today,
      };
      setCurrentUser(profile);
      appendNotification(
        'student',
        'announcement',
        'Welcome to LaundryLoop',
        `Your demo profile for ${profile.hostelBlock}, Room ${profile.roomNumber} is ready. Reserve your first slot anytime.`
      );
      pushToast('Account created', `Welcome to LaundryLoop, ${profile.fullName.split(' ')[0]}.`);
      return profile;
    },
    [students.length, appendNotification, pushToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    pushToast('Signed out', 'Returned to the public site.', 'info');
  }, [pushToast]);

  const createBooking = useCallback(
    (input: CreateBookingInput): Booking | null => {
      const targetSlot = slots.find((s) => s.id === input.slotId);
      if (!targetSlot || !targetSlot.available || targetSlot.bookedCount >= targetSlot.capacity) {
        pushToast('Slot unavailable', 'Please select another open time slot.', 'warning');
        return null;
      }

      const activeUser = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;
      const serviceMeta = SERVICE_OPTIONS.find((s) => s.id === input.serviceType);
      const waterSaved = (serviceMeta?.waterSavedPerBagLiters ?? 16) * input.bagCount;
      const timeNow = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const booking: Booking = {
        id: generateBookingId(),
        studentId: activeUser.id,
        studentName: activeUser.fullName,
        registerNumber: activeUser.registerNumber || '22BCS1042',
        hostelBlock: input.hostelBlock || activeUser.hostelBlock || 'Cedar Block',
        floor: input.floor,
        roomNumber: input.roomNumber || activeUser.roomNumber || 'C-314',
        date: input.date,
        slotId: targetSlot.id,
        slotLabel: targetSlot.label,
        serviceType: input.serviceType,
        bagCount: input.bagCount,
        estimatedWeightKg: Number((input.bagCount * 2.8).toFixed(1)),
        status: 'Confirmed',
        trackingStage: 'Booking Confirmed',
        machineAssigned: 'Pending assignment',
        specialInstructions: input.specialInstructions?.trim() || undefined,
        createdAt: new Date().toISOString(),
        ecoWaterSavedLiters: waterSaved,
        stageHistory: TRACKING_STAGES.map((stage, index) => ({
          stage,
          timestamp: index === 0 ? timeNow : null,
          note:
            index === 0
              ? `Reserved ${input.bagCount} bag(s) for ${targetSlot.label} (${input.hostelBlock}, ${input.floor}, Room ${input.roomNumber})`
              : 'Pending previous stage',
        })),
      };

      setBookings((prev) => [booking, ...prev]);
      setSlots((prev) =>
        prev.map((s) =>
          s.id === targetSlot.id
            ? { ...s, bookedCount: Math.min(s.capacity, s.bookedCount + 1) }
            : s
        )
      );

      appendNotification(
        'student',
        'booking',
        `Booking ${booking.id} confirmed`,
        `${booking.serviceType} scheduled for ${booking.date} (${booking.slotLabel}).`,
        booking.id
      );
      appendNotification(
        'admin',
        'booking',
        `New reservation ${booking.id}`,
        `${booking.studentName} (${booking.hostelBlock}, ${booking.floor}, Room ${booking.roomNumber}) booked ${booking.bagCount} bag(s).`,
        booking.id
      );
      pushToast('Booking confirmed', `${booking.id} reserved for ${booking.slotLabel}.`);
      return booking;
    },
    [slots, currentUser, appendNotification, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target || target.status === 'Cancelled' || target.status === 'Completed') return;

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
      );
      setSlots((prev) =>
        prev.map((s) =>
          s.id === target.slotId ? { ...s, bookedCount: Math.max(0, s.bookedCount - 1) } : s
        )
      );
      appendNotification(
        'student',
        'cancellation',
        `Booking ${bookingId} cancelled`,
        `Your reservation for ${target.slotLabel} was cancelled and the slot reopened.`,
        bookingId
      );
      pushToast('Booking cancelled', `${bookingId} has been removed from your active queue.`, 'warning');
    },
    [bookings, appendNotification, pushToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus, stage?: TrackingStage) => {
      const timeNow = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== bookingId) return b;
          const nextStage: TrackingStage =
            stage ??
            (status === 'Completed'
              ? 'Completed'
              : status === 'In Progress' && b.trackingStage === 'Booking Confirmed'
                ? 'Washing'
                : status === 'Confirmed'
                  ? 'Booking Confirmed'
                  : b.trackingStage);

          const nextIdx = TRACKING_STAGES.indexOf(nextStage);
          const updatedHistory = b.stageHistory.map((item, idx) =>
            idx <= nextIdx
              ? {
                  ...item,
                  timestamp: item.timestamp || timeNow,
                  note:
                    idx === nextIdx
                      ? `Updated to ${nextStage} (demo state)`
                      : item.note,
                }
              : item
          );

          return {
            ...b,
            status,
            trackingStage: status === 'Cancelled' ? b.trackingStage : nextStage,
            stageHistory: updatedHistory,
          };
        })
      );

      if (status === 'Completed') {
        appendNotification(
          'student',
          'ready',
          `Booking ${bookingId} completed`,
          'Your laundry load is marked completed. Thank you for using LaundryLoop.',
          bookingId
        );
      } else if (status === 'Cancelled') {
        appendNotification(
          'student',
          'cancellation',
          `Booking ${bookingId} cancelled`,
          'An administrator marked this booking as cancelled.',
          bookingId
        );
      }
      pushToast(`Status updated to ${status}`, `Booking ${bookingId} synced across views.`);
    },
    [appendNotification, pushToast]
  );

  const advanceBookingStage = useCallback(
    (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId);
      if (!target || target.status === 'Cancelled') return;
      const next = getNextStage(target.trackingStage);
      if (!next) {
        pushToast('Journey complete', `${bookingId} is already at the final stage.`, 'info');
        return;
      }
      const nextStatus = stageToStatus(next);
      updateBookingStatus(bookingId, nextStatus, next);
      if (next === 'Ready for Collection') {
        appendNotification(
          'student',
          'ready',
          `Laundry ready for pickup (${bookingId})`,
          `${target.serviceType} is folded and ready at the ${target.hostelBlock} collection shelf.`,
          bookingId
        );
      }
    },
    [bookings, updateBookingStatus, appendNotification, pushToast]
  );

  const addSlot = useCallback(
    (input: CreateSlotInput) => {
      const newSlot: TimeSlot = {
        id: `SLOT-${String(Date.now()).slice(-4)}`,
        label: input.label.trim(),
        startTime: input.startTime,
        endTime: input.endTime,
        period: input.period,
        capacity: input.capacity,
        bookedCount: 0,
        available: input.available,
        hostelBlock: input.hostelBlock,
      };
      setSlots((prev) => [...prev, newSlot]);
      pushToast('Time slot added', `${newSlot.label} is now visible in the booking grid.`);
    },
    [pushToast]
  );

  const updateSlot = useCallback(
    (slotId: string, patch: Partial<TimeSlot>) => {
      setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, ...patch } : s)));
      pushToast('Slot updated', 'Changes reflected immediately in the demo schedule.');
    },
    [pushToast]
  );

  const deleteSlot = useCallback(
    (slotId: string) => {
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
      pushToast('Slot removed', 'Time slot deleted from demo schedule.', 'info');
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('All caught up', 'All notifications marked as read.', 'info');
  }, [pushToast]);

  const clearReadNotifications = useCallback(() => {
    setNotifications((prev) => prev.filter((n) => !n.read));
    pushToast('Inbox cleaned', 'Cleared read notifications.', 'info');
  }, [pushToast]);

  const pushAnnouncement = useCallback(
    (title: string, message: string) => {
      appendNotification('all', 'announcement', title.trim(), message.trim());
      pushToast('Announcement posted', 'Visible in student notification centers.');
    },
    [appendNotification, pushToast]
  );

  const resetDemoData = useCallback(() => {
    setBookings(INITIAL_BOOKINGS);
    setSlots(INITIAL_SLOTS);
    setStudents(INITIAL_STUDENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    window.localStorage.removeItem(STORAGE_KEY);
    pushToast('Demo data restored', 'Sample records reset to initial state.', 'info');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        bookings,
        slots,
        students,
        notifications,
        toasts,
        loginAsStudent,
        loginAsAdmin,
        registerStudent,
        logout,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        advanceBookingStage,
        addSlot,
        updateSlot,
        deleteSlot,
        markNotificationRead,
        markAllNotificationsRead,
        clearReadNotifications,
        pushAnnouncement,
        pushToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
