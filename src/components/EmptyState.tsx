import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C8D0C5] bg-white/70 px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8E8D8] text-[#164E42]">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#253B35]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#526861]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
