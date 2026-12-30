import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Modal } from '../../components/Modal';
import { useApp } from '../../hooks/useApp';
import type { TimeSlot } from '../../types';
import { HOSTEL_BLOCKS } from '../../utils/formatters';

interface SlotFormState {
  date: string;
  label: string;
  startTime: string;
  endTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  capacity: number;
  hostelBlock: string;
  available: boolean;
}
const DEFAULT_FORM: SlotFormState = {
  date: '2027-01-06',
  label: '08:00 AM – 10:00 AM',
  startTime: '08:00',
  endTime: '10:00',
  period: 'Morning',
  capacity: 8,
  hostelBlock: 'All Blocks',
  available: true,
};
export function SlotManagementPage() {
  const {
  slots,
  addSlot,
  updateSlot,
  deleteSlot,
  generateMonthlySlots,
} = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState<SlotFormState>(DEFAULT_FORM);
  const [generating, setGenerating] = useState(false);

const handleGenerateMonthly = async () => {
  const confirmed = window.confirm(
    'Generate all 3 daily slots for January 2027? Existing slots and bookings will be preserved.'
  );

  if (!confirmed) return;

  setGenerating(true);

  try {
    await generateMonthlySlots(2027, 1);
  } finally {
    setGenerating(false);
  }
};

  const openCreate = () => {
    setEditingSlot(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

const openEdit = (slot: TimeSlot) => {
  setEditingSlot(slot);
  setForm({
    date: slot.date || '2027-01-06',
    label: slot.label,
    startTime: slot.startTime,
    endTime: slot.endTime,
    period: slot.period,
    capacity: slot.capacity,
    hostelBlock: slot.hostelBlock,
    available: slot.available,
  });
  setModalOpen(true);
};

const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  if (!form.label.trim() || form.capacity < 1 || !form.date) {
    return;
  }

  if (editingSlot) {
    updateSlot(editingSlot.id, form);
  } else {
    await addSlot(form);
  }

  setModalOpen(false);
};

  return (
    <DashboardLayout role="admin" pageTitle="Slot Management" sectionLabel="Slot Manager">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#526861]">
            Configure time windows, set machine capacity, or pause slots for maintenance.
            Changes sync directly to the Student Booking page.
          </p><button
  type="button"
  onClick={handleGenerateMonthly}
  disabled={generating}
  className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
>
  <Plus className="h-4 w-4" />
  <span>
    {generating ? 'Generating...' : 'Generate January Slots'}
  </span>
</button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Time Slot</span>
          </button>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {slots.map((slot) => {
            const pct = Math.min(100, Math.round((slot.bookedCount / slot.capacity) * 100));
            return (
              <div
                key={slot.id}
                className={`rounded-2xl border p-6 transition-colors ${
                  slot.available
                    ? 'border-[#DCE1DA] bg-white'
                    : 'border-[#DCE1DA] bg-[#F1F2EC]/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-base font-semibold text-[#253B35] tabular-nums">
                      {slot.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#526861]">
                      {slot.period} · {slot.hostelBlock}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      slot.available ? 'text-[#164E42]' : 'text-[#963A3A]'
                    }`}
                  >
                    {slot.available ? 'Open' : 'Paused'}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-[#526861]">
                    <span>Capacity utilization</span>
                    <span className="font-mono font-medium text-[#253B35] tabular-nums">
                      {slot.bookedCount} / {slot.capacity} booked
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8E8D8]">
                    <div
                      className={`h-full rounded-full ${
                        !slot.available
                          ? 'bg-[#B7C2BB]'
                          : pct >= 90
                            ? 'bg-[#F2B880]'
                            : 'bg-[#164E42]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#E5E9E3] pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(slot)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-2 text-xs font-medium text-[#253B35] hover:border-[#164E42] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSlot(slot.id, { available: !slot.available })}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#DCE1DA] px-3 py-2 text-xs font-medium text-[#164E42] hover:border-[#164E42] cursor-pointer"
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{slot.available ? 'Pause' : 'Enable'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSlot(slot.id)}
                    aria-label={`Delete ${slot.label}`}
                    className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg border border-[#E5E9E3] text-[#7D8F88] hover:border-[#D8B4B4] hover:text-[#963A3A] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSlot ? 'Edit Time Slot' : 'Add Time Slot'}
        subtitle="Changes are reflected immediately in the frontend demo schedule."
      >

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
  <label
    htmlFor="slot-date"
    className="block text-sm font-medium text-[#253B35]"
  >
    Slot date
  </label>
  <input
    id="slot-date"
    type="date"
    required
    value={form.date}
    onChange={(e) =>
      setForm((f) => ({ ...f, date: e.target.value }))
    }
    className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
  />
</div>
          <div>
            <label htmlFor="slot-label" className="block text-sm font-medium text-[#253B35]">
              Display label
            </label>
            <input
              id="slot-label"
              type="text"
              required
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              placeholder="08:00 AM – 10:00 AM"
              className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="slot-start" className="block text-sm font-medium text-[#253B35]">
                Start time
              </label>
              <input
                id="slot-start"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="slot-end" className="block text-sm font-medium text-[#253B35]">
                End time
              </label>
              <input
                id="slot-end"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="slot-period" className="block text-sm font-medium text-[#253B35]">
                Period
              </label>
              <select
                id="slot-period"
                value={form.period}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    period: e.target.value as 'Morning' | 'Afternoon' | 'Evening',
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] bg-white px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
              >
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
            <div>
              <label htmlFor="slot-cap" className="block text-sm font-medium text-[#253B35]">
                Slot capacity
              </label>
              <input
                id="slot-cap"
                type="number"
                min={1}
                max={30}
                value={form.capacity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, capacity: Number(e.target.value) || 1 }))
                }
                className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#164E42] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="slot-block" className="block text-sm font-medium text-[#253B35]">
              Hostel block scope
            </label>
            <select
              id="slot-block"
              value={form.hostelBlock}
              onChange={(e) => setForm((f) => ({ ...f, hostelBlock: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] bg-white px-3.5 py-2.5 text-sm focus:border-[#164E42] focus:outline-none"
            >
              <option value="All Blocks">All Blocks</option>
              {HOSTEL_BLOCKS.map((block) => (
                <option key={block} value={block}>
                  {block}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#253B35] cursor-pointer">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))}
              className="h-4 w-4 accent-[#164E42]"
            />
            <span>Available for student reservations</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E5E9E3] pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-[#DCE1DA] px-4 py-2 text-sm font-medium text-[#526861] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#164E42] px-5 py-2 text-sm font-semibold text-white hover:bg-[#103C33] cursor-pointer"
            >
              {editingSlot ? 'Save Changes' : 'Create Slot'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
