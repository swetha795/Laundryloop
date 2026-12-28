import { useMemo, useState } from 'react';
import { Download, Eye, Search, Users } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import type { StudentRecord } from '../../types';
import { HOSTEL_BLOCKS, downloadCSV, formatShortDate } from '../../utils/formatters';

export function StudentManagementPage() {
  const { students, bookings } = useApp();
  const [search, setSearch] = useState('');
  const [blockFilter, setBlockFilter] = useState('All');
  const [selected, setSelected] = useState<StudentRecord | null>(null);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (blockFilter !== 'All' && s.hostelBlock !== blockFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          s.fullName.toLowerCase().includes(q) ||
          s.registerNumber.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.roomNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [students, blockFilter, search]);

  const handleExport = () => {
    downloadCSV(
      'laundryloop-students.csv',
      filtered.map((s) => ({
        RegisterNumber: s.registerNumber,
        Name: s.fullName,
        Email: s.email,
        Block: s.hostelBlock,
        Room: s.roomNumber,
        Status: s.status,
      }))
    );
  };

  const selectedBookings = selected
    ? bookings.filter(
        (b) =>
          b.studentId === selected.id || b.registerNumber === selected.registerNumber
      )
    : [];

  return (
    <DashboardLayout role="admin" pageTitle="Student Management" sectionLabel="Students">
      <div className="space-y-6">
        <section className="rounded-2xl border border-[#DCE1DA] bg-white p-5 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7D76]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, register number, email, room..."
                className="w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] py-2.5 pl-10 pr-4 text-sm text-[#253B35] focus:border-[#164E42] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE1DA] bg-white px-4 py-2.5 text-sm font-medium text-[#253B35] hover:border-[#164E42] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E5E9E3] pt-3.5">
            {['All', ...HOSTEL_BLOCKS].map((block) => (
              <button
                key={block}
                type="button"
                onClick={() => setBlockFilter(block)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  blockFilter === block
                    ? 'bg-[#164E42] text-white'
                    : 'bg-[#F1F2EC] text-[#526861] hover:text-[#253B35]'
                }`}
              >
                {block}
              </button>
            ))}
          </div>
        </section>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students matched"
            description="Try a different name, register number, or hostel block filter."
          />
        ) : (
          <section className="rounded-2xl border border-[#DCE1DA] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                    <th className="px-6 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Register No.</th>
                    <th className="px-4 py-3.5">Block / Room</th>
                    <th className="px-4 py-3.5">Preference</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1EC]">
                  {filtered.map((student) => (
                    <tr key={student.id} className="hover:bg-[#F9F9F5]">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#253B35]">{student.fullName}</p>
                        <p className="text-xs text-[#526861]">{student.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#164E42] tabular-nums whitespace-nowrap">
                        {student.registerNumber}
                      </td>
                      <td className="px-4 py-3.5 text-[#526861] whitespace-nowrap">
                        {student.hostelBlock} · {student.roomNumber}
                      </td>
                      <td className="px-4 py-3.5 text-[#253B35] whitespace-nowrap">
                        {student.ecoPreference}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#164E42] whitespace-nowrap">
                        {student.status}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(student)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-1.5 text-xs font-medium text-[#253B35] hover:border-[#164E42] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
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
        title={selected?.fullName || 'Student Profile'}
        subtitle={
          selected ? `${selected.registerNumber} · ${selected.hostelBlock}, Room ${selected.roomNumber}` : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {selected && (
          <div className="space-y-6">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#526861]">Email</dt>
                <dd className="mt-0.5 font-medium text-[#253B35] break-all">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Joined Date</dt>
                <dd className="mt-0.5 text-[#253B35] tabular-nums">
                  {formatShortDate(selected.joinedDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Wash Preference</dt>
                <dd className="mt-0.5 text-[#253B35]">{selected.ecoPreference}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Residence Status</dt>
                <dd className="mt-0.5 font-medium text-[#164E42]">{selected.status}</dd>
              </div>
            </dl>

            <div className="border-t border-[#E5E9E3] pt-4">
              <h3 className="font-display text-sm font-semibold text-[#253B35]">
                Recent Bookings ({selectedBookings.length})
              </h3>
              {selectedBookings.length === 0 ? (
                <p className="mt-2 text-xs text-[#526861]">No bookings recorded in demo data.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {selectedBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-[#E5E9E3] bg-[#F6F6F0] px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#164E42]">{b.id}</span>
                        <span className="mx-1.5 text-[#869790]">·</span>
                        <span className="text-[#253B35]">{b.serviceType}</span>
                      </div>
                      <StatusText status={b.status} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
