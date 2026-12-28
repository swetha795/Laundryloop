import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CalendarPlus,
  Clock,
  Layers,
  QrCode,
  Route,
  WashingMachine,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';
import {
  TRACKING_STAGES,
  formatRelativeTime,
  formatWeekdayDate,
} from '../../utils/formatters';

export function StudentDashboard() {
  const { currentUser, bookings, slots, notifications } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;

  const myBookings = bookings.filter(
    (b) => b.studentId === profile.id || b.registerNumber === profile.registerNumber
  );
  const effectiveBookings = myBookings.length > 0 ? myBookings : bookings.filter((b) => b.studentId === DEMO_STUDENT.id);

  const upcomingCount = effectiveBookings.filter(
    (b) => b.status === 'Confirmed' || b.status === 'Pending'
  ).length;
  const activeBooking = effectiveBookings.find((b) => b.status === 'In Progress') || effectiveBookings[0];
  const openSlotsToday = slots.filter((s) => s.available && s.bookedCount < s.capacity);
  const studentNotifs = notifications
    .filter((n) => n.recipientRole === 'student' || n.recipientRole === 'all')
    .slice(0, 4);

  const activeStageIndex = activeBooking
    ? TRACKING_STAGES.indexOf(activeBooking.trackingStage)
    : -1;

  return (
    <DashboardLayout role="student" pageTitle="Student Dashboard" sectionLabel="Overview">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-3xl bg-[#164E42] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm text-[#BFD6CC]">
                {profile.hostelBlock || 'Cedar Block'} · Room {profile.roomNumber || 'C-314'} ·{' '}
                <span className="font-mono">{profile.registerNumber || '22BCS1042'}</span>
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Good day, {profile.fullName.split(' ')[0]}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#DCE8E2]">
                {activeBooking && activeBooking.status === 'In Progress'
                  ? `Your booking ${activeBooking.id} is currently at ${activeBooking.trackingStage} (${activeBooking.machineAssigned || 'hostel bay'}).`
                  : `${openSlotsToday.length} laundry windows are open today. Reserve a slot before peak evening hours.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/student/qr"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <QrCode className="h-4 w-4" />
                <span>QR Card</span>
              </Link>
              <Link
                to="/student/book"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F2B880] px-5 py-2.5 text-sm font-semibold text-[#253B35] hover:bg-[#e8aa6d] transition-colors whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>Quick Booking</span>
              </Link>
            </div>
          </div>
        </section>

        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Bookings"
            value={effectiveBookings.length}
            helper="Recorded in this demo workspace"
            icon={Layers}
            tone="ivory"
          />
          <StatCard
            label="Upcoming Bookings"
            value={upcomingCount}
            helper="Pending or confirmed slots"
            icon={CalendarCheck}
            tone="sage"
          />
          <StatCard
            label="Current Laundry Status"
            value={activeBooking ? activeBooking.trackingStage : 'Idle'}
            helper={activeBooking ? `ID ${activeBooking.id}` : 'No active cycle'}
            icon={WashingMachine}
            tone="peach"
          />
          <StatCard
            label="Available Slots Today"
            value={openSlotsToday.length}
            helper={`Out of ${slots.length} scheduled windows`}
            icon={Clock}
            tone="forest"
          />
        </section>

        {/* Main 2-column grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Journey + Recent Activity */}
          <div className="space-y-6 lg:col-span-8">
            {activeBooking && (
              <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#4E806E]">Active laundry journey</p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#253B35]">
                      {activeBooking.serviceType} ·{' '}
                      <span className="font-mono text-base">{activeBooking.id}</span>
                    </h3>
                    <p className="mt-1 text-xs text-[#526861]">
                      {formatWeekdayDate(activeBooking.date)} · {activeBooking.slotLabel} ·{' '}
                      {activeBooking.bagCount} bag(s)
                    </p>
                  </div>
                  <Link
                    to="/student/tracking"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#164E42] hover:underline whitespace-nowrap"
                  >
                    <span>Open Tracker</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* Clean 6-step horizontal progress indicator */}
                <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {TRACKING_STAGES.map((stage, idx) => {
                    const done = activeBooking.status !== 'Cancelled' && idx <= activeStageIndex;
                    const current = activeBooking.status !== 'Cancelled' && idx === activeStageIndex;
                    return (
                      <div key={stage} className="space-y-2">
                        <div
                          className={`h-2 rounded-full transition-colors ${
                            current
                              ? 'bg-[#F2B880]'
                              : done
                                ? 'bg-[#164E42]'
                                : 'bg-[#E5E9E3]'
                          }`}
                        />
                        <p
                          className={`text-[11px] leading-snug ${
                            current
                              ? 'font-semibold text-[#9C5B1B]'
                              : done
                                ? 'font-medium text-[#164E42]'
                                : 'text-[#6A7D76]'
                          }`}
                        >
                          {stage}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Recent Activity Table */}
            <section className="rounded-2xl border border-[#DCE1DA] bg-white">
              <div className="flex items-center justify-between gap-4 border-b border-[#E5E9E3] px-6 py-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#253B35]">
                    Recent Activity
                  </h3>
                  <p className="text-xs text-[#526861]">Your latest reservations and updates</p>
                </div>
                <Link
                  to="/student/history"
                  className="text-sm font-medium text-[#164E42] hover:underline whitespace-nowrap"
                >
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                      <th className="px-6 py-3">Booking ID</th>
                      <th className="px-4 py-3">Service</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Bags</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1EC]">
                    {effectiveBookings.slice(0, 5).map((booking) => (
                      <tr key={booking.id} className="hover:bg-[#F9F9F5] transition-colors">
                        <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#164E42] tabular-nums whitespace-nowrap">
                          {booking.id}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#253B35] whitespace-nowrap">
                          {booking.serviceType}
                        </td>
                        <td className="px-4 py-3.5 text-[#526861] tabular-nums whitespace-nowrap">
                          {formatWeekdayDate(booking.date)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[#253B35] tabular-nums">
                          {booking.bagCount}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusText status={booking.status} compact />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right column: Open slots & notifications */}
          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#253B35]">
                  Open Slots Today
                </h3>
                <Link
                  to="/student/book"
                  className="text-xs font-semibold text-[#164E42] hover:underline"
                >
                  Reserve
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {slots.slice(0, 4).map((slot) => {
                  const remaining = Math.max(0, slot.capacity - slot.bookedCount);
                  const pct = Math.min(100, Math.round((slot.bookedCount / slot.capacity) * 100));
                  const disabled = !slot.available || remaining === 0;
                  return (
                    <div
                      key={slot.id}
                      className={`rounded-xl border p-3.5 ${
                        disabled ? 'border-[#E5E9E3] bg-[#F7F7F2] opacity-70' : 'border-[#E5E9E3] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-xs font-medium text-[#253B35] tabular-nums">
                          {slot.label}
                        </p>
                        <span
                          className={`text-[11px] font-medium ${
                            disabled ? 'text-[#963A3A]' : 'text-[#164E42]'
                          }`}
                        >
                          {!slot.available
                            ? 'Paused'
                            : remaining === 0
                              ? 'Full'
                              : `${remaining} left`}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E8D8]">
                        <div
                          className={`h-full rounded-full ${
                            disabled ? 'bg-[#C8D0C5]' : pct >= 75 ? 'bg-[#F2B880]' : 'bg-[#75A995]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#253B35]">
                  Notifications
                </h3>
                <Link
                  to="/student/notifications"
                  className="text-xs font-semibold text-[#164E42] hover:underline"
                >
                  Open inbox
                </Link>
              </div>
              <div className="mt-4 divide-y divide-[#EEF1EC]">
                {studentNotifs.map((n) => (
                  <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-2.5">
                      <Bell
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          n.read ? 'text-[#899C95]' : 'text-[#164E42]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-xs leading-snug ${
                            n.read ? 'font-medium text-[#526861]' : 'font-semibold text-[#253B35]'
                          }`}
                        >
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6A7D76]">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <Link
              to="/student/queue"
              className="flex items-center justify-between rounded-2xl border border-[#DCE1DA] bg-[#E8E8D8]/60 p-5 hover:border-[#75A995] transition-colors"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[#164E42]">
                  Check Smart Laundry Queue
                </p>
                <p className="mt-0.5 text-xs text-[#526861]">
                  Illustrative wait estimates &amp; active stages
                </p>
              </div>
              <Route className="h-5 w-5 text-[#164E42] shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
