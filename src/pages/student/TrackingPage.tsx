import { useState } from 'react';
import {
  CheckCircle2,
  PackageCheck,
  Play,
  Sparkles,
  Sun,
  WashingMachine,
  ClipboardCheck,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';
import {
  TRACKING_STAGES,
  formatWeekdayDate,
  getNextStage,
} from '../../utils/formatters';

const STAGE_ICONS = {
  'Booking Confirmed': ClipboardCheck,
  'Laundry Collected': PackageCheck,
  Washing: WashingMachine,
  Drying: Sun,
  'Ready for Collection': Sparkles,
  Completed: CheckCircle2,
};

export function TrackingPage() {
  const { bookings, currentUser, advanceBookingStage } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;

  const studentBookings = bookings.filter(
    (b) =>
      (b.studentId === profile.id || b.registerNumber === profile.registerNumber) &&
      b.status !== 'Cancelled'
  );
  const selectable =
    studentBookings.length > 0
      ? studentBookings
      : bookings.filter((b) => b.status !== 'Cancelled');

  const [selectedId, setSelectedId] = useState(selectable[0]?.id || '');
  const active = selectable.find((b) => b.id === selectedId) || selectable[0];

  if (!active) {
    return (
      <DashboardLayout role="student" pageTitle="Laundry Tracking" sectionLabel="Live Tracking">
        <div className="rounded-2xl border border-[#DCE1DA] bg-white p-10 text-center text-sm text-[#526861]">
          No active bookings found to track yet.
        </div>
      </DashboardLayout>
    );
  }

  const currentIdx = TRACKING_STAGES.indexOf(active.trackingStage);
  const nextStage = getNextStage(active.trackingStage);

  return (
    <DashboardLayout role="student" pageTitle="Laundry Journey Tracker" sectionLabel="Live Tracking">
      <div className="space-y-6">
        {/* Top booking picker */}
        <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <label htmlFor="track-select" className="text-xs font-medium text-[#4E806E]">
                Select booking to inspect
              </label>
              <select
                id="track-select"
                value={active.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full max-w-md rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-4 py-2.5 text-sm font-semibold text-[#253B35] focus:border-[#164E42] focus:outline-none"
              >
                {selectable.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.serviceType} ({b.trackingStage})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <StatusText status={active.status} />
              {nextStage && (
                <button
                  type="button"
                  onClick={() => advanceBookingStage(active.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Preview Next Stage ({nextStage})</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-[#E5E9E3] pt-5 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div>
              <p className="text-xs text-[#526861]">Date &amp; Window</p>
              <p className="mt-0.5 font-medium text-[#253B35]">
                {formatWeekdayDate(active.date)} · {active.slotLabel}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526861]">Service</p>
              <p className="mt-0.5 font-medium text-[#253B35]">{active.serviceType}</p>
            </div>
            <div>
              <p className="text-xs text-[#526861]">Machine / Shelf</p>
              <p className="mt-0.5 font-mono text-xs font-medium text-[#253B35]">
                {active.machineAssigned || 'Pending assignment'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526861]">Load Size</p>
              <p className="mt-0.5 font-medium text-[#253B35] tabular-nums">
                {active.bagCount} bag(s) · ~{active.estimatedWeightKg} kg
              </p>
            </div>
          </div>
        </section>

        {/* Visual 6-Stage Journey Timeline */}
        <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#253B35]">
                6-Stage Progress Timeline
              </h2>
              <p className="text-xs text-[#526861]">
                Stage progression updates in local frontend demo state
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#164E42] tabular-nums">
              Step {currentIdx + 1} of {TRACKING_STAGES.length}
            </span>
          </div>

          <div className="mt-8 space-y-6">
            {active.stageHistory.map((item, idx) => {
              const Icon = STAGE_ICONS[item.stage];
              const isCompleted = idx < currentIdx || (idx === currentIdx && active.status === 'Completed');
              const isCurrent = idx === currentIdx && active.status !== 'Completed';
              const isLast = idx === active.stageHistory.length - 1;

              return (
                <div key={item.stage} className="relative flex gap-5">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-5 top-11 h-[calc(100%-8px)] w-0.5 ${
                        idx < currentIdx ? 'bg-[#164E42]' : 'bg-[#DCE1DA]'
                      }`}
                    />
                  )}
                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isCompleted
                        ? 'border-[#164E42] bg-[#164E42] text-white'
                        : isCurrent
                          ? 'border-[#F2B880] bg-[#FBF0E4] text-[#9C5B1B]'
                          : 'border-[#DCE1DA] bg-[#F6F6F0] text-[#7D8F88]'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                  </div>
                  <div className="flex flex-1 flex-col gap-1 pb-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3
                        className={`font-display text-base font-semibold ${
                          isCompleted || isCurrent ? 'text-[#253B35]' : 'text-[#73857E]'
                        }`}
                      >
                        {idx + 1}. {item.stage}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-sans font-medium text-[#9C5B1B]">
                            (In progress)
                          </span>
                        )}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#526861]">{item.note}</p>
                    </div>
                    <span className="font-mono text-xs text-[#6A7D76] tabular-nums whitespace-nowrap">
                      {item.timestamp || 'Upcoming'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
