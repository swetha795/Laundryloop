import {
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  CalendarCheck,
} from 'lucide-react';
import type { BookingStatus } from '../types';

interface StatusTextProps {
  status: BookingStatus;
  compact?: boolean;
}

export function StatusText({ status, compact = false }: StatusTextProps) {
  const config = {
    Confirmed: {
      icon: CalendarCheck,
      className: 'text-[#216351]',
    },
    Pending: {
      icon: Clock,
      className: 'text-[#746747]',
    },
    'In Progress': {
      icon: Loader2,
      className: 'text-[#9C5B1B]',
    },
    Completed: {
      icon: CheckCircle2,
      className: 'text-[#164E42]',
    },
    Cancelled: {
      icon: XCircle,
      className: 'text-[#963A3A]',
    },
  }[status];

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
        compact ? 'text-xs' : 'text-[13px]'
      } ${config.className}`}
    >
      <Icon className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} strokeWidth={2} />
      <span>{status}</span>
    </span>
  );
}
