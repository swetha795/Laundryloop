import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../hooks/useApp';
import { ADMIN_MONTHLY_TREND, PEAK_HOUR_LOAD } from '../../data/mockData';
import { HOSTEL_BLOCKS, downloadCSV } from '../../utils/formatters';

export function ReportsPage() {
  const { bookings } = useApp();

  const blockDistribution = HOSTEL_BLOCKS.map((block) => ({
    block: block.replace(' Block', ''),
    bookings: bookings.filter((b) => b.hostelBlock === block).length,
  }));

  const statusDistribution = [
    { status: 'Pending', count: bookings.filter((b) => b.status === 'Pending').length },
    { status: 'Confirmed', count: bookings.filter((b) => b.status === 'Confirmed').length },
    { status: 'In Progress', count: bookings.filter((b) => b.status === 'In Progress').length },
    { status: 'Completed', count: bookings.filter((b) => b.status === 'Completed').length },
    { status: 'Cancelled', count: bookings.filter((b) => b.status === 'Cancelled').length },
  ];

  const handleExport = () => {
    downloadCSV(
      'laundryloop-booking-report.csv',
      bookings.map((b) => ({
        BookingID: b.id,
        Student: b.studentName,
        RegisterNumber: b.registerNumber,
        Block: b.hostelBlock,
        Date: b.date,
        Slot: b.slotLabel,
        Service: b.serviceType,
        Bags: b.bagCount,
        Status: b.status,
      }))
    );
  };

  return (
    <DashboardLayout role="admin" pageTitle="Analytics & Reports" sectionLabel="Reports">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE1DA] bg-white px-5 py-4">
          <p className="text-xs text-[#526861]">
            Monthly trends and peak-hour curves use illustrative sample data; block and
            status counts reflect live frontend demo state.
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2 text-xs font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Bookings CSV</span>
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-7">
            <h2 className="font-display text-base font-semibold text-[#253B35]">
              Monthly Booking Volume
            </h2>
            <p className="mb-5 text-xs text-[#526861]">Illustrative 6-month residence demand</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_MONTHLY_TREND} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminMonthlyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#164E42" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#164E42" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE1DA', borderRadius: 12, fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    name="Bookings"
                    stroke="#164E42"
                    strokeWidth={2.4}
                    fillOpacity={1}
                    fill="url(#adminMonthlyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-[#253B35]">
              Peak Window Utilization (%)
            </h2>
            <p className="mb-5 text-xs text-[#526861]">Illustrative average occupancy per slot</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PEAK_HOUR_LOAD} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="window" tick={{ fill: '#526861', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE1DA', borderRadius: 12, fontSize: 12 }}
                  />
                  <Bar dataKey="utilization" name="Utilization %" fill="#F2B880" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-6">
            <h2 className="font-display text-base font-semibold text-[#253B35]">
              Bookings by Hostel Block
            </h2>
            <p className="mb-5 text-xs text-[#526861]">Current demo state breakdown</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={blockDistribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="block" tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE1DA', borderRadius: 12, fontSize: 12 }}
                  />
                  <Bar dataKey="bookings" name="Bookings" fill="#75A995" radius={[8, 8, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-6">
            <h2 className="font-display text-base font-semibold text-[#253B35]">
              Booking Status Distribution
            </h2>
            <p className="mb-5 text-xs text-[#526861]">Current demo state breakdown</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusDistribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="status" tick={{ fill: '#526861', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE1DA', borderRadius: 12, fontSize: 12 }}
                  />
                  <Bar dataKey="count" name="Bookings" fill="#253B35" radius={[8, 8, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
