import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  ListOrdered,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import { ADMIN_DAILY_BOOKINGS } from '../../data/mockData';

export function AdminDashboard() {
  const { students, bookings, updateBookingStatus } = useApp();

  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const queueItems = bookings.filter(
    (b) => b.status === 'In Progress' || b.status === 'Confirmed' || b.status === 'Pending'
  );

  return (
    <DashboardLayout role="admin" pageTitle="Operations Overview" sectionLabel="Overview">
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Registered Students"
            value={students.length}
            helper="Across 4 residence blocks"
            icon={Users}
            tone="ivory"
          />
          <StatCard
            label="Total Bookings"
            value={bookings.length}
            helper="Demo records loaded"
            icon={ClipboardList}
            tone="forest"
          />
          <StatCard
            label="Pending Bookings"
            value={pendingBookings.length}
            helper="Awaiting confirmation"
            icon={Clock}
            tone="peach"
          />
          <StatCard
            label="Completed"
            value={completedCount}
            helper="Ready / collected loads"
            icon={CheckCircle2}
            tone="sage"
          />
          <StatCard
            label="Current Queue"
            value={queueItems.length}
            helper="Active & upcoming loads"
            icon={ListOrdered}
            tone="ivory"
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Daily Booking Stats */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#253B35]">
                  Daily Booking Statistics
                </h2>
                <p className="text-xs text-[#526861]">
                  Illustrative weekly intake vs. completed loads
                </p>
              </div>
              <Link
                to="/admin/reports"
                className="text-xs font-semibold text-[#164E42] hover:underline whitespace-nowrap"
              >
                Full reports
              </Link>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_DAILY_BOOKINGS} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DCE1DA',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="bookings" name="Bookings" fill="#164E42" radius={[6, 6, 0, 0]} barSize={20} />
                  <Bar dataKey="completed" name="Completed" fill="#75A995" radius={[6, 6, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Pending Approvals */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#253B35]">
                  Pending Approvals
                </h2>
                <p className="text-xs text-[#526861]">Quickly confirm incoming reservations</p>
              </div>
              <Link
                to="/admin/bookings"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#164E42] hover:underline whitespace-nowrap"
              >
                <span>All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {pendingBookings.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-[#DCE1DA] p-6 text-center text-sm text-[#526861]">
                No pending requests right now.
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[#EEF1EC]">
                {pendingBookings.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#253B35]">
                        {item.studentName}
                      </p>
                      <p className="truncate text-xs text-[#526861]">
                        <span className="font-mono">{item.id}</span> · {item.hostelBlock} ·{' '}
                        {item.slotLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(item.id, 'Confirmed', 'Booking Confirmed')}
                      className="shrink-0 rounded-lg bg-[#164E42] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
                    >
                      Confirm
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Queue Snapshot */}
        <section className="rounded-2xl border border-[#DCE1DA] bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#E5E9E3] px-6 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#253B35]">
                Current Laundry Queue
              </h2>
              <p className="text-xs text-[#526861]">Active loads across campus machines</p>
            </div>
            <Link
              to="/admin/queue"
              className="text-sm font-medium text-[#164E42] hover:underline whitespace-nowrap"
            >
              Open Queue Control
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                  <th className="px-6 py-3">Booking ID</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Block / Room</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3 text-right">Bags</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EC]">
                {queueItems.slice(0, 6).map((b) => (
                  <tr key={b.id} className="hover:bg-[#F9F9F5]">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#164E42] tabular-nums whitespace-nowrap">
                      {b.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#253B35] whitespace-nowrap">
                      {b.studentName}
                    </td>
                    <td className="px-4 py-3.5 text-[#526861] whitespace-nowrap">
                      {b.hostelBlock} · {b.roomNumber}
                    </td>
                    <td className="px-4 py-3.5 text-[#253B35] whitespace-nowrap">
                      {b.trackingStage}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#253B35]">
                      {b.bagCount}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusText status={b.status} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
