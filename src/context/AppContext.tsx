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
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import { slotService } from '../services/slotService';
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
  date: string;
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
  loginAsStudent: (email: string, password: string) => Promise<UserProfile>;
  loginAsAdmin: (email: string, password: string) => Promise<UserProfile>;
  registerStudent: (input: RegisterInput) => UserProfile;
  logout: () => void;
  createBooking: (input: CreateBookingInput) => Promise<Booking | null>;
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus, stage?: TrackingStage) => void;
  advanceBookingStage: (bookingId: string) => void;
  addSlot: (input: CreateSlotInput) => void;
  generateMonthlySlots: (year: number, month: number) => Promise<void>;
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
  async (email: string, password: string): Promise<UserProfile> => {
    const { token, user } = await authService.loginStudent({
      email: email.trim(),
      password,
    });

    window.localStorage.setItem('laundryloop_token', token);
    setCurrentUser(user);

    pushToast(
      `Welcome back, ${user.fullName.split(' ')[0]}`,
      'Student login successful.'
    );

    return user;
  },
  [pushToast]
);
const loginAsAdmin = useCallback(
  async (email: string, password: string): Promise<UserProfile> => {
    const { token, user } = await authService.loginAdmin({
      email: email.trim(),
      password,
    });

    window.localStorage.setItem('laundryloop_token', token);
    setCurrentUser(user);

    pushToast(
      'Warden console ready',
      'Admin login successful.',
      'info'
    );

    return user;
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
  window.localStorage.removeItem('laundryloop_token');
  setCurrentUser(null);
  pushToast('Signed out', 'Returned to the public site.', 'info');
}, [pushToast]);

  const createBooking = useCallback(
  async (input: CreateBookingInput): Promise<Booking | null> => {
    const targetSlot = slots.find((s) => s.id === input.slotId);

    if (
      !targetSlot ||
      !targetSlot.available ||
      targetSlot.bookedCount >= targetSlot.capacity
    ) {
      pushToast(
        'Slot unavailable',
        'Please select another open time slot.',
        'warning'
      );
      return null;
    }

    if (!currentUser || currentUser.role !== 'student') {
      pushToast('Login required', 'Please login as a student.', 'warning');
      return null;
    }

    try {
      const response = await bookingService.create({
        date: input.date,
        slotId: input.slotId,
        serviceType: input.serviceType,
        bagCount: input.bagCount,
        hostelBlock: input.hostelBlock,
        floor: input.floor,
        roomNumber: input.roomNumber,
        specialInstructions: input.specialInstructions,
      });

      const saved = response.data.data.booking;

      const serviceMeta = SERVICE_OPTIONS.find(
        (s) => s.id === input.serviceType
      );

      const waterSaved =
        (serviceMeta?.waterSavedPerBagLiters ?? 16) * input.bagCount;

      const booking: Booking = {
        id: saved._id,
        studentId: currentUser.id,
        studentName: currentUser.fullName,
        registerNumber: currentUser.registerNumber || '',
        hostelBlock: input.hostelBlock || currentUser.hostelBlock || '',
        floor: input.floor,
        roomNumber: input.roomNumber || currentUser.roomNumber || '',
        date: saved.bookingDate.split('T')[0],
        slotId: input.slotId,
        slotLabel: targetSlot.label,
        serviceType: input.serviceType,
        bagCount: saved.numberOfBags,
        estimatedWeightKg: Number(
          (saved.numberOfBags * 2.8).toFixed(1)
        ),
        status: saved.status as BookingStatus,
        trackingStage: 'Booking Confirmed',
        stageHistory: TRACKING_STAGES.map((stage, index) => ({
          stage,
          timestamp: index === 0 ? new Date().toISOString() : null,
          note:
            index === 0
              ? 'Booking successfully saved to the database.'
              : 'Pending previous stage',
        })),
        machineAssigned: 'Pending assignment',
        specialInstructions: saved.specialInstructions || undefined,
        createdAt: saved.createdAt,
        ecoWaterSavedLiters: waterSaved,
      };

      setBookings((prev) => [booking, ...prev]);

      setSlots((prev) =>
        prev.map((slot) =>
          slot.id === targetSlot.id
            ? {
                ...slot,
                bookedCount: Math.min(
                  slot.capacity,
                  slot.bookedCount + 1
                ),
              }
            : slot
        )
      );

      appendNotification(
        'student',
        'booking',
        `Booking ${booking.id} confirmed`,
        `${booking.serviceType} scheduled for ${booking.date}.`,
        booking.id
      );

      pushToast(
        'Booking confirmed',
        `${booking.id} reserved for ${booking.slotLabel}.`
      );

      return booking;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        'Unable to create booking. Please try again.';

      pushToast('Booking failed', message, 'warning');
      return null;
    }
  },
  [slots, currentUser, appendNotification, pushToast]
);

    const cancelBooking = useCallback(
    async (bookingId: string) => {
      const target = bookings.find((b) => b.id === bookingId);

      if (!target || target.status === 'Cancelled' || target.status === 'Completed') return;

      try {
        await bookingService.cancel(bookingId);

        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'Cancelled' } : b
          )
        );

        setSlots((prev) =>
          prev.map((s) =>
            s.id === target.slotId
              ? { ...s, bookedCount: Math.max(0, s.bookedCount - 1) }
              : s
          )
        );

        appendNotification(
          'student',
          'cancellation',
          `Booking ${bookingId} cancelled`,
          `Your reservation for ${target.slotLabel} was cancelled and the slot reopened.`,
          bookingId
        );

        pushToast('Booking cancelled', `${bookingId} has been cancelled successfully.`, 'warning');
      } catch (error: any) {
        pushToast(
          'Cancellation failed',
          error?.response?.data?.message || 'Unable to cancel booking. Please try again.',
          'warning'
        );
      }
    },
    [bookings, appendNotification, pushToast]
  );
  const updateBookingStatus = useCallback(
    async (bookingId: string, status: BookingStatus, stage?: TrackingStage) => {
      try {
        await bookingService.updateStatus(bookingId, { status });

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
                : status === 'In Progress'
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
                    note: idx === nextIdx
                      ? `Updated to ${nextStage}`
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

        pushToast('Status updated', `Booking ${bookingId} saved to MongoDB.`);
      } catch (error: any) {
        pushToast(
          'Status update failed',
          error?.response?.data?.message || 'Unable to update booking status.',
          'warning'
        );
      }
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
  async (input: CreateSlotInput) => {
    try {
      const savedSlot = await slotService.create({
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        capacity: input.capacity,
        isAvailable: input.available,
      });

      setSlots((prev) => [...prev, savedSlot]);

      pushToast(
        'Time slot added',
        `${savedSlot.label} saved successfully to MongoDB.`
      );
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        'Unable to save slot. Please try again.';

      pushToast('Slot creation failed', message, 'warning');
    }
  },
  [pushToast]
);
const generateMonthlySlots = useCallback(
  async (year: number, month: number) => {
    try {
      const result = await slotService.generateMonthly(year, month);

      const response = await slotService.getAll({
        availableOnly: false,
      });

      setSlots(response.data);

      pushToast(
        'Monthly slots generated',
        `${result.created} new slots created. ${result.existing} existing slots preserved.`
      );
    } catch (error: any) {
      pushToast(
        'Monthly generation failed',
        error?.response?.data?.message || 'Unable to generate monthly slots.',
        'warning'
      );
    }
  },
  [pushToast]
);

    const updateSlot = useCallback(
    async (slotId: string, patch: Partial<TimeSlot>) => {
      try {
        const savedSlot = await slotService.update(slotId, {
          ...(patch.date !== undefined ? { date: patch.date } : {}),
          ...(patch.startTime !== undefined ? { startTime: patch.startTime } : {}),
          ...(patch.endTime !== undefined ? { endTime: patch.endTime } : {}),
          ...(patch.capacity !== undefined ? { capacity: patch.capacity } : {}),
          ...(patch.available !== undefined ? { isAvailable: patch.available } : {}),
        });

        setSlots((prev) =>
          prev.map((s) => (s.id === slotId ? savedSlot : s))
        );

        pushToast('Slot updated', 'Changes saved successfully to MongoDB.');
      } catch (error: any) {
        pushToast(
          'Slot update failed',
          error?.response?.data?.message || 'Unable to update slot.',
          'warning'
        );
      }
    },
    [pushToast]
  );

  const deleteSlot = useCallback(
    async (slotId: string) => {
      try {
        await slotService.remove(slotId);

        setSlots((prev) => prev.filter((s) => s.id !== slotId));

        pushToast('Slot removed', 'Slot deleted successfully from MongoDB.', 'info');
      } catch (error: any) {
        pushToast(
          'Slot deletion failed',
          error?.response?.data?.message || 'Unable to delete slot.',
          'warning'
        );
      }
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
    useEffect(() => {
    if (!currentUser) return;

    let cancelled = false;

    const loadSlots = async () => {
      try {
        const response = await slotService.getAll({
          availableOnly: false,
        });

        if (!cancelled) {
          setSlots(response.data);
        }
      } catch (error) {
        console.error('Failed to load slots:', error);
      }
    };

    void loadSlots();

    return () => {
      cancelled = true;
    };
  }, [currentUser?.id]);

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
        generateMonthlySlots,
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
