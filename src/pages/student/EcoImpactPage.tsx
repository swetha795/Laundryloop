import { Droplets, Leaf, Repeat2, Zap } from 'lucide-react';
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
import { StatCard } from '../../components/StatCard';
import { BLOCK_ECO_COMPARISON, ECO_MONTHLY_DATA } from '../../data/mockData';
import { useApp } from '../../hooks/useApp';

export function EcoImpactPage() {
  const { bookings } = useApp();
  const extraWater = bookings.reduce((sum, b) => sum + b.ecoWaterSavedLiters, 0);
  const totalWaterLiters = 2990 + extraWater;

  return (
    <DashboardLayout role="student" pageTitle="Eco Impact Dashboard" sectionLabel="Eco Impact">
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DCE1DA] bg-[#EDF3F0] px-5 py-3.5 text-xs leading-relaxed text-[#253B35]">
          All sustainability figures below are{' '}
          <span className="font-semibold">illustrative sample estimates</span> for frontend
          demonstration and do not represent metered hostel water or energy measurements.
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Estimated Water Saved"
            value={`${totalWaterLiters.toLocaleString()} L`}
            helper="Cumulative illustrative estimate"
            icon={Droplets}
            tone="forest"
          />
          <StatCard
            label="Cold-Wash Adoption"
            value="79%"
            helper="Illustrative December share"
            icon={Leaf}
            tone="sage"
          />
          <StatCard
            label="Est. Heating Energy Saved"
            value="42 kWh"
            helper="From cold & 30°C cycles"
            icon={Zap}
            tone="peach"
          />
          <StatCard
            label="Monthly Activity"
            value="25 loads"
            helper="Sample semester peak month"
            icon={Repeat2}
            tone="ivory"
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-7">
            <div className="mb-5">
              <h2 className="font-display text-base font-semibold text-[#253B35]">
                Illustrative Water Savings Trend (Liters)
              </h2>
              <p className="text-xs text-[#526861]">Six-month sample residential profile</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ECO_MONTHLY_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ecoWaterFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#164E42" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#164E42" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DCE1DA',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="waterSavedL"
                    name="Est. Liters Saved"
                    stroke="#164E42"
                    strokeWidth={2.4}
                    fillOpacity={1}
                    fill="url(#ecoWaterFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE1DA] bg-white p-6 lg:col-span-5">
            <div className="mb-5">
              <h2 className="font-display text-base font-semibold text-[#253B35]">
                Hostel Block Comparison
              </h2>
              <p className="text-xs text-[#526861]">Illustrative water conserved by block (L)</p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BLOCK_ECO_COMPARISON} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E3" vertical={false} />
                  <XAxis dataKey="block" tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#526861', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DCE1DA',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="waterSavedL"
                    name="Est. Liters Saved"
                    fill="#75A995"
                    radius={[8, 8, 0, 0]}
                    barSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Run full, balanced bags',
              body: 'Combining light loads reduces repeat spin cycles and helps machines run efficiently across busy weekends.',
            },
            {
              title: 'Choose cold wash for daily wear',
              body: 'Delicate Cold Cycle keeps cotton colors crisp while trimming estimated water heating demand.',
            },
            {
              title: 'Book off-peak midday slots',
              body: 'Midday slots avoid evening rush queues and allow natural courtyard airflow drying when available.',
            },
          ].map((tip) => (
            <div
              key={tip.title}
              className="rounded-2xl border border-[#DCE1DA] bg-white p-6"
            >
              <h3 className="font-display text-base font-semibold text-[#164E42]">
                {tip.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526861]">{tip.body}</p>
            </div>
          ))}
        </section>
      </div>
    </DashboardLayout>
  );
}
