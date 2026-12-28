import { useMemo, useState } from 'react';
import { Eye, Search, History, XCircle } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusText } from '../../components/StatusText';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';
import type { Booking, BookingStatus } from '../../types';
import { formatShortDate } from '../../utils/formatters';

const STATUS_FILTERS: Array<'All' | BookingStatus> = [
  'All',
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export function HistoryPage() {
  const { bookings, currentUser, cancelBooking } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);

  const studentBookings = useMemo(() => {
    const owned = bookings.filter(
      (b) => b.studentId === profile.id || b.registerNumber === profile.registerNumber
    );
    return owned.length > 0 ? owned : bookings.filter((b) => b.studentId === DEMO_STUDENT.id);
  }, [bookings, profile]);

  const filtered = useMemo(() => {
    return studentBookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (dateFilter && b.date !== dateFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.id.toLowerCase().includes(q) ||
          b.serviceType.toLowerCase().includes(q) ||
          b.slotLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [studentBookings, statusFilter, dateFilter, search]);

  return (
    <DashboardLayout role="student" pageTitle="Booking History" sectionLabel="Booking History">
      <div className="space-y-6">
        {/* Search & Filter Toolbar */}
        <section className="rounded-2xl border border-[#DCE1DA] bg-white p-5 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7D76]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by booking ID, service, or slot..."
                className="w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] py-2.5 pl-10 pr-4 text-sm text-[#253B35] placeholder:text-[#7D8F88] focus:border-[#164E42] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="date"
                aria-label="Filter by booking date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-3.5 py-2 text-sm text-[#253B35] focus:border-[#164E42] focus:outline-none"
              />
              {(dateFilter || search || statusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDateFilter('');
                    setStatusFilter('All');
                  }}
                  className="text-xs font-semibold text-[#164E42] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E5E9E3] pt-3.5">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#164E42] text-white'
                    : 'bg-[#F1F2EC] text-[#526861] hover:text-[#253B35]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </section>

        {/* Results Table */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={History}
            title="No matching bookings"
            description="Try adjusting your search query, status filter, or selected date."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDateFilter('');
                  setStatusFilter('All');
                }}
                className="rounded-xl bg-[#164E42] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <section className="rounded-2xl border border-[#DCE1DA] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                    <th className="px-6 py-3.5">Booking ID</th>
                    <th className="px-4 py-3.5">Booking Date</th>
                    <th className="px-4 py-3.5">Time Slot</th>
                    <th className="px-4 py-3.5">Service</th>
                    <th className="px-4 py-3.5 text-right">Quantity</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1EC]">
                  {filtered.map((booking) => (
                    <tr key={booking.id} className="hover:bg-[#F9F9F5] transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#164E42] tabular-nums whitespace-nowrap">
                        {booking.id}
                      </td>
                      <td className="px-4 py-3.5 text-[#253B35] tabular-nums whitespace-nowrap">
                        {formatShortDate(booking.date)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#526861] tabular-nums whitespace-nowrap">
                        {booking.slotLabel}
                      </td>
                      <td className="px-4 py-3.5 text-[#253B35] whitespace-nowrap">
                        {booking.serviceType}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#253B35] tabular-nums whitespace-nowrap">
                        {booking.bagCount} bag(s)
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusText status={booking.status} compact />
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-1.5 text-xs font-medium text-[#253B35] hover:border-[#164E42] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Booking ${selected.id}` : 'Booking Details'}
        subtitle={selected ? `${selected.serviceType} · ${formatShortDate(selected.date)}` : undefined}
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="shrink-0 rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] p-3 self-start">
                <QRCodeCanvas
                  value={JSON.stringify({ id: selected.id, demo: true })}
                  size={84}
                  fgColor="#164E42"
                />
              </div>
              <dl className="grid flex-1 grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-[#526861]">Status</dt>
                  <dd className="mt-0.5">
                    <StatusText status={selected.status} compact />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526861]">Stage</dt>
                  <dd className="mt-0.5 font-medium text-[#253B35]">{selected.trackingStage}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526861]">Time Slot</dt>
                  <dd className="mt-0.5 font-mono text-xs text-[#253B35]">{selected.slotLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526861]">Bags / Est. Weight</dt>
                  <dd className="mt-0.5 text-[#253B35]">
                    {selected.bagCount} (~{selected.estimatedWeightKg} kg)
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-[#526861]">Hostel Location</dt>
                  <dd className="mt-0.5 font-medium text-[#253B35]">
                    {selected.hostelBlock}
                    {selected.floor ? ` · ${selected.floor}` : ''} · Room{' '}
                    <span className="font-mono">{selected.roomNumber}</span>
                  </dd>
                </div>
              </dl>
            </div>

            {selected.specialInstructions && (
              <div className="rounded-xl border border-[#E5E9E3] bg-[#F6F6F0] p-3.5 text-xs text-[#526861]">
                <span className="font-semibold text-[#253B35]">Care notes: </span>
                {selected.specialInstructions}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-[#E5E9E3] pt-4">
              {(selected.status === 'Pending' || selected.status === 'Confirmed') && (
                <button
                  type="button"
                  onClick={() => {
                    cancelBooking(selected.id);
                    setSelected(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8B4B4] px-4 py-2 text-xs font-semibold text-[#963A3A] hover:bg-[#FDF2F2] cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Cancel Booking</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl bg-[#164E42] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
