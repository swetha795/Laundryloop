import type { BookingStatus, TrackingStage } from '../types';

export const TRACKING_STAGES: TrackingStage[] = [
  'Booking Confirmed',
  'Laundry Collected',
  'Washing',
  'Drying',
  'Ready for Collection',
  'Completed',
];

export const HOSTEL_BLOCKS = ['Cedar Block', 'Maple Block', 'Banyan Block', 'Teak Block'];

export const HOSTEL_FLOORS = [
  'Ground Floor',
  'First Floor',
  'Second Floor',
  'Third Floor',
];

const BLOCK_PREFIX_MAP: Record<string, string> = {
  'Cedar Block': 'C',
  'Maple Block': 'M',
  'Banyan Block': 'B',
  'Teak Block': 'T',
};

const FLOOR_DIGIT_MAP: Record<string, number> = {
  'Ground Floor': 0,
  'First Floor': 1,
  'Second Floor': 2,
  'Third Floor': 3,
};

export function getRoomsForBlockAndFloor(block: string, floor: string): string[] {
  const prefix = BLOCK_PREFIX_MAP[block];
  const floorDigit = FLOOR_DIGIT_MAP[floor];
  if (!prefix || floorDigit === undefined) return [];

  return Array.from({ length: 16 }, (_, idx) => {
    const roomSeq = String(idx + 1).padStart(2, '0');
    return `${prefix}-${floorDigit}${roomSeq}`;
  });
}

export function getFloorFromRoom(roomNumber?: string): string {
  if (!roomNumber) return '';
  const match = roomNumber.match(/(\d)\d{2}$/);
  if (!match) return '';
  const digit = Number(match[1]);
  const entry = Object.entries(FLOOR_DIGIT_MAP).find(([, d]) => d === digit);
  return entry ? entry[0] : '';
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWeekdayDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const parts = baseISO.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function generateBookingId(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `LL-${new Date().getFullYear()}-${random}`;
}

export function getStatusColorClass(status: BookingStatus): string {
  switch (status) {
    case 'Completed':
      return 'text-[#164E42]';
    case 'Confirmed':
      return 'text-[#2D6F5D]';
    case 'In Progress':
      return 'text-[#9C5B1B]';
    case 'Pending':
      return 'text-[#6D6A56]';
    case 'Cancelled':
      return 'text-[#9B3B3B]';
  }
}

export function getNextStage(current: TrackingStage): TrackingStage | null {
  const idx = TRACKING_STAGES.indexOf(current);
  if (idx === -1 || idx === TRACKING_STAGES.length - 1) return null;
  return TRACKING_STAGES[idx + 1];
}

export function stageToStatus(stage: TrackingStage): BookingStatus {
  if (stage === 'Booking Confirmed') return 'Confirmed';
  if (stage === 'Completed') return 'Completed';
  return 'In Progress';
}

export function downloadCSV(filename: string, rows: Record<string, string | number>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = String(row[key] ?? '');
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatRelativeTime(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
