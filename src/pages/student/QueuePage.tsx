import { Clock, ListOrdered, Play, Users, WashingMachine } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusText } from '../../components/StatusText';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';
import { getNextStage } from '../../utils/formatters';

export function QueuePage() {
  const { bookings, currentUser, advanceBookingStage } = useApp();
  const profile = currentUser?.role === 'student' ? currentUser : DEMO_STUDENT;

  const activeQueue = bookings.filter(
    (b) => b.status === 'In Progress' || b.status === 'Confirmed' || b.status === 'Pending'
  );
  const myIndex = activeQueue.findIndex(
    (b) => b.studentId === profile.id || b.registerNumber === profile.registerNumber
  );
  const myPosition = myIndex >= 0 ? myIndex + 1 : 0;
  const studentsAhead = myIndex >= 0 ? myIndex : activeQueue.length;
  const estimatedWaitMins = Math.max(0, studentsAhead * 22);
  const myActiveLoad = myIndex >= 0 ? activeQueue[myIndex] : null;

  return (
    <DashboardLayout role="student" pageTitle="Smart Laundry Queue" sectionLabel="Smart Queue">
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DCE1DA] bg-[#FBF0E4]/70 px-5 py-3.5 text-xs leading-relaxed text-[#6E4419]">
          Queue positions and wait-time estimates shown here are{' '}
          <span className="font-semibold">illustrative frontend sample data</span> for
          demonstration purposes, not live machine sensor telemetry.
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Current Queue Position"
            value={myPosition > 0 ? `#${myPosition}` : 'Not queued'}
            helper={myActiveLoad ? `Booking ${myActiveLoad.id}` : 'Book a slot to join'}
            icon={ListOrdered}
            tone="forest"
          />
          <StatCard
            label="Students Waiting / Active"
            value={activeQueue.length}
            helper="Across all residence blocks"
            icon={Users}
            tone="sage"
          />
          <StatCard
            label="Estimated Wait Duration"
            value={estimatedWaitMins === 0 ? 'Active now' : `~${estimatedWaitMins} min`}
            helper="Illustrative estimate (~22 min/slot)"
            icon={Clock}
            tone="peach"
          />
          <StatCard
            label="Current Stage"
            value={myActiveLoad ? myActiveLoad.trackingStage : 'Standing by'}
            helper={myActiveLoad?.machineAssigned || 'No machine assigned yet'}
            icon={WashingMachine}
            tone="ivory"
          />
        </section>

        {/* Active Processing Bays */}
        <section className="rounded-2xl border border-[#DCE1DA] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E9E3] px-6 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#253B35]">
                Active Residence Queue
              </h2>
              <p className="text-xs text-[#526861]">
                Ordered by active processing stage and reservation sequence
              </p>
            </div>
            {myActiveLoad && getNextStage(myActiveLoad.trackingStage) && (
              <button
                type="button"
                onClick={() => advanceBookingStage(myActiveLoad.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2 text-xs font-semibold text-white hover:bg-[#103C33] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Advance My Demo Stage</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E3] text-xs font-medium text-[#526861]">
                  <th className="px-6 py-3">Pos</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Resident</th>
                  <th className="px-4 py-3">Block</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3 text-right">Bags</th>
                  <th className="px-6 py-3">Queue Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EC]">
                {activeQueue.map((item, idx) => {
                  const isMine =
                    item.studentId === profile.id || item.registerNumber === profile.registerNumber;
                  const initials = item.studentName
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .toUpperCase();
                  return (
                    <tr
                      key={item.id}
                      className={isMine ? 'bg-[#E6EFEC]/45' : 'hover:bg-[#F9F9F5]'}
                    >
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#164E42] tabular-nums">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#253B35] tabular-nums whitespace-nowrap">
                        {item.id}
                      </td>
                      <td className="px-4 py-3.5 text-[#253B35] whitespace-nowrap">
                        {isMine ? (
                          <span className="font-semibold">You ({initials})</span>
                        ) : (
                          <span>Resident {initials}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[#526861] whitespace-nowrap">
                        {item.hostelBlock}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#253B35] whitespace-nowrap">
                        {item.trackingStage}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#253B35]">
                        {item.bagCount}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusText status={item.status} compact />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
