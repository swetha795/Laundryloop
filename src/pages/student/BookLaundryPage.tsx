import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  QrCode,
  Route,
  CheckCircle2,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT, SERVICE_OPTIONS } from '../../data/mockData';
import type { Booking, LaundryServiceType } from '../../types';
import {
  HOSTEL_BLOCKS,
  HOSTEL_FLOORS,
  formatWeekdayDate,
  getFloorFromRoom,
  getRoomsForBlockAndFloor,
  getTodayISO,
} from '../../utils/formatters';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookLaundryPage() {
  const { slots, createBooking, currentUser } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;
  const todayISO = getTodayISO();
  const todayDate = useMemo(() => new Date(), []);

  const initialBlock = HOSTEL_BLOCKS.includes(profile.hostelBlock || '')
    ? (profile.hostelBlock as string)
    : '';
  const inferredFloor = profile.floor || getFloorFromRoom(profile.roomNumber);
  const initialFloor = HOSTEL_FLOORS.includes(inferredFloor) ? inferredFloor : '';
  const initialRooms = getRoomsForBlockAndFloor(initialBlock, initialFloor);
  const initialRoom =
    profile.roomNumber && initialRooms.includes(profile.roomNumber)
      ? profile.roomNumber
      : '';

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const [selectedSlotId, setSelectedSlotId] = useState('');

const dateSlots = useMemo(
  () => slots.filter((slot) => slot.date === selectedDate),
  [slots, selectedDate]
);


  const [serviceType, setServiceType] = useState<LaundryServiceType>('Standard Wash & Fold');
  const [bagCount, setBagCount] = useState(1);
  const [hostelBlock, setHostelBlock] = useState(initialBlock);
  const [floor, setFloor] = useState(initialFloor);
  const [roomNumber, setRoomNumber] = useState(initialRoom);
  const [locationErrors, setLocationErrors] = useState<{
    hostelBlock?: string;
    floor?: string;
    roomNumber?: string;
  }>({});
  const [notes, setNotes] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableRooms = useMemo(
    () => getRoomsForBlockAndFloor(hostelBlock, floor),
    [hostelBlock, floor]
  );

  const handleBlockChange = (nextBlock: string) => {
    setHostelBlock(nextBlock);
    setRoomNumber('');
    setLocationErrors((prev) => ({
      ...prev,
      hostelBlock: undefined,
      roomNumber: undefined,
    }));
  };

  const handleFloorChange = (nextFloor: string) => {
    setFloor(nextFloor);
    setRoomNumber('');
    setLocationErrors((prev) => ({
      ...prev,
      floor: undefined,
      roomNumber: undefined,
    }));
  };

  const handleRoomChange = (nextRoom: string) => {
    setRoomNumber(nextRoom);
    setLocationErrors((prev) => ({ ...prev, roomNumber: undefined }));
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; past: boolean } | null> = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      const m = String(viewMonth + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const iso = `${viewYear}-${m}-${dayStr}`;
      cells.push({ iso, day: d, past: iso < todayISO });
    }
    return cells;
  }, [viewYear, viewMonth, todayISO]);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const selectedSlot = dateSlots.find((s) => s.id === selectedSlotId) || null;
  useEffect(() => {
  const firstOpenSlot = dateSlots.find(
    (slot) => slot.available && slot.bookedCount < slot.capacity
  );

  setSelectedSlotId(firstOpenSlot?.id || '');
}, [selectedDate, dateSlots]);
  const selectedService = SERVICE_OPTIONS.find((s) => s.id === serviceType)!;
  const estimatedWeight = (bagCount * 2.8).toFixed(1);
  const estimatedWaterSaved = bagCount * selectedService.waterSavedPerBagLiters;

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

 const handleConfirm = async () => {
  if (!selectedSlotId || isSubmitting) return;

  const nextErrors: {
    hostelBlock?: string;
    floor?: string;
    roomNumber?: string;
  } = {};

  if (!hostelBlock) nextErrors.hostelBlock = 'Please select a hostel block.';
  if (!floor) nextErrors.floor = 'Please select a floor.';
  if (!roomNumber) nextErrors.roomNumber = 'Please select a room number.';

  if (Object.keys(nextErrors).length > 0) {
    setLocationErrors(nextErrors);
    return;
  }

  setIsSubmitting(true);

  try {
    const created = await createBooking({
      date: selectedDate,
      slotId: selectedSlotId,
      serviceType,
      bagCount,
      hostelBlock,
      floor,
      roomNumber,
      specialInstructions: notes,
    });

    if (created) {
      setConfirmedBooking(created);
    }
  } finally {
    setIsSubmitting(false);
  }
};

  if (confirmedBooking) {
    return (
      <DashboardLayout role="student" pageTitle="Booking Confirmed" sectionLabel="Book Laundry">
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#DCE1DA] bg-white p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6EFEC] text-[#164E42]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#164E42] sm:text-3xl">
              Your laundry slot is reserved
            </h2>
            <p className="mt-2 max-w-lg text-sm text-[#526861]">
              Your booking has been saved successfully. Show this booking QR at the {confirmedBooking.hostelBlock} drop-off desk.
            </p>
          </div>

          <div className="mt-8 grid gap-6 rounded-2xl border border-[#E5E9E3] bg-[#F6F6F0] p-6 sm:grid-cols-12 sm:items-center">
            <div className="flex justify-center sm:col-span-4">
              <div className="rounded-2xl bg-white p-4 border border-[#DCE1DA]">
                <QRCodeCanvas
                  value={JSON.stringify({
                    bookingId: confirmedBooking.id,
                    block: confirmedBooking.hostelBlock,
                    slot: confirmedBooking.slotLabel,
                  
                  })}
                  size={132}
                  fgColor="#164E42"
                />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm sm:col-span-8">
              <div>
                <dt className="text-xs text-[#526861]">Booking ID</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#164E42]">
                  {confirmedBooking.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Date</dt>
                <dd className="mt-0.5 font-medium text-[#253B35]">
                  {formatWeekdayDate(confirmedBooking.date)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Time Slot</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-[#253B35]">
                  {confirmedBooking.slotLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#526861]">Service &amp; Load</dt>
                <dd className="mt-0.5 font-medium text-[#253B35]">
                  {confirmedBooking.bagCount} bag(s) · ~{confirmedBooking.estimatedWeightKg} kg
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#526861]">Hostel Location</dt>
                <dd className="mt-0.5 font-medium text-[#253B35]">
                  {confirmedBooking.hostelBlock}
                  {confirmedBooking.floor ? ` · ${confirmedBooking.floor}` : ''} · Room{' '}
                  <span className="font-mono">{confirmedBooking.roomNumber}</span>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#526861]">Cycle</dt>
                <dd className="mt-0.5 font-medium text-[#253B35]">
                  {confirmedBooking.serviceType}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/student/tracking"
              className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors"
            >
              <Route className="h-4 w-4" />
              <span>Track This Load</span>
            </Link>
            <Link
              to="/student/qr"
              className="inline-flex items-center gap-2 rounded-xl border border-[#C8D0C5] bg-white px-5 py-3 text-sm font-semibold text-[#253B35] hover:border-[#164E42] transition-colors"
            >
              <QrCode className="h-4 w-4" />
              <span>Open QR Pass</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setNotes('');
                setBagCount(1);
              }}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[#164E42] hover:bg-[#E8E8D8] transition-colors cursor-pointer"
            >
              Book Another Slot
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="student" pageTitle="Smart Laundry Booking" sectionLabel="Book Laundry">
      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left selection flow */}
        <div className="space-y-6 xl:col-span-8">
          {/* 1. Interactive Calendar */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#4E806E]">Step 1</p>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-[#253B35]">
                  Choose a preferred date
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE1DA] text-[#253B35] hover:bg-[#F6F6F0] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-32 text-center text-sm font-semibold text-[#253B35]">
                  {monthTitle}
                </span>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE1DA] text-[#253B35] hover:bg-[#F6F6F0] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-[#526861]">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1.5">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell, index) => {
                if (!cell) return <div key={`empty-${index}`} />;
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === todayISO;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cell.past}
                    onClick={() => setSelectedDate(cell.iso)}
                    className={`flex h-11 flex-col items-center justify-center rounded-xl text-sm font-medium tabular-nums transition-colors ${
                      cell.past
                        ? 'text-[#B3BEB8] cursor-not-allowed'
                        : isSelected
                          ? 'bg-[#164E42] text-white cursor-pointer'
                          : isToday
                            ? 'border border-[#75A995] bg-[#EDF3F0] text-[#164E42] hover:bg-[#DCEAE4] cursor-pointer'
                            : 'text-[#253B35] hover:bg-[#F1F2EC] cursor-pointer'
                    }`}
                  >
                    <span>{cell.day}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Time Slots */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
            <p className="text-xs font-medium text-[#4E806E]">Step 2</p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#253B35]">
              Select an available time slot
            </h2>
            <p className="mt-1 text-xs text-[#526861]">
              Full or paused slots cannot be selected in the booking demo.
            </p>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {dateSlots.map((slot) => {
                const remaining = Math.max(0, slot.capacity - slot.bookedCount);
                const pct = Math.min(100, Math.round((slot.bookedCount / slot.capacity) * 100));
                const unavailable = !slot.available || remaining === 0;
                const isSelected = slot.id === selectedSlotId && !unavailable;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={unavailable}
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      unavailable
                        ? 'border-[#E5E9E3] bg-[#F7F7F2] opacity-65 cursor-not-allowed'
                        : isSelected
                          ? 'border-[#164E42] bg-[#E6EFEC]/60 cursor-pointer'
                          : 'border-[#DCE1DA] bg-white hover:border-[#75A995] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#253B35] tabular-nums">
                          {slot.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#526861]">
                          {slot.period} · {slot.hostelBlock}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap ${
                          unavailable ? 'text-[#963A3A]' : 'text-[#164E42]'
                        }`}
                      >
                        {!slot.available
                          ? 'Unavailable'
                          : remaining === 0
                            ? 'Full'
                            : `${remaining}/${slot.capacity} open`}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E8D8]">
                      <div
                        className={`h-full rounded-full ${
                          unavailable
                            ? 'bg-[#C8D0C5]'
                            : pct >= 75
                              ? 'bg-[#F2B880]'
                              : 'bg-[#75A995]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Service Selection + Bag Count */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
            <p className="text-xs font-medium text-[#4E806E]">Step 3</p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#253B35]">
              Service type &amp; laundry bags
            </h2>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {SERVICE_OPTIONS.map((service) => {
                const active = service.id === serviceType;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setServiceType(service.id)}
                    className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#164E42] bg-[#E6EFEC]/60'
                        : 'border-[#DCE1DA] bg-white hover:border-[#75A995]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-sm font-semibold text-[#253B35]">
                        {service.shortTitle}
                      </p>
                      <span className="font-mono text-xs text-[#4E806E] whitespace-nowrap">
                        {service.durationLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#526861]">
                      {service.description}
                    </p>
                    <p className="mt-2.5 text-[11px] font-medium text-[#164E42]">
                      {service.ecoTag} · ~{service.waterSavedPerBagLiters} L illustrative savings/bag
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid gap-5 border-t border-[#E5E9E3] pt-6 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-[#253B35]">Number of laundry bags</p>
                <p className="mt-0.5 text-xs text-[#526861]">Up to 5 bags (~2.8 kg average each)</p>
                <div className="mt-3 inline-flex items-center gap-4 rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setBagCount((c) => Math.max(1, c - 1))}
                    aria-label="Decrease bag count"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#DCE1DA] text-[#253B35] hover:border-[#164E42] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-mono text-lg font-semibold text-[#253B35] tabular-nums">
                    {bagCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBagCount((c) => Math.min(5, c + 1))}
                    aria-label="Increase bag count"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#DCE1DA] text-[#253B35] hover:border-[#164E42] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="care-notes" className="block text-sm font-medium text-[#253B35]">
                  Care instructions (optional)
                </label>
                <textarea
                  id="care-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., keep whites separate, skip fabric softener"
                  className="mt-2 w-full rounded-xl border border-[#DCE1DA] bg-white px-3.5 py-2 text-sm text-[#253B35] placeholder:text-[#869790] focus:border-[#164E42] focus:outline-none resize-none"
                />
              </div>
            </div>
          </section>

          {/* 4. Hostel Location Selection */}
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
            <p className="text-xs font-medium text-[#4E806E]">Step 4</p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-[#253B35]">
              Hostel location
            </h2>
            <p className="mt-1 text-xs text-[#526861]">
              All three fields are required. Room numbers update automatically based on the
              selected block and floor.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="booking-hostel-block"
                  className="block text-sm font-medium text-[#253B35]"
                >
                  Hostel Block <span className="text-[#963A3A]" aria-hidden="true">*</span>
                </label>
                <select
                  id="booking-hostel-block"
                  required
                  value={hostelBlock}
                  onChange={(e) => handleBlockChange(e.target.value)}
                  aria-invalid={Boolean(locationErrors.hostelBlock)}
                  className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#253B35] transition-colors focus:border-[#164E42] focus:outline-none ${
                    locationErrors.hostelBlock ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                  }`}
                >
                  <option value="">Select block</option>
                  {HOSTEL_BLOCKS.map((block) => (
                    <option key={block} value={block}>
                      {block}
                    </option>
                  ))}
                </select>
                {locationErrors.hostelBlock && (
                  <p className="mt-1 text-xs text-[#963A3A]">{locationErrors.hostelBlock}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-floor"
                  className="block text-sm font-medium text-[#253B35]"
                >
                  Floor <span className="text-[#963A3A]" aria-hidden="true">*</span>
                </label>
                <select
                  id="booking-floor"
                  required
                  value={floor}
                  onChange={(e) => handleFloorChange(e.target.value)}
                  aria-invalid={Boolean(locationErrors.floor)}
                  className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#253B35] transition-colors focus:border-[#164E42] focus:outline-none ${
                    locationErrors.floor ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                  }`}
                >
                  <option value="">Select floor</option>
                  {HOSTEL_FLOORS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {locationErrors.floor && (
                  <p className="mt-1 text-xs text-[#963A3A]">{locationErrors.floor}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-room-number"
                  className="block text-sm font-medium text-[#253B35]"
                >
                  Room Number <span className="text-[#963A3A]" aria-hidden="true">*</span>
                </label>
                <select
                  id="booking-room-number"
                  required
                  disabled={!hostelBlock || !floor}
                  value={roomNumber}
                  onChange={(e) => handleRoomChange(e.target.value)}
                  aria-invalid={Boolean(locationErrors.roomNumber)}
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#253B35] font-mono transition-colors focus:border-[#164E42] focus:outline-none disabled:bg-[#F6F6F0] disabled:text-[#7D8F88] disabled:cursor-not-allowed ${
                    locationErrors.roomNumber
                      ? 'border-[#963A3A] bg-white'
                      : 'border-[#DCE1DA] bg-white'
                  }`}
                >
                  <option value="">
                    {!hostelBlock || !floor ? 'Choose block & floor first' : 'Select room'}
                  </option>
                  {availableRooms.map((room) => (
                    <option key={room} value={room}>
                      {room}
                    </option>
                  ))}
                </select>
                {locationErrors.roomNumber && (
                  <p className="mt-1 text-xs text-[#963A3A]">{locationErrors.roomNumber}</p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Booking Summary */}
        <aside className="xl:col-span-4 xl:sticky xl:top-24">
          <div className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#164E42]">
                <CalendarCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#253B35]">
                  Booking Summary
                </h2>
                <p className="text-xs text-[#526861]">Review before confirming</p>
              </div>
            </div>

            <dl className="mt-6 space-y-3.5 border-t border-[#E5E9E3] pt-5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#526861]">Selected date</dt>
                <dd className="font-medium text-[#253B35] tabular-nums">
                  {formatWeekdayDate(selectedDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#526861]">Time window</dt>
                <dd className="font-mono text-xs font-medium text-[#253B35] tabular-nums">
                  {selectedSlot ? selectedSlot.label : 'None selected'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#526861]">Service</dt>
                <dd className="font-medium text-[#253B35] text-right">{serviceType}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#526861]">Laundry bags</dt>
                <dd className="font-mono font-medium text-[#253B35] tabular-nums">
                  {bagCount} (~{estimatedWeight} kg)
                </dd>
              </div>
              <div className="border-t border-[#E5E9E3] pt-3.5 space-y-2">
                <p className="text-xs font-medium text-[#4E806E]">Hostel Location</p>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#526861]">Block</dt>
                  <dd className="font-medium text-[#253B35] text-right">
                    {hostelBlock || 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#526861]">Floor</dt>
                  <dd className="font-medium text-[#253B35] text-right">
                    {floor || 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#526861]">Room</dt>
                  <dd className="font-mono font-medium text-[#253B35] tabular-nums text-right">
                    {roomNumber || 'Not selected'}
                  </dd>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[#E5E9E3] pt-3.5">
                <dt className="text-[#526861]">Illustrative water saved</dt>
                <dd className="font-mono font-semibold text-[#164E42] tabular-nums">
                  ~{estimatedWaterSaved} L
                </dd>
              </div>
            </dl>
            <button
  type="button"
  disabled={
    isSubmitting ||
    !selectedSlot ||
    !selectedSlot.available ||
    selectedSlot.bookedCount >= selectedSlot.capacity ||
    !hostelBlock ||
    !floor ||
    !roomNumber
  }
  onClick={handleConfirm}
  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#103C33] disabled:bg-[#B7C4BC] disabled:cursor-not-allowed cursor-pointer"
>
  <span>{isSubmitting ? 'Booking...' : 'Confirm Booking'}</span>
</button>

            {(!hostelBlock || !floor || !roomNumber) && (
              <p className="mt-2 text-center text-xs text-[#9C5B1B]">
                Select Hostel Block, Floor, and Room Number to confirm.
              </p>
            )}

            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#6A7D76]">
              Demo booking updates local React state and slot counts instantly. Ready for
              POST /api/bookings integration.
            </p>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
