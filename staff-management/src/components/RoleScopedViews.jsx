import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Clock,
  ArrowRight,
  Users,
  Building2,
  ShieldCheck,
  RotateCcw,
  Download,
  Search,
  CalendarClock,
  FileText,
} from 'lucide-react';
import {
  DEPARTMENT_ROSTER,
  SUBSTITUTE_OPTIONS,
  ATTENDANCE_LOGS,
  ROLE_MAP,
  isOnDutyRequest,
} from '../data/hrmsData';
import { downloadCsv } from '../utils/csvExport';
import { StatusPill } from './TransferInspectorDrawer';

export function RoleApprovalQueueView({
  title,
  subtitle,
  activeRole,
  requests,
  categoryFilter,
  onInspectRequest,
  onQuickApprove,
  onSendBackRequest,
  onVerifyOdProof,
  onReturnOdProof,
}) {
  const [subChoices, setSubChoices] = useState({});

  const scopedRequests = requests.filter((req) => {
    const matchesCat =
      !categoryFilter ||
      (Array.isArray(categoryFilter)
        ? categoryFilter.includes(req.category)
        : req.category === categoryFilter);
    const involvesRole = req.route.includes(activeRole.id);
    return matchesCat && involvesRole;
  });

  const waitingHere = scopedRequests.filter(
    (r) => r.status === 'In Review' && r.route[r.currentStepIndex] === activeRole.id
  );
  const odProofWaitingHere = requests.filter(
    (r) =>
      (!categoryFilter || categoryFilter === 'Leave') &&
      isOnDutyRequest(r) &&
      r.odProof?.status === 'In Verification' &&
      r.odProof.route?.[r.odProof.currentStepIndex] === activeRole.id
  );
  const alreadyProcessed = scopedRequests.filter(
    (r) => !(r.status === 'In Review' && r.route[r.currentStepIndex] === activeRole.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-2 ${activeRole.badgeBg}`}
          >
            {activeRole.shortLabel} · Role-Scoped Inbox
          </span>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">{title}</h1>
          <p className="text-sm text-[#5B6568] mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs">
            <span className="font-bold text-amber-900">
              {waitingHere.length + odProofWaitingHere.length}
            </span>{' '}
            <span className="text-amber-800">Awaiting Action</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white border border-[#E5E2DC] text-xs">
            <span className="font-bold text-[#131B1E]">{alreadyProcessed.length}</span>{' '}
            <span className="text-[#5B6568]">Transferred / Cleared</span>
          </div>
        </div>
      </div>

      {/* Waiting at Current Level */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] bg-amber-50/40 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#131B1E] flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-700" />
            Pending at {activeRole.shortLabel} ({waitingHere.length})
          </h2>
          <span className="text-[11px] text-[#5B6568]">
            Actioning transfers the ticket directly to the next institutional level
          </span>
        </div>

        {waitingHere.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6E777A]">
            No requests are currently waiting at {activeRole.shortLabel} in this category.
          </div>
        ) : (
          <div className="divide-y divide-[#F2EFE8]">
            {waitingHere.map((req) => {
              const nextRoleId = req.route[req.currentStepIndex + 1];
              const nextRole = nextRoleId ? ROLE_MAP[nextRoleId] : null;
              const prevRoleId = req.currentStepIndex > 1 ? req.route[req.currentStepIndex - 1] : null;
              const prevRole = prevRoleId ? ROLE_MAP[prevRoleId] : null;
              const isHodClassAlter = activeRole.id === 'L2_HOD' && req.category === 'Leave';
              const chosenSub =
                subChoices[req.id] || req.assignedSubstitute || SUBSTITUTE_OPTIONS[0].label;
              const chosenMeta =
                SUBSTITUTE_OPTIONS.find((s) => s.label === chosenSub) || SUBSTITUTE_OPTIONS[0];

              return (
                <div
                  key={req.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition"
                >
                  <div className="space-y-2 max-w-2xl flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[#0F1A1C] text-white">
                        {req.id}
                      </span>
                      <span className="text-xs font-bold text-[#131B1E]">{req.subType}</span>
                      <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {req.durationLabel} · {req.fromDate}
                      </span>
                    </div>
                    <p className="text-xs text-[#323C3F]">{req.reason}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6E777A]">
                      <span>
                        Applicant:{' '}
                        <strong className="text-[#131B1E]">
                          {ROLE_MAP[req.applicantId]?.name}
                        </strong>
                      </span>
                      {req.affectedClasses && (
                        <span>· Affected Classes: {req.affectedClasses}</span>
                      )}
                    </div>

                    {isHodClassAlter ? (
                      <div className="pt-1.5 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-teal-900">
                            Alter Class Substitute:
                          </span>
                          <select
                            value={chosenSub}
                            onChange={(e) =>
                              setSubChoices((prev) => ({ ...prev, [req.id]: e.target.value }))
                            }
                            className="rounded-lg border border-teal-300 bg-white px-2.5 py-1.5 text-xs text-[#131B1E]"
                          >
                            {SUBSTITUTE_OPTIONS.map((s) => (
                              <option key={s.label} value={s.label}>
                                {s.label} — {s.availability}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[10px]">
                          <span
                            className={`font-semibold px-2 py-0.5 rounded-full border ${chosenMeta.statusColor}`}
                          >
                            {chosenMeta.availability}
                          </span>
                          <span className="font-mono-code text-[#5B6568]">
                            Load: {chosenMeta.weeklyHours}
                          </span>
                          {chosenMeta.recommended && (
                            <span className="font-semibold text-teal-700">
                              ★ Smart Timetable Match (Zero Clash)
                            </span>
                          )}
                        </div>
                      </div>
                    ) : req.assignedSubstitute && req.assignedSubstitute !== 'Not Required' ? (
                      <div className="text-[11px] text-teal-800 font-semibold">
                        HOD-Assigned Substitute: {req.assignedSubstitute}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onInspectRequest(req.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#EFECE4] text-xs font-semibold text-[#131B1E] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Chain
                    </button>
                    {prevRole && (
                      <button
                        onClick={() =>
                          onSendBackRequest(
                            req.id,
                            `Returned by ${activeRole.shortLabel} to ${prevRole.shortLabel} for verification.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Return
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onQuickApprove(
                          req.id,
                          isHodClassAlter
                            ? `HOD altered timetable: Assigned ${chosenSub}. Transferred to ${nextRole?.shortLabel}.`
                            : nextRole
                            ? `Approved at ${activeRole.shortLabel} and transferred to ${nextRole.shortLabel}.`
                            : `Final sanction granted by ${activeRole.shortLabel}. Committed to HR Ledger.`,
                          isHodClassAlter ? chosenSub : undefined
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isHodClassAlter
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
        )}
      </div>

      {/* Post-OD Return Documents Awaiting Verification (HOD -> Dean -> Principal) */}
      {odProofWaitingHere.length > 0 && (
        <div className="bg-white rounded-2xl border border-teal-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-teal-100 bg-teal-50/60 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#131B1E] flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-700" />
              Post-OD Return Documents Awaiting {activeRole.shortLabel} Verification ({odProofWaitingHere.length})
            </h2>
            <span className="text-[11px] text-teal-900 font-medium">
              Verify uploaded OD proof so staff stays protected from Loss of Pay (LOP)
            </span>
          </div>

          <div className="divide-y divide-[#F2EFE8]">
            {odProofWaitingHere.map((req) => {
              const proof = req.odProof;
              const route = proof.route || ['L2_HOD', 'L3_DEAN', 'L4_PRINCIPAL_HR'];
              const isFinalStep = proof.currentStepIndex >= route.length - 1;
              const nextRole = !isFinalStep ? ROLE_MAP[route[proof.currentStepIndex + 1]] : null;

              return (
                <div
                  key={`od-${req.id}`}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[#0F1A1C] text-white">
                        {req.id}
                      </span>
                      <span className="text-xs font-bold text-[#131B1E]">{req.subType} · Return Proof</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {proof.fileName} ({proof.fileSize})
                      </span>
                    </div>
                    <p className="text-xs text-[#323C3F]">
                      <strong>{proof.docType}:</strong> {proof.remark}
                    </p>
                    <div className="text-[11px] text-[#6E777A]">
                      Staff: <strong className="text-[#131B1E]">{ROLE_MAP[req.applicantId]?.name}</strong> · OD Dates: {req.fromDate} ({req.durationLabel}) · Uploaded {proof.uploadedAt}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectRequest(req.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#EFECE4] text-xs font-semibold text-[#131B1E] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Document
                    </button>
                    {onReturnOdProof && (
                      <button
                        type="button"
                        onClick={() =>
                          onReturnOdProof(req.id, `Returned by ${activeRole.shortLabel} for clearer OD proof.`)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Return
                      </button>
                    )}
                    {onVerifyOdProof && (
                      <button
                        type="button"
                        onClick={() => onVerifyOdProof(req.id, '')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-2xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isFinalStep
                          ? 'Final Approve OD (0 LOP)'
                          : `Verify Proof -> ${nextRole?.shortLabel}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Already Processed / Downstream */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6]">
          <h2 className="text-sm font-bold text-[#131B1E]">
            Transferred &amp; Historical Tickets ({alreadyProcessed.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3 px-5">Ticket</th>
                <th className="py-3 px-4">Request Type</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Class Substitute</th>
                <th className="py-3 px-4">Current Position</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Trace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {alreadyProcessed.map((req) => {
                const holder =
                  req.status === 'In Review' ? ROLE_MAP[req.route[req.currentStepIndex]] : null;
                return (
                  <tr
                    key={req.id}
                    onClick={() => onInspectRequest(req.id)}
                    className="hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono-code font-semibold">{req.id}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#131B1E]">{req.subType}</td>
                    <td className="py-3.5 px-4 font-mono-code">{req.fromDate}</td>
                    <td className="py-3.5 px-4 text-[#4A5457]">
                      {req.assignedSubstitute || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      {holder ? `With ${holder.shortLabel}` : 'Completed & Synced'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusPill status={req.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right text-teal-700 font-semibold">
                      View <ArrowRight className="w-3.5 h-3.5 inline" />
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

export function RosterCoverageView({ scope, requests = [] }) {
  const [search, setSearch] = useState('');
  const isCampus = scope === 'campus';
  const baseRows = isCampus
    ? DEPARTMENT_ROSTER
    : DEPARTMENT_ROSTER.filter((r) => r.department === 'CSE');

  const rows = baseRows.filter(
    (r) =>
      !search.trim() ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.department.toLowerCase().includes(search.toLowerCase()) ||
      r.classesToday.toLowerCase().includes(search.toLowerCase())
  );

  const alteredLeaves = requests.filter(
    (r) => r.category === 'Leave' && r.assignedSubstitute && r.assignedSubstitute !== 'Not Required'
  );

  const handleExportAlterationSheet = () => {
    downloadCsv(
      'daily_class_alteration_sheet.csv',
      ['Ticket ID', 'Absent Faculty', 'Date', 'Affected Classes', 'HOD Assigned Substitute', 'Status'],
      alteredLeaves.map((r) => [
        r.id,
        ROLE_MAP[r.applicantId]?.name || 'Faculty',
        r.fromDate,
        r.affectedClasses,
        r.assignedSubstitute,
        r.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">
            {isCampus ? 'Campus Academic Coverage' : 'CSE Department Faculty Roster'}
          </h1>
          <p className="text-sm text-[#5B6568] mt-1">
            {isCampus
              ? 'Cross-department HOD class alterations & faculty availability overview for Dean Academics.'
              : 'Real-time CSE department presence, lecture schedule, and HOD-assigned substitute coverage.'}
          </p>
        </div>
        <button
          onClick={handleExportAlterationSheet}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-xs font-semibold text-[#131B1E] cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-teal-700" />
          Export Class Alteration Sheet
        </button>
      </div>

      {/* Live Timetable Alteration Notice Board */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#131B1E] flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-teal-700" />
            Active Timetable Alterations Assigned by HOD ({alteredLeaves.length})
          </h2>
          <span className="text-[11px] text-[#6E777A]">
            Automatically notifies substitute faculty &amp; updates student timetable
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alteredLeaves.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] p-3.5 flex flex-col gap-1.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-code font-bold text-[#131B1E]">
                  {item.fromDate} · {item.id}
                </span>
                <StatusPill status={item.status} />
              </div>
              <div className="text-[#4A5457]">
                <strong>{ROLE_MAP[item.applicantId]?.name}</strong> → Altered to{' '}
                <strong className="text-teal-800">{item.assignedSubstitute}</strong>
              </div>
              <div className="text-[11px] text-[#6E777A]">{item.affectedClasses}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            {isCampus ? 'Departments Monitored' : 'CSE Faculty Active'}
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1 flex items-center gap-2">
            {isCampus ? (
              <Building2 className="w-5 h-5 text-teal-700" />
            ) : (
              <Users className="w-5 h-5 text-teal-700" />
            )}
            {isCampus ? '6 Depts · 142 Staff' : '3 / 3 Present Today'}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            HOD Timetable Alterations
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1">100% Covered</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Unassigned Lecture Risk
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">0 Hours</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EEECE6] flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#131B1E]">Faculty Schedule &amp; Availability</span>
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-[#737C80] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter faculty, dept, subject..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#DFDCD5] bg-[#FAF9F6] text-xs"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3.5 px-5">Faculty</th>
                <th className="py-3.5 px-4">Dept</th>
                <th className="py-3.5 px-4">Biometric Status</th>
                <th className="py-3.5 px-4">Scheduled Classes</th>
                <th className="py-3.5 px-5">HOD Alteration / Leave Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {rows.map((f) => (
                <tr key={f.empCode} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-[#131B1E]">{f.name}</div>
                    <div className="font-mono-code text-[10px] text-[#737C80]">
                      {f.empCode} · {f.designation}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{f.department}</td>
                  <td className="py-3.5 px-4 text-emerald-800 font-medium">{f.todayStatus}</td>
                  <td className="py-3.5 px-4 text-[#323C3F]">{f.classesToday}</td>
                  <td className="py-3.5 px-5">
                    <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#E5E2DC] text-[#323C3F]">
                      {f.coverStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function CampusLedgerView({ requests, onInspectRequest }) {
  const committed = requests.filter((r) => r.status === 'Approved').length;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl text-[#131B1E]">
          Campus Biometric &amp; HR Attendance Ledger
        </h1>
        <p className="text-sm text-[#5B6568] mt-1">
          Consolidated attendance feed reconciled with L2/L3/L4 approved leaves, OD, and regularizations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Campus Presence Today
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1">138 / 142 Staff</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Approved Tickets Synced
          </div>
          <div className="text-2xl font-bold text-teal-700 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5" />
            {committed} Commits
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Unreconciled Punches
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-1">1 Pending L4 Sign-Off</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] text-sm font-bold text-[#131B1E]">
          Verified Biometric &amp; Exception Log (Sample Faculty Record)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Hours</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-5 text-right">Ledger Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {ATTENDANCE_LOGS.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-5 font-semibold">{row.date}</td>
                  <td className="py-3.5 px-4 font-mono-code">{row.checkIn}</td>
                  <td className="py-3.5 px-4 font-mono-code">{row.checkOut}</td>
                  <td className="py-3.5 px-4 font-mono-code text-teal-800">{row.hours}</td>
                  <td className="py-3.5 px-4 text-[#5B6568]">{row.terminal}</td>
                  <td className="py-3.5 px-5 text-right">
                    {row.linkedReqId ? (
                      <button
                        onClick={() => onInspectRequest(row.linkedReqId)}
                        className="text-teal-700 font-semibold hover:underline cursor-pointer"
                      >
                        Inspect {row.linkedReqId} →
                      </button>
                    ) : (
                      <span className="text-[#4A5457] font-medium">{row.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
