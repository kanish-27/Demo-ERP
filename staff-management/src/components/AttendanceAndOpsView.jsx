import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Eye,
  Plus,
  CheckCircle2,
  Calendar as CalendarIcon,
  IndianRupee,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import {
  ATTENDANCE_LOGS,
  DECEMBER_CALENDAR,
  PAYROLL_STAFF_SUMMARY,
  ROLE_MAP,
} from '../data/hrmsData';
import { downloadCsv } from '../utils/csvExport';
import { StatusPill } from './TransferInspectorDrawer';

export function AttendanceView({ onOpenApplyModal, onInspectRequest }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const filtered = ATTENDANCE_LOGS.filter(
    (row) => statusFilter === 'All' || row.status === statusFilter
  );

  const badgeStyle = (status) => {
    if (status === 'Present' || status === 'Active')
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (status === 'Missed Punch') return 'bg-rose-50 text-rose-800 border-rose-200';
    if (status === 'Late Entry') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-sky-50 text-sky-800 border-sky-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">Attendance Logs</h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Biometric check-in/out records with one-click regularization routing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs rounded-xl border border-[#DFDCD5] bg-white px-3 py-2 text-[#131B1E]"
          >
            <option value="All">All Status</option>
            <option value="Present">Present</option>
            <option value="Active">Active</option>
            <option value="Missed Punch">Missed Punch</option>
            <option value="Late Entry">Late Entry</option>
          </select>
          <button
            onClick={() =>
              downloadCsv(
                'biometric_attendance_logs.csv',
                ['Log ID', 'Date', 'Check-In', 'Check-Out', 'Working Hours', 'Terminal', 'Status'],
                filtered.map((r) => [
                  r.id,
                  r.date,
                  r.checkIn,
                  r.checkOut,
                  r.hours,
                  r.terminal,
                  r.status,
                ])
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-[#131B1E] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-4">Check-In</th>
                <th className="py-3.5 px-4">Check-Out</th>
                <th className="py-3.5 px-4">Working Hours</th>
                <th className="py-3.5 px-4">Terminal / Source</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F6] transition">
                  <td className="py-3.5 px-5 font-semibold text-[#131B1E]">{row.date}</td>
                  <td className="py-3.5 px-4 font-mono-code text-[#323C3F]">{row.checkIn}</td>
                  <td className="py-3.5 px-4 font-mono-code text-[#323C3F]">{row.checkOut}</td>
                  <td className="py-3.5 px-4 font-mono-code font-semibold text-teal-800">
                    {row.hours}
                  </td>
                  <td className="py-3.5 px-4 text-[#5B6568]">{row.terminal}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeStyle(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {row.linkedReqId ? (
                      <button
                        onClick={() => onInspectRequest(row.linkedReqId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                      >
                        Trace Fix <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : row.status === 'Late Entry' || row.status === 'Missed Punch' ? (
                      <button
                        onClick={() => onOpenApplyModal('Regularization')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold hover:bg-amber-100 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Regularize
                      </button>
                    ) : (
                      <span className="text-[#9EA5A8]">Verified</span>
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

export function RegularizationView({ requests, onInspectRequest, onOpenApplyModal }) {
  const regRequests = requests.filter((r) => r.category === 'Regularization');
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">Regularization List</h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Biometric punch corrections verified by HOD before updating the HR attendance ledger.
          </p>
        </div>
        <button
          onClick={() => onOpenApplyModal('Regularization')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Request Regularization
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3.5 px-5">Ticket</th>
                <th className="py-3.5 px-4">Correction Type</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Claimed Punch</th>
                <th className="py-3.5 px-4">Active Holder</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {regRequests.map((req) => {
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
                    <td className="py-3.5 px-4 font-mono-code text-teal-800">{req.slot}</td>
                    <td className="py-3.5 px-4">
                      {holder ? (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${holder.badgeBg}`}
                        >
                          {holder.shortLabel}
                        </span>
                      ) : (
                        <span className="text-[#6E777A]">Synced</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusPill status={req.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Eye className="w-4 h-4 inline text-[#4A5457]" />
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

export function CompOffView({ requests, onInspectRequest, onOpenApplyModal }) {
  const compRequests = requests.filter((r) => r.category === 'CompOff');
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">Comp Off Credits</h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Claim compensatory leave credits for weekend university exams, hackathons &amp; NAAC duties.
          </p>
        </div>
        <button
          onClick={() => onOpenApplyModal('CompOff')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Claim Comp Off
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3.5 px-5">Ticket</th>
                <th className="py-3.5 px-4">Duty Event</th>
                <th className="py-3.5 px-4">Duty Date</th>
                <th className="py-3.5 px-4">Credit</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {compRequests.map((req) => (
                <tr
                  key={req.id}
                  onClick={() => onInspectRequest(req.id)}
                  className="hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <td className="py-3.5 px-5 font-mono-code font-semibold">{req.id}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#131B1E]">{req.subType}</td>
                  <td className="py-3.5 px-4 font-mono-code">{req.fromDate}</td>
                  <td className="py-3.5 px-4 font-semibold text-teal-800">{req.durationLabel}</td>
                  <td className="py-3.5 px-4">
                    <StatusPill status={req.status} />
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Eye className="w-4 h-4 inline text-[#4A5457]" />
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

export function CalendarView() {
  const pillStyle = {
    present: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    today: 'bg-teal-700 border-teal-700 text-white',
    permission: 'bg-amber-50 border-amber-200 text-amber-900',
    holiday: 'bg-sky-50 border-sky-200 text-sky-900',
    'od-pending': 'bg-indigo-50 border-indigo-200 text-indigo-900',
    'leave-pending': 'bg-amber-50 border-dashed border-amber-400 text-amber-900',
    working: 'bg-[#FAF9F6] border-[#E5E2DC] text-[#323C3F]',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl text-[#131B1E]">Academic Calendar — Dec 2026</h1>
        <p className="text-sm text-[#5B6568] mt-1">
          Synchronized view of institutional holidays, biometric attendance, and pending leave overlays.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#131B1E]">
            <CalendarIcon className="w-4 h-4 text-teal-700" />
            December 2026
          </div>
          <span className="font-mono-code text-xs text-[#5B6568]">ODD SEMESTER · 2026–27</span>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-[#6E777A] mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          <div />
          <div />
          {DECEMBER_CALENDAR.map((cell) => (
            <div
              key={cell.day}
              className={`min-h-[76px] rounded-xl border p-2 flex flex-col justify-between ${
                pillStyle[cell.state]
              }`}
            >
              <span className="font-mono-code text-xs font-bold">{cell.day}</span>
              <span className="text-[10px] font-medium leading-tight">{cell.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PayrollView({ requests, activeRoleId }) {
  const [payrollLocked, setPayrollLocked] = useState(false);
  const approvedLeaves = requests.filter(
    (r) => r.category === 'Leave' && r.status === 'Approved'
  ).length;
  const approvedCompOff = requests.filter(
    (r) => r.category === 'CompOff' && r.status === 'Approved'
  ).length;
  const pendingCount = requests.filter((r) => r.status === 'In Review').length;
  const isAdminView = activeRoleId === 'L4_PRINCIPAL_HR';

  const handleExportPayroll = () => {
    downloadCsv(
      'december_2026_payroll_sync.csv',
      ['Emp Code', 'Faculty Name', 'Dept', 'Working Days', 'Paid Leaves', 'Comp-Off', 'LOP Days', 'Net Pay', 'Sync Status'],
      PAYROLL_STAFF_SUMMARY.map((s) => [
        s.empCode,
        s.name,
        s.dept,
        s.workingDays,
        s.paidLeaves,
        s.compOffCredits,
        s.lopDays,
        s.netPay,
        payrollLocked ? 'Locked for Bank Disbursal' : s.syncStatus,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">
            Payroll &amp; HR Ledger Sync
          </h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Demonstrates how final-level approvals automatically compute payable days without manual Excel reconciliation.
          </p>
        </div>
        {isAdminView && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportPayroll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-xs font-semibold text-[#131B1E] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-teal-700" />
              Export Payroll CSV
            </button>
            <button
              onClick={() => setPayrollLocked((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition shadow-xs ${
                payrollLocked
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-[#0F1A1C] text-white hover:bg-[#1E3135]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {payrollLocked ? 'December Payroll Locked ✓' : 'Lock December Payroll'}
            </button>
          </div>
        )}
      </div>

      {payrollLocked && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5 flex items-center justify-between text-xs text-emerald-900">
          <span className="font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            December 2026 Payroll Register is frozen and ready for bank transfer batch generation.
          </span>
          <span className="font-mono-code text-[11px]">BATCH #PAY-2026-12</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
              {isAdminView ? 'Staff Reconciled' : 'Payable Days (Dec)'}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-[#131B1E] mt-2">
            {isAdminView ? '142 / 142' : '30 / 30'}
          </div>
          <p className="text-xs text-[#5B6568] mt-1">
            {isAdminView ? 'Biometric + Leave + OD auto-tallied' : 'Zero unapproved LOP deductions'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
              {isAdminView ? 'Monthly Payroll Outflow' : 'Net Estimated Pay'}
            </span>
            <IndianRupee className="w-4 h-4 text-teal-700" />
          </div>
          <div className="text-3xl font-bold text-[#131B1E] mt-2">
            {isAdminView ? '₹ 1.18 Cr' : '₹ 84,500'}
          </div>
          <p className="text-xs text-[#5B6568] mt-1">
            {approvedLeaves} Paid Leave(s) · {approvedCompOff} Comp-Off Credited
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
              Pending HR Sync
            </span>
            <ShieldCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-bold text-[#131B1E] mt-2">{pendingCount} Tickets</div>
          <p className="text-xs text-[#5B6568] mt-1">
            Will auto-update ledger once L3/L4 signs off
          </p>
        </div>
      </div>

      {isAdminView && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EEECE6] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#131B1E]">
              Campus Staff Payroll Reconciliation Preview
            </h3>
            <span className="text-[11px] text-[#6E777A]">
              Auto-pulled from approved leaves, comp-offs &amp; biometric punches
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                  <th className="py-3 px-5">Faculty</th>
                  <th className="py-3 px-4">Dept</th>
                  <th className="py-3 px-4">Payable Days</th>
                  <th className="py-3 px-4">Paid Leaves / Comp-Off</th>
                  <th className="py-3 px-4">LOP</th>
                  <th className="py-3 px-4">Net Salary</th>
                  <th className="py-3 px-5 text-right">Sync State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE8] text-xs">
                {PAYROLL_STAFF_SUMMARY.map((s) => (
                  <tr key={s.empCode} className="hover:bg-[#FAF9F6]">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-[#131B1E]">{s.name}</div>
                      <div className="font-mono-code text-[10px] text-[#737C80]">{s.empCode}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{s.dept}</td>
                    <td className="py-3.5 px-4 font-mono-code">{s.workingDays} / 30</td>
                    <td className="py-3.5 px-4">
                      {s.paidLeaves} CL/OD · {s.compOffCredits} CO
                    </td>
                    <td className="py-3.5 px-4 font-mono-code text-rose-700 font-semibold">
                      {s.lopDays}
                    </td>
                    <td className="py-3.5 px-4 font-mono-code font-bold text-[#131B1E]">
                      {s.netPay}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                        {payrollLocked ? 'Locked' : s.syncStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
        <h3 className="text-sm font-bold text-[#131B1E] mb-4">
          Automated Governance-to-Payroll Bridge
        </h3>
        <div className="space-y-3 text-xs">
          {[
            {
              label: 'Basic + Academic Grade Pay (AGP)',
              detail: 'Verified Base Scale (Level 10)',
              amount: '₹ 72,000',
            },
            {
              label: 'Dearness & House Rent Allowance (DA + HRA)',
              detail: 'Institutional Standard Slab',
              amount: '₹ 16,500',
            },
            {
              label: 'Approved On-Duty / Casual Leave Protection',
              detail: 'Multi-level signed tickets incur ₹ 0 deduction',
              amount: '₹ 0 Deduction',
            },
            {
              label: 'Statutory PF & Professional Tax',
              detail: 'Auto-computed institutional deduction',
              amount: '- ₹ 4,000',
            },
          ].map((row, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#FAF9F6] border border-[#EEECE6]"
            >
              <div>
                <div className="font-semibold text-[#131B1E]">{row.label}</div>
                <div className="text-[11px] text-[#6E777A]">{row.detail}</div>
              </div>
              <div className="font-mono-code font-bold text-[#131B1E]">{row.amount}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
