import { useMemo, useState } from 'react';
import { ClipboardList, Eye, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import type { Booking, BookingStatus } from '../../types';
import { HOSTEL_BLOCKS, formatShortDate } from '../../utils/formatters';
import { qrService } from '../../services/qrService';

const ALL_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export function BookingManagementPage() {
  const { bookings, updateBookingStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [blockFilter, setBlockFilter] = useState('All');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [qrPayload, setQrPayload] = useState('');
const [verifyingQr, setVerifyingQr] = useState(false);
const [qrMessage, setQrMessage] = useState('');
const handleVerifyQr = async () => {
  if (!selected || !qrPayload.trim()) {
    setQrMessage('Please enter the QR verification data.');
    return;
  }

  try {
    setVerifyingQr(true);
    setQrMessage('');

    const result = await qrService.verify(qrPayload.trim());

    updateBookingStatus(selected.id, 'Completed', 'Completed');

    setSelected({
      ...selected,
      status: 'Completed',
      trackingStage: 'Completed',
    });

    setQrPayload('');
    setQrMessage(result.message || 'QR verified successfully. Booking completed.');
  } catch (error: any) {
    setQrMessage(
      error?.response?.data?.message || 'QR verification failed. Check the QR data.'
    );
  } finally {
    setVerifyingQr(false);
  }
};

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (blockFilter !== 'All' && b.hostelBlock !== blockFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.id.toLowerCase().includes(q) ||
          b.studentName.toLowerCase().includes(q) ||
          b.registerNumber.toLowerCase().includes(q) ||
          b.serviceType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, statusFilter, blockFilter, search]);

  return (
    <DashboardLayout role="admin" pageTitle="Booking Management" sectionLabel="Bookings">
      <div className="space-y-6">
        <section className="rounded-2xl border border-[#DCE1DA] bg-white p-5 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7D76]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking ID, student, register no..."
                className="w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] py-2.5 pl-10 pr-4 text-sm text-[#253B35] focus:border-[#164E42] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by hostel block"
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-4 py-2.5 text-sm text-[#253B35] focus:border-[#164E42] focus:outline-none"
            >
              <option value="All">All Blocks</option>
              {HOSTEL_BLOCKS.map((block) => (
                <option key={block} value={block}>
                  {block}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E5E9E3] pt-3.5">
            {(['All', ...ALL_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#164E42] text-white'
                    : 'bg-[#F1F2EC] text-[#526861] hover:text-[#253B35]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </section>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No bookings match filters"
            description="Adjust the status, block, or search field to see student reservations."
          />
        ) : (
          <section className="rounded-2xl border border-[#DCE1DA] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                    <th className="px-6 py-3.5">Booking ID</th>
                    <th className="px-4 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Date &amp; Slot</th>
                    <th className="px-4 py-3.5">Bags</th>
                    <th className="px-4 py-3.5">Update Status (Demo)</th>
                    <th className="px-6 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1EC]">
                  {filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F9F9F5]">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#164E42] tabular-nums whitespace-nowrap">
                        {b.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#253B35] whitespace-nowrap">{b.studentName}</p>
                        <p className="text-xs text-[#526861] whitespace-nowrap">
                          {b.hostelBlock} · {b.roomNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-medium text-[#253B35] tabular-nums">
                          {formatShortDate(b.date)}
                        </p>
                        <p className="font-mono text-[11px] text-[#526861] tabular-nums">
                          {b.slotLabel}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#253B35] tabular-nums">
                        {b.bagCount}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Change status for ${b.id}`}
                          value={b.status}
                          onChange={(e) =>
                            updateBookingStatus(b.id, e.target.value as BookingStatus)
                          }
                          className="rounded-lg border border-[#DCE1DA] bg-[#F6F6F0] px-2.5 py-1.5 text-xs font-medium text-[#253B35] focus:border-[#164E42] focus:outline-none cursor-pointer"
                        >
                          {ALL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(b)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-1.5 text-xs font-medium text-[#253B35] hover:border-[#164E42] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect</span>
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
        subtitle={selected ? `${selected.studentName} (${selected.registerNumber})` : undefined}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-[#526861]">Status</dt>
                <dd className="mt-0.5">
                  <StatusText status={selected.status} compact />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Current Stage</dt>
                <dd className="mt-0.5 font-medium text-[#253B35]">{selected.trackingStage}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Residence</dt>
                <dd className="mt-0.5 text-[#253B35]">
                  {selected.hostelBlock}
                  {selected.floor ? ` · ${selected.floor}` : ''} · Room {selected.roomNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Service</dt>
                <dd className="mt-0.5 text-[#253B35]">{selected.serviceType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Slot</dt>
                <dd className="mt-0.5 font-mono text-xs text-[#253B35]">{selected.slotLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Assigned Bay</dt>
                <dd className="mt-0.5 font-mono text-xs text-[#253B35]">
                  {selected.machineAssigned || 'Pending assignment'}
                </dd>
              </div>
            </dl>
            {selected.specialInstructions && (
              <p className="rounded-xl border border-[#E5E9E3] bg-[#F6F6F0] p-3.5 text-xs text-[#526861]">
                <span className="font-semibold text-[#253B35]">Notes: </span>
                {selected.specialInstructions}
              </p>
            )}
            <div className="space-y-3 rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] p-4">
  <div>
    <h3 className="font-semibold text-[#253B35]">QR Code Verification</h3>
    <p className="mt-1 text-xs text-[#526861]">
      Enter the QR code data to verify laundry collection.
      A valid QR can only be used once.
    </p>
  </div>

  {selected.status === 'Completed' ? (
    <p className="text-sm font-medium text-green-700">
      This booking is already completed.
    </p>
  ) : (
    <>
      <textarea
        value={qrPayload}
        onChange={(e) => setQrPayload(e.target.value)}
        placeholder='Paste scanned QR data here: {"v":1,"b":"...","t":"..."}'
        rows={4}
        className="w-full rounded-lg border border-[#DCE1DA] bg-white p-3 text-xs text-[#253B35] focus:border-[#164E42] focus:outline-none"
      />

      <button
        type="button"
        onClick={handleVerifyQr}
        disabled={verifyingQr || !qrPayload.trim()}
        className="w-full rounded-lg bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103D33] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {verifyingQr ? 'Verifying...' : 'Verify QR & Complete Booking'}
      </button>
    </>
  )}

  {qrMessage && (
    <p className="text-xs font-medium text-[#164E42]">{qrMessage}</p>
  )}
</div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
