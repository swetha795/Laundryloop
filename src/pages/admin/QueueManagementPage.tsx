import { useState, type FormEvent } from 'react';
import { Megaphone, Play, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../hooks/useApp';
import { TRACKING_STAGES, getNextStage } from '../../utils/formatters';

export function QueueManagementPage() {
  const { bookings, advanceBookingStage, pushAnnouncement } = useApp();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const activeQueue = bookings.filter(
    (b) => b.status === 'In Progress' || b.status === 'Confirmed' || b.status === 'Pending'
  );

  const handleAnnounce = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    pushAnnouncement(title, message);
    setTitle('');
    setMessage('');
  };

  return (
    <DashboardLayout role="admin" pageTitle="Queue Management" sectionLabel="Queue Control">
      <div className="space-y-6">
        {/* Stage summary bar */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TRACKING_STAGES.map((stage) => {
            const count = bookings.filter(
              (b) => b.status !== 'Cancelled' && b.trackingStage === stage
            ).length;
            return (
              <div
                key={stage}
                className="rounded-2xl border border-[#DCE1DA] bg-white p-4"
              >
                <p className="font-mono text-2xl font-bold text-[#164E42] tabular-nums">
                  {count}
                </p>
                <p className="mt-1 text-xs leading-snug text-[#526861]">{stage}</p>
              </div>
            );
          })}
        </section>

        <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
          {/* Active queue controls */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white xl:col-span-8 overflow-hidden">
            <div className="border-b border-[#E5E9E3] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#253B35]">
                Waiting &amp; Processing Loads ({activeQueue.length})
              </h2>
              <p className="text-xs text-[#526861]">
                Advance stages in demo mode — student trackers and notifications update immediately
              </p>
            </div>
            <div className="divide-y divide-[#EEF1EC]">
              {activeQueue.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#526861]">
                  All loads are completed.
                </div>
              ) : (
                activeQueue.map((item, idx) => {
                  const next = getNextStage(item.trackingStage);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="mt-0.5 font-mono text-xs font-semibold text-[#4E806E] tabular-nums">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#253B35]">
                            {item.studentName}{' '}
                            <span className="font-mono text-xs font-normal text-[#526861]">
                              ({item.id})
                            </span>
                          </p>
                          <p className="text-xs text-[#526861]">
                            {item.hostelBlock} · {item.roomNumber} · {item.bagCount} bag(s) ·{' '}
                            <span className="font-medium text-[#164E42]">
                              {item.trackingStage}
                            </span>
                          </p>
                        </div>
                      </div>

                      {next ? (
                        <button
                          type="button"
                          onClick={() => advanceBookingStage(item.id)}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#164E42] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Move to {next}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#164E42]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Done</span>
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Post Announcement */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 xl:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF0E4] text-[#9C5B1B]">
                <Megaphone className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#253B35]">
                  Post Announcement
                </h2>
                <p className="text-xs text-[#526861]">Alert all hostel residents</p>
              </div>
            </div>

            <form onSubmit={handleAnnounce} className="mt-5 space-y-4">
              <div>
                <label htmlFor="ann-title" className="block text-xs font-medium text-[#253B35]">
                  Headline
                </label>
                <input
                  id="ann-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="E.g., Dryer B-2 back online"
                  className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-3.5 py-2 text-sm focus:border-[#164E42] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ann-msg" className="block text-xs font-medium text-[#253B35]">
                  Details
                </label>
                <textarea
                  id="ann-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share schedule changes or pickup reminders..."
                  className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-3.5 py-2 text-sm focus:border-[#164E42] focus:outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
              >
                Broadcast to Students
              </button>
            </form>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
