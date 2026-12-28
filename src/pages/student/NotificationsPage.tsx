import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CheckCheck,
  Clock,
  Megaphone,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../hooks/useApp';
import type { NotificationCategory } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

const CATEGORY_TABS: Array<{ id: 'all' | NotificationCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'booking', label: 'Confirmations' },
  { id: 'reminder', label: 'Reminders' },
  { id: 'ready', label: 'Ready' },
  { id: 'cancellation', label: 'Cancellations' },
  { id: 'announcement', label: 'Announcements' },
];

const CATEGORY_ICON: Record<NotificationCategory, typeof Bell> = {
  booking: CalendarCheck,
  reminder: Clock,
  ready: Sparkles,
  cancellation: XCircle,
  announcement: Megaphone,
};

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
  } = useApp();
  const [filter, setFilter] = useState<'all' | NotificationCategory>('all');

  const visible = notifications.filter((n) => {
    if (n.recipientRole === 'admin') return false;
    if (filter !== 'all' && n.category !== filter) return false;
    return true;
  });

  const unreadCount = notifications.filter(
    (n) => !n.read && n.recipientRole !== 'admin'
  ).length;

  return (
    <DashboardLayout role="student" pageTitle="Smart Notifications" sectionLabel="Notifications">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE1DA] bg-white px-5 py-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#164E42] text-white'
                    : 'bg-[#F1F2EC] text-[#526861] hover:text-[#253B35]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-1.5 text-xs font-medium text-[#253B35] hover:border-[#164E42] disabled:opacity-50 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              type="button"
              onClick={clearReadNotifications}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-1.5 text-xs font-medium text-[#526861] hover:text-[#963A3A] hover:border-[#D8B4B4] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear read</span>
            </button>
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="All caught up"
            description="No notifications match this category right now. New confirmations and hostel announcements will appear here."
          />
        ) : (
          <div className="divide-y divide-[#E5E9E3] rounded-2xl border border-[#DCE1DA] bg-white overflow-hidden">
            {visible.map((item) => {
              const Icon = CATEGORY_ICON[item.category];
              return (
                <article
                  key={item.id}
                  className={`flex flex-col gap-4 p-5 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                    item.read ? 'bg-white' : 'bg-[#F2F6F3]'
                  }`}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        item.category === 'cancellation'
                          ? 'bg-[#FBECEC] text-[#963A3A]'
                          : item.category === 'ready'
                            ? 'bg-[#FBF0E4] text-[#9C5B1B]'
                            : 'bg-[#E6EFEC] text-[#164E42]'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#253B35]">{item.title}</h3>
                        <span className="text-[11px] text-[#6A7D76]">
                          · {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#526861]">
                        {item.message}
                      </p>
                      {item.bookingId && (
                        <Link
                          to="/student/tracking"
                          className="mt-2 inline-block font-mono text-xs font-medium text-[#164E42] hover:underline"
                        >
                          Track {item.bookingId}
                        </Link>
                      )}
                    </div>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className="self-start shrink-0 rounded-lg border border-[#C8D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#164E42] hover:border-[#164E42] whitespace-nowrap cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
