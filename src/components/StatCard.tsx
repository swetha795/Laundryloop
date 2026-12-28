import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: LucideIcon;
  tone?: 'forest' | 'sage' | 'peach' | 'ivory';
}

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = 'ivory',
}: StatCardProps) {
  const iconWrap = {
    forest: 'bg-[#E6EFEC] text-[#164E42]',
    sage: 'bg-[#EDF3F0] text-[#3B6B5A]',
    peach: 'bg-[#FBF0E4] text-[#9C5B1B]',
    ivory: 'bg-[#F0EFE3] text-[#253B35]',
  }[tone];

  return (
    <div className="rounded-2xl bg-white border border-[#DCE1DA] p-5 transition-colors hover:border-[#BFCAC0]">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[13px] font-medium text-[#526861]">{label}</p>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}
        >
          <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
        </div>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#253B35] tabular-nums">
        {value}
      </p>
      {helper && (
        <p className="mt-1.5 text-xs text-[#526861] leading-snug">{helper}</p>
      )}
    </div>
  );
}
