import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Leaf,
  ListOrdered,
  QrCode,
  Route,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { ImageWithFallback } from '../../components/ImageWithFallback';

const STEPS = [
  {
    number: '01',
    title: 'Reserve a quiet window',
    description:
      'Pick a date, hostel time slot, and service type with live bay capacity indicators before leaving your room.',
  },
  {
    number: '02',
    title: 'Drop off with QR check-in',
    description:
      'Display your generated LaundryLoop QR card at the residence counter for quick, paper-free bag handoff.',
  },
  {
    number: '03',
    title: 'Follow every wash stage',
    description:
      'Track each load cleanly from collection and washing through drying, folding, and shelf pickup.',
  },
  {
    number: '04',
    title: 'Collect right on time',
    description:
      'Receive pickup reminders the moment garments are ready and review your monthly water-saving summary.',
  },
];

const BENEFITS = [
  {
    title: 'Zero hallway queues',
    detail: 'Stop carrying heavy laundry bags downstairs only to find every machine occupied.',
  },
  {
    title: 'Transparent stage visibility',
    detail: 'Know whether your clothes are washing, drying, or resting on the pickup rack.',
  },
  {
    title: 'Schedule around lectures',
    detail: 'Book early morning or evening windows that fit labs, classes, and weekend plans.',
  },
  {
    title: 'Clearer warden coordination',
    detail: 'Staff can manage block slots, pause maintenance bays, and review daily demand effortlessly.',
  },
];

