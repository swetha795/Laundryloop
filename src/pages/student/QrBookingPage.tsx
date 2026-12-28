import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, QrCode, ScanLine, ArrowRight } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';
import { StatusText } from '../../components/StatusText';
import { formatWeekdayDate } from '../../utils/formatters';

export function QrBookingPage() {
  const { bookings, currentUser, advanceBookingStage, pushToast } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;

  const studentBookings = bookings.filter(
    (b) =>
      (b.studentId === profile.id || b.registerNumber === profile.registerNumber) &&
      b.status !== 'Cancelled'
  );
  const selectable = studentBookings.length > 0 ? studentBookings : bookings.filter((b) => b.status !== 'Cancelled');

  const [mode, setMode] = useState<'pass' | 'scan'>('pass');
  const [selectedId, setSelectedId] = useState(selectable[0]?.id || '');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  const active = selectable.find((b) => b.id === selectedId) || selectable[0];

  const handleDownload = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas || !active) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `LaundryLoop-${active.id}.png`;
    a.click();
    pushToast('QR card downloaded', `Saved pass for ${active.id}.`);
  };

  const handleSimulateScan = () => {
    if (!active) return;
    setScanResult(active.id);
    if (active.trackingStage === 'Booking Confirmed') {
      advanceBookingStage(active.id);
    } else {
      pushToast('Demo scan matched', `Verified ${active.id} in frontend demonstration mode.`, 'info');
    }
  };

  return (
    <DashboardLayout role="student" pageTitle="QR Quick Booking & Check-In" sectionLabel="QR Quick Check-In">
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DCE1DA] bg-[#FBF0E4]/70 px-5 py-3.5 text-xs leading-relaxed text-[#6E4419]">
          This QR interface is a{' '}
          <span className="font-semibold">frontend demonstration only</span>. Real
          cryptographic QR verification will connect to the separate Express.js &amp;
          MongoDB backend when deployed.
        </div>

        {/* Interactive mode tabs */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#DCE1DA] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setMode('pass');
              setScanResult(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'pass'
                ? 'bg-[#164E42] text-white'
                : 'text-[#526861] hover:text-[#253B35]'
            }`}
          >
            <QrCode className="h-4 w-4" />
            <span>My QR Booking Pass</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('scan')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'scan'
                ? 'bg-[#164E42] text-white'
                : 'text-[#526861] hover:text-[#253B35]'
            }`}
          >
            <ScanLine className="h-4 w-4" />
            <span>Kiosk Scanner Demo</span>
          </button>
        </div>

        {mode === 'pass' && active ? (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="rounded-3xl border border-[#DCE1DA] bg-white p-8 flex flex-col items-center text-center lg:col-span-5">
              <p className="text-xs font-medium text-[#4E806E]">LaundryLoop Express Pass</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#164E42] font-mono">
                {active.id}
              </h2>

              <div
                ref={qrWrapRef}
                className="mt-6 rounded-2xl border border-[#DCE1DA] bg-[#F6F6F0] p-6"
              >
                <QRCodeCanvas
                  value={JSON.stringify({
                    app: 'LaundryLoop',
                    bookingId: active.id,
                    student: active.registerNumber,
                    block: active.hostelBlock,
                    slot: active.slotLabel,
                    mode: 'frontend-demo',
                  })}
                  size={200}
                  fgColor="#164E42"
                  bgColor="#FFFFFF"
                />
              </div>

              <p className="mt-4 text-xs text-[#526861]">
                Show at the {active.hostelBlock} laundry counter for drop-off or pickup.
              </p>

              <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('scan')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#C8D0C5] bg-white px-4 py-2.5 text-sm font-semibold text-[#253B35] hover:border-[#164E42] transition-colors cursor-pointer"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>Test Scan</span>
                </button>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6">
                <label htmlFor="qr-booking-select" className="block text-sm font-semibold text-[#253B35]">
                  Switch booking pass
                </label>
                <select
                  id="qr-booking-select"
                  value={active.id}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-4 py-2.5 text-sm font-medium text-[#253B35] focus:border-[#164E42] focus:outline-none"
                >
                  {selectable.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} — {b.serviceType} ({formatWeekdayDate(b.date)})
                    </option>
                  ))}
                </select>

                <dl className="mt-6 grid gap-5 sm:grid-cols-2 text-sm border-t border-[#E5E9E3] pt-5">
                  <div>
                    <dt className="text-xs text-[#526861]">Resident</dt>
                    <dd className="mt-0.5 font-semibold text-[#253B35]">{active.studentName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#526861]">Register Number</dt>
                    <dd className="mt-0.5 font-mono text-[#253B35]">{active.registerNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#526861]">Hostel &amp; Room</dt>
                    <dd className="mt-0.5 text-[#253B35]">
                      {active.hostelBlock} · {active.roomNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#526861]">Booking Status</dt>
                    <dd className="mt-0.5">
                      <StatusText status={active.status} compact />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#526861]">Time Window</dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#253B35]">{active.slotLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#526861]">Laundry Quantity</dt>
                    <dd className="mt-0.5 text-[#253B35]">
                      {active.bagCount} bag(s) · ~{active.estimatedWeightKg} kg
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-3xl border border-[#DCE1DA] bg-white p-8 text-center">
            {scanResult ? (
              <div className="space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6EFEC] text-[#164E42]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#164E42]">
                  Demo Check-In Confirmed
                </h2>
                <p className="text-sm text-[#526861]">
                  Booking <span className="font-mono font-semibold text-[#253B35]">{scanResult}</span>{' '}
                  was recognized in the simulated kiosk viewfinder.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/student/tracking"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <span>Open Tracker</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setScanResult(null)}
                    className="rounded-xl border border-[#C8D0C5] px-5 py-2.5 text-sm font-semibold text-[#253B35] cursor-pointer"
                  >
                    Scan Again
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold text-[#253B35]">
                  Simulated Hostel Kiosk Scanner
                </h2>
                <p className="mt-1.5 text-sm text-[#526861]">
                  Preview how students verify their reservation when dropping off a bag at
                  the hostel desk.
                </p>

                <div className="relative mx-auto mt-6 flex h-64 w-64 items-center justify-center rounded-3xl border-2 border-dashed border-[#75A995] bg-[#F6F6F0]">
                  <div className="absolute top-4 left-4 h-7 w-7 border-t-3 border-l-3 border-[#164E42] rounded-tl-lg" />
                  <div className="absolute top-4 right-4 h-7 w-7 border-t-3 border-r-3 border-[#164E42] rounded-tr-lg" />
                  <div className="absolute bottom-4 left-4 h-7 w-7 border-b-3 border-l-3 border-[#164E42] rounded-bl-lg" />
                  <div className="absolute bottom-4 right-4 h-7 w-7 border-b-3 border-r-3 border-[#164E42] rounded-br-lg" />
                  <ScanLine className="h-16 w-16 text-[#164E42]/60" strokeWidth={1.3} />
                </div>

                <button
                  type="button"
                  onClick={handleSimulateScan}
                  disabled={!active}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-6 py-3 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>Simulate QR Check-In ({active?.id || 'None'})</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
