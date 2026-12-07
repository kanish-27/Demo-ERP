import React from 'react';
import {
  Briefcase,
  Stethoscope,
  Plane,
  AlertCircle,
  Plus,
  Clock,
  ArrowRight,
  GitMerge,
  CheckCircle2,
  Inbox,
  Download,
} from 'lucide-react';
import { DECEMBER_CALENDAR, ROLE_MAP } from '../data/hrmsData';
import {
  canDownloadApprovedDocument,
  downloadApprovedDocument,
  getDocumentLabel,
} from '../utils/documentPdfExport';
import { StatusPill } from './TransferInspectorDrawer';

export default function DashboardView({
  activeRole,
  requests,
  onOpenApplyModal,
  onInspectRequest,
  onNavigate,
  onQuickApprove,
}) {
  const pendingForMe = requests.filter(
    (r) => r.status === 'In Review' && r.route[r.currentStepIndex] === activeRole.id
  );

  const isExecutiveOrManager =
    activeRole.id === 'L2_HOD' ||
    activeRole.id === 'L3_DEAN' ||
    activeRole.id === 'L4_PRINCIPAL_HR';

  const scopedTrackerRequests = isExecutiveOrManager
    ? requests.filter((r) => r.route.includes(activeRole.id))
    : requests;

  const inTransitCount = scopedTrackerRequests.filter((r) => r.status === 'In Review').length;

  const summaryCards = isExecutiveOrManager
    ? [
        {
          title: 'Pending At Your Level',
          value: `${pendingForMe.length} Ticket${pendingForMe.length === 1 ? '' : 's'}`,
          pct: Math.min(pendingForMe.length * 25, 100),
          color: 'bg-amber-600',
          icon: Inbox,
          iconBg: 'bg-amber-50 text-amber-700',
        },
        {
          title: 'Campus Attendance Today',
          value: activeRole.id === 'L2_HOD' ? '100% (CSE Dept)' : '97.2% (138 / 142)',
          pct: 97,
          color: 'bg-teal-600',
          icon: CheckCircle2,
          iconBg: 'bg-teal-50 text-teal-700',
        },
        {
          title: 'HOD Class Alterations',
          value: '100% Assigned',
          pct: 100,
          color: 'bg-sky-600',
          icon: Briefcase,
          iconBg: 'bg-sky-50 text-sky-700',
        },
        {
          title: 'Total Cleared Tickets',
          value: `${scopedTrackerRequests.filter((r) => r.status === 'Approved').length} Synced`,
          pct: 65,
          color: 'bg-indigo-600',
          icon: GitMerge,
          iconBg: 'bg-indigo-50 text-indigo-700',
        },
      ]
    : [
        {
          title: 'Casual Leave (CL)',
          value: '3 / 12 Days',
          pct: 25,
          color: 'bg-teal-600',
          icon: Briefcase,
          iconBg: 'bg-teal-50 text-teal-700',
        },
        {
          title: 'Loss of Pay (LOP)',
          value: '0 / 1 Day',
          pct: 0,
          color: 'bg-rose-600',
          icon: AlertCircle,
          iconBg: 'bg-rose-50 text-rose-700',
        },
        {
          title: 'Medical Leave (ML)',
          value: '0 / 3 Days',
          pct: 0,
          color: 'bg-sky-600',
          icon: Stethoscope,
          iconBg: 'bg-sky-50 text-sky-700',
        },
        {
          title: 'On Duty (OD)',
          value: '1 / 12 Days',
          pct: 8,
          color: 'bg-indigo-600',
          icon: Plane,
          iconBg: 'bg-indigo-50 text-indigo-700',
        },
      ];

  const calendarLegend = {
    present: 'bg-emerald-600 text-white',
    today: 'bg-teal-700 text-white ring-2 ring-teal-300',
    permission: 'bg-amber-100 text-amber-900 border border-amber-300',
    holiday: 'bg-sky-100 text-sky-800',
    'od-pending': 'bg-indigo-100 text-indigo-900 border border-indigo-300',
    'leave-pending': 'bg-amber-50 text-amber-900 border border-dashed border-amber-400',
    working: 'bg-[#FAF9F6] text-[#4A5457] border border-[#E5E2DC]',
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full mb-2">
            <span>{activeRole.shortLabel}</span>
            <span>·</span>
            <span>{activeRole.department}</span>
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-[#131B1E]">
            Good morning, {activeRole.name}
          </h1>
          <p className="text-sm text-[#5B6568] mt-1">
            {pendingForMe.length > 0
              ? `You have ${pendingForMe.length} incoming request${
                  pendingForMe.length > 1 ? 's' : ''
                } awaiting your review & level transfer.`
              : 'Weekly attendance, leave balances, and live multi-level approval tracking.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('blueprint')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-xs font-semibold text-[#131B1E] transition cursor-pointer"
          >
            <GitMerge className="w-3.5 h-3.5 text-teal-700" />
            View Level Flow
          </button>
          {!isExecutiveOrManager && (
            <>
              <button
                onClick={() => onOpenApplyModal('Leave')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Apply Leave / OD
              </button>
              <button
                onClick={() => onOpenApplyModal('Permission')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F1A1C] hover:bg-[#1E3135] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Apply Permission
              </button>
            </>
          )}
        </div>
      </div>

      {/* Role-Scoped Incoming Action Queue (Highlights Level Transfer for HOD/Dean/Peer/Principal) */}
      {pendingForMe.length > 0 && (
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Inbox className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-950">
                  Incoming Transfers Waiting at {activeRole.shortLabel} ({pendingForMe.length})
                </h2>
                <p className="text-xs text-amber-900/80">
                  Approve to automatically dispatch the packet to the next institutional level.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {pendingForMe.map((req) => {
              const nextRoleId = req.route[req.currentStepIndex + 1];
              const nextRole = nextRoleId ? ROLE_MAP[nextRoleId] : null;
              return (
                <div
                  key={req.id}
                  className="bg-white rounded-xl border border-amber-200/80 p-4 flex flex-col justify-between gap-3 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[11px] font-bold text-[#131B1E]">
                          {req.id}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800">
                          {req.subType}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-[#5B6568]">
                        {req.durationLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#323C3F] mt-2 line-clamp-2">{req.reason}</p>
                    <div className="text-[11px] text-[#6E777A] mt-1">
                      From: <strong>{ROLE_MAP[req.applicantId]?.name}</strong> · {req.fromDate}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F2EFE8]">
                    <button
                      onClick={() => onInspectRequest(req.id)}
                      className="text-xs font-semibold text-[#323C3F] hover:text-teal-800 cursor-pointer"
                    >
                      {activeRole.id === 'L2_HOD' && req.category === 'Leave'
                        ? 'Assign Substitute & Inspect →'
                        : 'Inspect Chain & Remarks →'}
                    </button>
                    <button
                      onClick={() =>
                        onQuickApprove(
                          req.id,
                          activeRole.id === 'L2_HOD' && req.category === 'Leave'
                            ? `HOD altered timetable: Assigned Prof. Divya Bharathi S (Assoc. Prof · CSE). Transferred to ${nextRole?.shortLabel}.`
                            : nextRole
                            ? `Cleared by ${activeRole.shortLabel}. Transferred to ${nextRole.shortLabel}.`
                            : `Final approval granted by ${activeRole.shortLabel}. Synced to HR.`,
                          activeRole.id === 'L2_HOD' && req.category === 'Leave'
                            ? 'Prof. Divya Bharathi S (Assoc. Prof · CSE)'
                            : undefined
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {activeRole.id === 'L2_HOD' && req.category === 'Leave'
                        ? `Alter Class & Forward → ${nextRole?.shortLabel}`
                        : nextRole
                        ? `Approve → ${nextRole.shortLabel}`
                        : 'Final Approve & Sync'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4 Quota Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-mono-code text-[11px] text-[#737C80]">AY 2026–27</span>
              </div>
              <div className="mt-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                  {card.title}
                </div>
                <div className="text-xl font-bold text-[#131B1E] mt-0.5">{card.value}</div>
                <div className="w-full h-1.5 rounded-full bg-[#EFECE4] mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${card.color}`}
                    style={{ width: `${Math.max(card.pct, 4)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Analytical Grid: Time Tracker, Active Day Calendar, Overall Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Time Tracker */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E2DC] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#131B1E]">Live Shift Tracker</h3>
              <p className="text-xs text-[#6E777A]">Biometric Check-in: 08:36 AM</p>
            </div>
            <span className="font-mono-code text-[11px] px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              FRI · ACTIVE
            </span>
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#EFECE4"
                  strokeWidth="10"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  strokeDashoffset={`${2 * Math.PI * 50 * 0.72}`}
                />
              </svg>
              <div className="absolute text-center">
                <div className="font-mono-code text-3xl font-bold text-[#131B1E]">01:40</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#6E777A] mt-1">
                  Working Time
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-3 border-t border-[#EEECE6]">
            <span className="text-[#6E777A] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              CSE Block Terminal #02
            </span>
            <button
              onClick={() => onNavigate('attendance')}
              className="font-semibold text-teal-700 hover:underline cursor-pointer"
            >
              Logs →
            </button>
          </div>
        </div>

        {/* Your Active Day Calendar */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E2DC] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#131B1E]">Your Active Day</h3>
              <p className="text-xs text-[#6E777A]">Dec 2026 Attendance Overlay</p>
            </div>
            <span className="font-mono-code text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-[#323C3F]">
              DEC 2026
            </span>
          </div>

          <div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-[#737C80] mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {/* Dec 1, 2026 is Tuesday -> 2 leading empty cells */}
              <div />
              <div />
              {DECEMBER_CALENDAR.map((d) => (
                <div
                  key={d.day}
                  title={`Dec ${d.day}: ${d.label}`}
                  className={`h-8 rounded-lg flex items-center justify-center text-xs font-semibold ${
                    calendarLegend[d.state]
                  }`}
                >
                  {d.day}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#5B6568] mt-4 pt-3 border-t border-[#EEECE6]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-600" /> Present (3)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Pending Req (3)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> Holiday (5)
            </span>
          </div>
        </div>

        {/* Overall Attendance Gauge */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E2DC] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#131B1E]">Overall Attendance</h3>
              <p className="text-xs text-[#6E777A]">Semester Reliability Index</p>
            </div>
            <span className="font-mono-code text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-[#323C3F]">
              Q4 · 2026
            </span>
          </div>

          <div className="my-4 flex flex-col items-center justify-center">
            <svg className="w-52 h-28" viewBox="0 0 200 110">
              <path
                d="M 20 95 A 80 80 0 0 1 180 95"
                fill="none"
                stroke="#EFECE4"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 20 95 A 80 80 0 0 1 177 83"
                fill="none"
                stroke="#0F766E"
                strokeWidth="16"
                strokeLinecap="round"
              />
            </svg>
            <div className="-mt-11 text-center">
              <div className="text-3xl font-extrabold text-[#131B1E]">97.4%</div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-teal-700 mt-0.5">
                Excellent Standing
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#EEECE6] text-center">
            <div>
              <div className="text-lg font-bold text-[#131B1E]">30</div>
              <div className="text-[10px] font-semibold uppercase text-[#6E777A]">Working</div>
            </div>
            <div>
              <div className="text-lg font-bold text-emerald-700">28</div>
              <div className="text-[10px] font-semibold uppercase text-[#6E777A]">Present</div>
            </div>
            <div>
              <div className="text-lg font-bold text-amber-700">1</div>
              <div className="text-[10px] font-semibold uppercase text-[#6E777A]">Reg. Fix</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Multi-Level Request Tracker Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#131B1E]">
              Live Workflow Tracker ({inTransitCount} Active Transfers)
            </h3>
            <p className="text-xs text-[#6E777A]">
              Click any ticket to watch its node-by-node traversal and transfer messages between levels.
            </p>
          </div>
          <button
            onClick={() => onNavigate('leaves')}
            className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            Open Full Leave Ledger →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3 px-5">Ticket ID</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Window</th>
                <th className="py-3 px-4">Traversal Progress</th>
                <th className="py-3 px-4">Current Holder</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {scopedTrackerRequests.slice(0, 6).map((req) => {
                const isDone = req.status === 'Approved' || req.status === 'Rejected';
                const holder = !isDone ? ROLE_MAP[req.route[req.currentStepIndex]] : null;
                return (
                  <tr
                    key={req.id}
                    onClick={() => onInspectRequest(req.id)}
                    className="hover:bg-[#FAF9F6] transition cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono-code font-semibold text-[#131B1E]">
                      {req.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#131B1E]">{req.subType}</div>
                      <div className="text-[11px] text-[#6E777A]">{req.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#323C3F]">
                      {req.fromDate} ({req.durationLabel})
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        {req.route.map((rId, idx) => (
                          <span
                            key={`${rId}-${idx}`}
                            title={ROLE_MAP[rId]?.shortLabel}
                            className={`h-2 w-6 rounded-full ${
                              req.status === 'Approved' || idx < req.currentStepIndex
                                ? 'bg-emerald-600'
                                : idx === req.currentStepIndex && req.status === 'In Review'
                                ? 'bg-amber-500 animate-pulse'
                                : 'bg-[#E2DFD7]'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {holder ? (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${holder.badgeBg}`}
                        >
                          {holder.shortLabel}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#6E777A]">Completed &amp; Synced</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusPill status={req.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {canDownloadApprovedDocument(req) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadApprovedDocument(req);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            {getDocumentLabel(req)}
                          </button>
                        )}
                        <span className="inline-flex items-center gap-1 text-teal-700 font-semibold">
                          Trace <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