export function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#4E806E]">
              Smart Laundry. Seamless Living.
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-bold leading-[1.06] tracking-tight text-[#164E42]">
              Calm, predictable laundry days for hostel life.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#526861] sm:text-lg">
              LaundryLoop helps residence hall students book open washing slots, follow
              every load from drop-off to pickup, check in with QR cards, and keep shared
              machines moving smoothly.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#103C33] whitespace-nowrap"
              >
                <span>Create Student Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-[#C8D0C5] bg-white px-6 py-3.5 text-sm font-semibold text-[#253B35] transition-colors hover:border-[#164E42] hover:bg-[#F6F6F0] whitespace-nowrap"
              >
                <span>Explore Student Demo</span>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#526861]">
              <span>4 residence blocks</span>
              <span aria-hidden="true">·</span>
              <span>Separate student and admin consoles</span>
              <span aria-hidden="true">·</span>
              <Link to="/admin/login" className="font-medium text-[#164E42] hover:underline">
                Open Admin Login
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-3xl border border-[#DCE1DA] bg-[#E8E8D8]">
              <ImageWithFallback
                src="/src/assets/images/hero_laundry_studio_1798083079138.jpg"
                alt="Sunlit modern university hostel laundry room with deep forest green washing machines and pale oak folding counter"
                className="h-full w-full object-cover"
                fallbackTitle="LaundryLoop Residence Lounge"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero */}
        <div className="mt-12 grid grid-cols-2 gap-6 rounded-2xl border border-[#DCE1DA] bg-white p-6 md:grid-cols-4 lg:p-8">
          <div>
            <p className="font-display text-3xl font-bold text-[#164E42] tabular-nums">6</p>
            <p className="mt-1 text-sm text-[#526861]">Daily time windows per block</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#164E42] tabular-nums">6-stage</p>
            <p className="mt-1 text-sm text-[#526861]">Live journey tracking flow</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#164E42] tabular-nums">QR</p>
            <p className="mt-1 text-sm text-[#526861]">Quick drop-off booking cards</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#164E42] tabular-nums">~26 L</p>
            <p className="mt-1 text-sm text-[#526861]">Illustrative water saved per cold bag</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[#DCE1DA] bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4E806E]">How it works</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#164E42] sm:text-4xl">
              From laundry bag to folded shelf in four simple steps
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="flex flex-col border-t border-[#DCE1DA] pt-6"
              >
                <span className="font-mono text-sm font-semibold text-[#4E806E] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#253B35]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526861]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric Capabilities Showcase */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4E806E]">Key capabilities</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#164E42] sm:text-4xl">
              Everything students and hostel teams need in one calm workspace
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {/* Marquee Card spanning 2 cols */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#164E42] p-8 text-white lg:col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div className="max-w-lg">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 text-[#F2B880]">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    Interactive Smart Booking & Live Queue
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#D7E6DF] sm:text-base">
                    Browse dates on an interactive calendar, view remaining slot capacity
                    before reserving, pick wash preferences, and monitor your place in the
                    hostel laundry queue with clear stage progression.
                  </p>
                </div>
              </div>
              <div className="mt-8 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3 text-sm">
                <div>
                  <p className="font-semibold text-white">Capacity guardrails</p>
                  <p className="mt-1 text-xs text-[#C4DBD1]">Blocks full or paused slots automatically</p>
                </div>
                <div>
                  <p className="font-semibold text-white">Bag & weight estimates</p>
                  <p className="mt-1 text-xs text-[#C4DBD1]">Up to 5 bags with care instructions</p>
                </div>
                <div>
                  <p className="font-semibold text-white">Illustrative wait view</p>
                  <p className="mt-1 text-xs text-[#C4DBD1]">Transparent queue order per cycle</p>
                </div>
              </div>
            </div>

            {/* Image spotlight card */}
            <div className="overflow-hidden rounded-3xl border border-[#DCE1DA] bg-white flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8E8D8]">
                <ImageWithFallback
                  src="/src/assets/images/feature_folded_linen_1798083083051.jpg"
                  alt="Freshly folded ivory, sage, and warm peach cotton laundry inside a woven basket"
                  className="h-full w-full object-cover"
                  fallbackTitle="Eco Cold-Wash Care"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#253B35]">
                    Eco Impact Dashboard
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#526861]">
                    Visualize cold-wash adoption and illustrative water-saving estimates
                    across residence blocks each month.
                  </p>
                </div>
              </div>
            </div>

            {/* Compact capability trio */}
            <div className="rounded-2xl border border-[#DCE1DA] bg-white p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3F0] text-[#164E42]">
                <QrCode className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#253B35]">
                QR Quick Check-In
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526861]">
                Every confirmed reservation generates a scannable QR card and interactive
                kiosk demo flow for fast drop-off verification.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE1DA] bg-white p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF0E4] text-[#9C5B1B]">
                <Route className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#253B35]">
                6-Stage Journey Tracker
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526861]">
                Follow progress from Booking Confirmed through Collection, Washing,
                Drying, Ready for Collection, and Completed.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE1DA] bg-white p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8E8D8] text-[#164E42]">
                <ListOrdered className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#253B35]">
                Warden Operations Console
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526861]">
                Dedicated admin portal to manage students, configure time slots, update
                booking statuses, post announcements, and export reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="border-t border-[#DCE1DA] bg-[#E8E8D8]/45 py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#4E806E]">Why residence halls switch</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#164E42] sm:text-4xl">
                Designed around daily student routines
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#526861]">
                Instead of crowded sign-up notebooks and guesswork trips to the laundry
                room, LaundryLoop gives every block one shared, calm schedule.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-white border border-[#DCE1DA] p-4">
                  <Users className="h-4.5 w-4.5 text-[#164E42]" />
                  <p className="mt-2.5 font-semibold text-[#253B35]">Student Portal</p>
                  <p className="mt-1 text-xs text-[#526861]">Booking, QR, tracking, eco stats</p>
                </div>
                <div className="rounded-2xl bg-white border border-[#DCE1DA] p-4">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#164E42]" />
                  <p className="mt-2.5 font-semibold text-[#253B35]">Admin Console</p>
                  <p className="mt-1 text-xs text-[#526861]">Slots, queue, students, reports</p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {BENEFITS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#DCE1DA] bg-white p-6"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#4E806E]" strokeWidth={2} />
                  <h3 className="mt-3.5 font-display text-lg font-semibold text-[#253B35]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#526861]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <div className="rounded-3xl bg-[#164E42] px-8 py-14 text-center text-white sm:px-14">
            <div className="mx-auto mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-[#F2B880]">
              <Leaf className="h-6 w-6" />
            </div>
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to try LaundryLoop with interactive demo data?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#D7E6DF] sm:text-base">
              Sign in as a student to book slots, track cycles, and generate QR codes — or
              open the warden console to manage blocks and view reports.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F2B880] px-6 py-3.5 text-sm font-semibold text-[#253B35] hover:bg-[#e9ac70] transition-colors whitespace-nowrap"
              >
                <span>Register as Student</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <span>Open Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
