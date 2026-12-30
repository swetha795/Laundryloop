
import { useState } from 'react';
import { Download, QrCode, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../hooks/useApp';
import { StatusText } from '../../components/StatusText';
import { formatWeekdayDate } from '../../utils/formatters';
import { qrService } from '../../services/qrService';

type GeneratedQr = Awaited<ReturnType<typeof qrService.generate>>;

export function QrBookingPage() {
  const { bookings, currentUser, pushToast } = useApp();

  const studentBookings = bookings.filter(
    (b) =>
      currentUser?.role === 'student' &&
      (b.studentId === currentUser.id ||
        b.registerNumber === currentUser.registerNumber) &&
      b.status !== 'Cancelled'
  );

  const [selectedId, setSelectedId] = useState(
    studentBookings[0]?.id || ''
  );
  const [qrPass, setQrPass] = useState<GeneratedQr | null>(null);
  const [loading, setLoading] = useState(false);

  const active =
    studentBookings.find((b) => b.id === selectedId) ||
    studentBookings[0];

  const handleGenerateQr = async () => {
    if (!active) return;

    setLoading(true);
    setQrPass(null);

    try {
      const result = await qrService.generate(active.id);
      setQrPass(result);
      pushToast('QR generated successfully', 'Your secure booking pass is ready.');
    } catch (error) {
      console.error('QR generation failed:', error);
      pushToast(
        'QR generation failed',
        'Check that your booking is confirmed or active, then try again.',
        'warning'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!qrPass || !active) return;

    const link = document.createElement('a');
    link.href = qrPass.qrCode;
    link.download = `LaundryLoop-${qrPass.bookingId}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    pushToast('QR downloaded', 'Your booking QR image has been saved.');
  };
   const handleCopyQrData = async () => {
    if (!qrPass) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(qrPass.verificationPayload)
      );
      pushToast('QR data copied', 'Paste it in Admin QR verification.');
    } catch {
      pushToast('Copy failed', 'Please try again.', 'warning');
    }
  };

  

  return (
    <DashboardLayout
      role="student"
      pageTitle="QR Booking Pass"
      sectionLabel="QR Check-In"
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DCE1DA] bg-[#EAF3EE] px-5 py-4 text-sm text-[#164E42]">
          Generate your secure booking QR code and show it at the laundry counter.
          Each QR code is time-limited and can only be verified once.
        </div>

        {studentBookings.length === 0 || !active ? (
          <div className="rounded-3xl border border-[#DCE1DA] bg-white p-10 text-center">
            <QrCode className="mx-auto h-12 w-12 text-[#75A995]" />
            <h2 className="mt-4 text-xl font-semibold text-[#164E42]">
              No bookings available
            </h2>
            <p className="mt-2 text-sm text-[#526861]">
              Create a booking first to generate your QR pass.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="rounded-3xl border border-[#DCE1DA] bg-white p-8 text-center lg:col-span-5">
              <p className="text-xs font-medium text-[#4E806E]">
                LaundryLoop Secure Pass
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#164E42]">
                Booking QR Code
              </h2>

              {qrPass ? (
                <>
                  <div className="mt-6 inline-block rounded-2xl border border-[#DCE1DA] bg-white p-4">
                    <img
                      src={qrPass.qrCode}
                      alt="Secure LaundryLoop booking QR code"
                      className="h-[250px] w-[250px]"
                    />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#164E42]">
                    {qrPass.bookingId}
                  </p>

                  <p className="mt-2 text-xs text-[#526861]">
                    Expires: {new Date(qrPass.qrExpiresAt).toLocaleString()}
                  </p>

                  <button
                    type="button"
                    onClick={handleDownload}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103C33]"
                  >
                    <Download className="h-4 w-4" />
                    Download QR
                  </button>
                  <button
  type="button"
  onClick={handleCopyQrData}
  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#164E42] px-4 py-3 text-sm font-semibold text-[#164E42] hover:bg-[#F1F5F2]"
>
  Copy QR Verification Data
</button>
                </>
              ) : (
                <>
                  <div className="mt-6 flex h-[250px] w-[250px] mx-auto items-center justify-center rounded-2xl border-2 border-dashed border-[#DCE1DA] bg-[#F6F6F0]">
                    <QrCode className="h-20 w-20 text-[#75A995]" />
                  </div>

                  <p className="mt-4 text-sm text-[#526861]">
                    Generate your secure QR code for this booking.
                  </p>

                  <button
                    type="button"
                    onClick={handleGenerateQr}
                    disabled={loading}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-4 py-3 text-sm font-semibold text-white hover:bg-[#103C33] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    {loading ? 'Generating...' : 'Generate Secure QR'}
                  </button>
                </>
              )}
            </div>

            <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-7">
              <label
                htmlFor="qr-booking-select"
                className="block text-sm font-semibold text-[#253B35]"
              >
                Select your booking
              </label>

              <select
                id="qr-booking-select"
                value={active.id}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setQrPass(null);
                }}
                className="mt-2 w-full rounded-xl border border-[#DCE1DA] bg-[#F6F6F0] px-4 py-3 text-sm"
              >
                {studentBookings.map((booking) => (
                  <option key={booking.id} value={booking.id}>
                    {booking.id} - {booking.serviceType} (
                    {formatWeekdayDate(booking.date)})
                  </option>
                ))}
              </select>

              <dl className="mt-6 grid gap-5 border-t border-[#E5E9E3] pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#526861]">Resident</dt>
                  <dd className="mt-1 font-semibold text-[#253B35]">
                    {active.studentName}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Register Number</dt>
                  <dd className="mt-1 text-[#253B35]">
                    {active.registerNumber}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Hostel & Room</dt>
                  <dd className="mt-1 text-[#253B35]">
                    {active.hostelBlock} - {active.roomNumber}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Booking Status</dt>
                  <dd className="mt-1">
                    <StatusText status={active.status} compact />
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Booking Date</dt>
                  <dd className="mt-1 text-[#253B35]">
                    {formatWeekdayDate(active.date)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Time Window</dt>
                  <dd className="mt-1 text-[#253B35]">
                    {active.slotLabel}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#526861]">Laundry Quantity</dt>
                  <dd className="mt-1 text-[#253B35]">
                    {active.bagCount} bag(s)
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

