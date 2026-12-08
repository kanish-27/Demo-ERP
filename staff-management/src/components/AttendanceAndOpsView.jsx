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
  Edit3,
  Send,
  RotateCcw,
  Lock,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_LOGS,
  DECEMBER_CALENDAR,
  INITIAL_STAFF_SALARIES,
  ROLE_MAP,
  computeSalaryTotals,
  formatInr,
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

function SalaryStatusPill({ status }) {
  const cls =
    status === 'Approved by Principal'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'Pending Principal Approval'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : status === 'Returned by Principal'
      ? 'bg-rose-50 text-rose-800 border-rose-200'
      : 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${cls}`}>
      {status}
    </span>
  );
}

export function PayrollView({
  requests,
  activeRoleId,
  salaries = INITIAL_STAFF_SALARIES,
  onUpdateSalary,
  onSubmitSalaryToPrincipal,
  onSubmitAllDraftsToPrincipal,
}) {
  const [payrollLocked, setPayrollLocked] = useState(false);
  const [editingEmpCode, setEditingEmpCode] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const isAccountsView = activeRoleId === 'L5_ACCOUNTS';
  const isPrincipalView = activeRoleId === 'L4_PRINCIPAL_HR';
  const isAdminView = isAccountsView || isPrincipalView;

  const approvedLeaves = requests.filter(
    (r) => r.category === 'Leave' && r.status === 'Approved'
  ).length;
  const approvedCompOff = requests.filter(
    (r) => r.category === 'CompOff' && r.status === 'Approved'
  ).length;

  const mySalary = salaries.find((s) => s.empCode === 'FAC-CSE-104') || salaries[0];
  const myTotals = computeSalaryTotals(mySalary);

  const totalOutflow = salaries.reduce((sum, s) => sum + computeSalaryTotals(s).net, 0);
  const draftOrReturnedCount = salaries.filter(
    (s) => s.approvalStatus === 'Draft (Accounts)' || s.approvalStatus === 'Returned by Principal'
  ).length;
  const pendingPrincipalCount = salaries.filter(
    (s) => s.approvalStatus === 'Pending Principal Approval'
  ).length;
  const approvedByPrincipalCount = salaries.filter(
    (s) => s.approvalStatus === 'Approved by Principal'
  ).length;
  const allApproved = salaries.length > 0 && approvedByPrincipalCount === salaries.length;

  const filteredSalaries = salaries.filter(
    (s) => statusFilter === 'All' || s.approvalStatus === statusFilter
  );

  const editingRecord = salaries.find((s) => s.empCode === editingEmpCode) || null;

  const handleExportPayroll = () => {
    downloadCsv(
      'december_2026_payroll_register.csv',
      [
        'Emp Code',
        'Staff Name',
        'Dept',
        'Pay Scale',
        'Working Days',
        'LOP Days',
        'Basic + AGP',
        'DA + HRA',
        'Allowance',
        'PF & Tax',
        'LOP Deduction',
        'Net Pay',
        'Approval Status',
      ],
      salaries.map((s) => {
        const { net } = computeSalaryTotals(s);
        return [
          s.empCode,
          s.name,
          s.dept,
          s.payScale,
          s.workingDays,
          s.lopDays,
          s.basicAgp,
          s.daHra,
          s.specialAllowance,
          s.pfTaxDeduction,
          s.lopDeduction,
          net,
          payrollLocked ? 'Locked for Bank Disbursal' : s.approvalStatus,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-2 ${
              isAccountsView
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-teal-50 text-teal-800 border-teal-200'
            }`}
          >
            {isAccountsView
              ? 'L5 · Accounts & Finance Console'
              : 'Personal Salary & Payslip View'}
          </span>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">
            {isAccountsView ? 'Manage Staff Salaries & Payroll Amounts' : 'My Salary & Payroll Status'}
          </h1>
          <p className="text-sm text-[#5B6568] mt-1">
            {isAccountsView
              ? 'Prepare and adjust staff salary amounts (Basic, AGP, DA, HRA, allowances, PF/PT & LOP), then submit to the Principal for approval.'
              : 'View your monthly earnings, statutory deductions, and live Principal salary approval status.'}
          </p>
        </div>

        {isAccountsView && (
          <div className="flex flex-wrap items-center gap-2">
            {draftOrReturnedCount > 0 && onSubmitAllDraftsToPrincipal && (
              <button
                type="button"
                onClick={onSubmitAllDraftsToPrincipal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                Submit All Ready ({draftOrReturnedCount}) to Principal
              </button>
            )}
            <button
              type="button"
              onClick={handleExportPayroll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-xs font-semibold text-[#131B1E] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-teal-700" />
              Export Payroll CSV
            </button>
            <button
              type="button"
              disabled={!allApproved}
              onClick={() => setPayrollLocked((v) => !v)}
              title={
                allApproved
                  ? 'Lock payroll for bank disbursal'
                  : 'All staff salaries must be approved by the Principal before locking'
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition shadow-xs ${
                !allApproved
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : payrollLocked
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer'
                  : 'bg-[#0F1A1C] text-white hover:bg-[#1E3135] cursor-pointer'
              }`}
            >
              {allApproved ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
              {payrollLocked
                ? 'December Payroll Locked ✓'
                : allApproved
                ? 'Lock Approved Payroll'
                : `Awaiting Principal (${approvedByPrincipalCount}/${salaries.length})`}
            </button>
          </div>
        )}
      </div>

      {payrollLocked && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5 flex items-center justify-between text-xs text-emerald-900">
          <span className="font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            All {salaries.length} staff salaries approved by Principal &amp; frozen for bank transfer batch generation.
          </span>
          <span className="font-mono-code text-[11px]">BATCH #PAY-2026-12</span>
        </div>
      )}

      {isAdminView ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Total Net Outflow
              </span>
              <IndianRupee className="w-4 h-4 text-teal-700" />
            </div>
            <div className="text-2xl font-bold text-[#131B1E] mt-2 font-mono-code">
              {formatInr(totalOutflow)}
            </div>
            <p className="text-xs text-[#5B6568] mt-1">{salaries.length} staff salaries in register</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Draft / Returned (Accounts)
              </span>
              <Edit3 className="w-4 h-4 text-slate-600" />
            </div>
            <div className="text-2xl font-bold text-[#131B1E] mt-2">{draftOrReturnedCount}</div>
            <p className="text-xs text-[#5B6568] mt-1">Editable by Accounts Team</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Pending Principal Approval
              </span>
              <ShieldCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-amber-700 mt-2">{pendingPrincipalCount}</div>
            <p className="text-xs text-[#5B6568] mt-1">Submitted for Principal sign-off</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Principal Approved
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-700 mt-2">
              {approvedByPrincipalCount} / {salaries.length}
            </div>
            <p className="text-xs text-[#5B6568] mt-1">Cleared for salary disbursal</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Payable Days (Dec)
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-bold text-[#131B1E] mt-2">
              {mySalary.workingDays} / 30
            </div>
            <p className="text-xs text-[#5B6568] mt-1">
              {mySalary.lopDays === 0 ? 'Zero unapproved LOP deductions' : `${mySalary.lopDays} LOP day(s) applied`}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Net Estimated Pay
              </span>
              <IndianRupee className="w-4 h-4 text-teal-700" />
            </div>
            <div className="text-3xl font-bold text-[#131B1E] mt-2 font-mono-code">
              {formatInr(myTotals.net)}
            </div>
            <p className="text-xs text-[#5B6568] mt-1">
              {approvedLeaves} Paid Leave(s) · {approvedCompOff} Comp-Off Credited
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                Salary Sign-Off Status
              </span>
              <ShieldCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-3">
              <SalaryStatusPill status={mySalary.approvalStatus} />
            </div>
            <p className="text-xs text-[#5B6568] mt-2">
              {mySalary.approvalStatus === 'Approved by Principal'
                ? `Approved by ${mySalary.approvedBy || 'Principal'}`
                : 'Prepared by Accounts Team · Awaiting Principal sanction'}
            </p>
          </div>
        </div>
      )}

      {isAdminView && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#131B1E]">
                Staff Salary Details &amp; Amount Register ({filteredSalaries.length})
              </h3>
              <p className="text-[11px] text-[#6E777A] mt-0.5">
                Accounts Team manages amounts and submits each staff record; Principal approves before disbursal.
              </p>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
            >
              <option value="All">All Status</option>
              <option value="Draft (Accounts)">Draft (Accounts)</option>
              <option value="Pending Principal Approval">Pending Principal Approval</option>
              <option value="Approved by Principal">Approved by Principal</option>
              <option value="Returned by Principal">Returned by Principal</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                  <th className="py-3 px-5">Staff &amp; Pay Scale</th>
                  <th className="py-3 px-4">Days / LOP</th>
                  <th className="py-3 px-4">Earnings Breakdown</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Salary</th>
                  <th className="py-3 px-4">Approval Status</th>
                  {isAccountsView && <th className="py-3 px-5 text-right">Accounts Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE8] text-xs">
                {filteredSalaries.map((s) => {
                  const { gross, deductions, net } = computeSalaryTotals(s);
                  const canEditRow =
                    isAccountsView &&
                    !payrollLocked &&
                    s.approvalStatus !== 'Approved by Principal';
                  const canSubmitRow =
                    isAccountsView &&
                    (s.approvalStatus === 'Draft (Accounts)' ||
                      s.approvalStatus === 'Returned by Principal');

                  return (
                    <tr key={s.empCode} className="hover:bg-[#FAF9F6] align-top">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#131B1E]">{s.name}</div>
                        <div className="font-mono-code text-[10px] text-[#737C80]">
                          {s.empCode} · {s.dept} · {s.payScale}
                        </div>
                        <div className="text-[10px] text-[#737C80] mt-0.5">{s.bankAccountMasked}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-code">
                        <div>{s.workingDays} / 30 days</div>
                        <div className={s.lopDays > 0 ? 'text-rose-700 font-semibold text-[11px]' : 'text-[#6E777A] text-[11px]'}>
                          {s.lopDays} LOP · {s.paidLeaves} CL/OD
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[11px]">
                        <div>Basic+AGP: <strong className="font-mono-code">{formatInr(s.basicAgp)}</strong></div>
                        <div>DA+HRA: <strong className="font-mono-code">{formatInr(s.daHra)}</strong></div>
                        {Number(s.specialAllowance) > 0 && (
                          <div className="text-teal-800">
                            Allowance: <strong className="font-mono-code">{formatInr(s.specialAllowance)}</strong>
                          </div>
                        )}
                        <div className="text-[#6E777A] mt-0.5">Gross: {formatInr(gross)}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[11px]">
                        <div>PF &amp; Tax: <strong className="font-mono-code">{formatInr(s.pfTaxDeduction)}</strong></div>
                        {Number(s.lopDeduction) > 0 && (
                          <div className="text-rose-700">
                            LOP Ded.: <strong className="font-mono-code">-{formatInr(s.lopDeduction)}</strong>
                          </div>
                        )}
                        <div className="text-[#6E777A] mt-0.5">Total: -{formatInr(deductions)}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-code font-bold text-sm text-[#131B1E]">
                        {formatInr(net)}
                      </td>
                      <td className="py-3.5 px-4 space-y-1">
                        <SalaryStatusPill status={payrollLocked ? 'Locked for Disbursal' : s.approvalStatus} />
                        {s.accountsNote && (
                          <div className="text-[11px] text-[#5B6568] max-w-[200px]">{s.accountsNote}</div>
                        )}
                        {s.principalRemark && (
                          <div
                            className={`text-[11px] font-medium max-w-[200px] ${
                              s.approvalStatus === 'Returned by Principal' ? 'text-rose-700' : 'text-emerald-800'
                            }`}
                          >
                            Principal: “{s.principalRemark}”
                          </div>
                        )}
                      </td>
                      {isAccountsView && (
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1.5">
                            {canEditRow && (
                              <button
                                type="button"
                                onClick={() => setEditingEmpCode(s.empCode)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DFDCD5] bg-white hover:bg-[#EFECE4] text-[11px] font-semibold text-[#131B1E] cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3 text-teal-700" />
                                Edit Amounts
                              </button>
                            )}
                            {canSubmitRow && onSubmitSalaryToPrincipal && (
                              <button
                                type="button"
                                onClick={() => onSubmitSalaryToPrincipal(s.empCode)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                Submit to Principal
                              </button>
                            )}
                            {s.approvalStatus === 'Pending Principal Approval' && (
                              <span className="text-[10px] text-amber-700 font-medium">
                                With Principal
                              </span>
                            )}
                            {s.approvalStatus === 'Approved by Principal' && (
                              <span className="text-[10px] text-emerald-700 font-semibold">
                                Signed Off ✓
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!isAdminView && (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
          <h3 className="text-sm font-bold text-[#131B1E] mb-4">
            My Salary Breakdown ({mySalary.name} · {mySalary.empCode})
          </h3>
          <div className="space-y-3 text-xs">
            {[
              {
                label: 'Basic + Academic Grade Pay (AGP)',
                detail: mySalary.payScale,
                amount: formatInr(mySalary.basicAgp),
              },
              {
                label: 'Dearness & House Rent Allowance (DA + HRA)',
                detail: 'Institutional Standard Slab',
                amount: formatInr(mySalary.daHra),
              },
              {
                label: 'Special / Exam / Substitution Allowance',
                detail: 'Verified by Accounts Team',
                amount: formatInr(mySalary.specialAllowance),
              },
              {
                label: 'Statutory PF, Professional Tax & LOP',
                detail: `${mySalary.lopDays} LOP day(s) applied`,
                amount: `- ${formatInr(Number(mySalary.pfTaxDeduction) + Number(mySalary.lopDeduction))}`,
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
      )}

      {editingRecord && onUpdateSalary && (
        <EditSalaryAmountModal
          record={editingRecord}
          onClose={() => setEditingEmpCode(null)}
          onSave={(updatedFields, submitNow) => {
            onUpdateSalary(editingRecord.empCode, updatedFields, submitNow);
            setEditingEmpCode(null);
          }}
        />
      )}
    </div>
  );
}

function EditSalaryAmountModal({ record, onClose, onSave }) {
  const [basicAgp, setBasicAgp] = useState(String(record.basicAgp));
  const [daHra, setDaHra] = useState(String(record.daHra));
  const [specialAllowance, setSpecialAllowance] = useState(String(record.specialAllowance || 0));
  const [pfTaxDeduction, setPfTaxDeduction] = useState(String(record.pfTaxDeduction));
  const [lopDays, setLopDays] = useState(String(record.lopDays || 0));
  const [lopDeduction, setLopDeduction] = useState(String(record.lopDeduction || 0));
  const [workingDays, setWorkingDays] = useState(String(record.workingDays || 30));
  const [accountsNote, setAccountsNote] = useState(record.accountsNote || '');

  const previewTotals = computeSalaryTotals({
    basicAgp: Number(basicAgp) || 0,
    daHra: Number(daHra) || 0,
    specialAllowance: Number(specialAllowance) || 0,
    pfTaxDeduction: Number(pfTaxDeduction) || 0,
    lopDeduction: Number(lopDeduction) || 0,
  });

  const buildPayload = () => ({
    basicAgp: Math.max(0, Number(basicAgp) || 0),
    daHra: Math.max(0, Number(daHra) || 0),
    specialAllowance: Math.max(0, Number(specialAllowance) || 0),
    pfTaxDeduction: Math.max(0, Number(pfTaxDeduction) || 0),
    lopDays: Math.max(0, Number(lopDays) || 0),
    lopDeduction: Math.max(0, Number(lopDeduction) || 0),
    workingDays: Math.min(31, Math.max(0, Number(workingDays) || 0)),
    accountsNote: accountsNote.trim(),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1C]/50 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="w-full max-w-xl bg-white rounded-3xl border border-[#E5E2DC] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EEECE6] flex items-center justify-between bg-[#FAF9F6]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              Accounts Team · Salary Editor
            </span>
            <h2 className="font-serif-display text-2xl text-[#131B1E] mt-1">
              {record.name} ({record.empCode})
            </h2>
            <p className="text-xs text-[#5B6568]">
              {record.designation} · {record.dept} · {record.payScale}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#EFECE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(buildPayload(), false);
          }}
          className="p-6 space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">Basic + AGP (₹)</label>
              <input
                type="number"
                min="0"
                value={basicAgp}
                onChange={(e) => setBasicAgp(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">DA + HRA (₹)</label>
              <input
                type="number"
                min="0"
                value={daHra}
                onChange={(e) => setDaHra(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">Allowance / Bonus (₹)</label>
              <input
                type="number"
                min="0"
                value={specialAllowance}
                onChange={(e) => setSpecialAllowance(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">PF &amp; Tax (₹)</label>
              <input
                type="number"
                min="0"
                value={pfTaxDeduction}
                onChange={(e) => setPfTaxDeduction(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">LOP Deduction (₹)</label>
              <input
                type="number"
                min="0"
                value={lopDeduction}
                onChange={(e) => setLopDeduction(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">Working Days</label>
              <input
                type="number"
                min="0"
                max="31"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#323C3F] mb-1">LOP Days</label>
              <input
                type="number"
                min="0"
                max="31"
                value={lopDays}
                onChange={(e) => setLopDays(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 font-mono-code text-[#131B1E]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#323C3F] mb-1">
              Accounts Department Note (Visible to Principal)
            </label>
            <input
              type="text"
              value={accountsNote}
              onChange={(e) => setAccountsNote(e.target.value)}
              placeholder="e.g., Adjusted exam honorarium & verified LOP count"
              className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
            />
          </div>

          <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-900">
                Computed Salary Summary
              </div>
              <div className="text-[#323C3F] mt-0.5">
                Gross: <strong className="font-mono-code">{formatInr(previewTotals.gross)}</strong> · Deductions:{' '}
                <strong className="font-mono-code">-{formatInr(previewTotals.deductions)}</strong>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-teal-800">Net Payable</div>
              <div className="text-xl font-bold font-mono-code text-[#0F1A1C]">
                {formatInr(previewTotals.net)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFDCD5] text-xs font-semibold text-[#4A5457] hover:bg-[#FAF9F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-[#0F1A1C] text-[#0F1A1C] hover:bg-[#FAF9F6] text-xs font-semibold cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => onSave(buildPayload(), true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Save &amp; Submit to Principal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PrincipalSalaryApprovalView({
  salaries = INITIAL_STAFF_SALARIES,
  onApproveSalary,
  onReturnSalary,
  onApproveAllPending,
}) {
  const [filter, setFilter] = useState('All');
  const [returningEmpCode, setReturningEmpCode] = useState(null);
  const [returnRemark, setReturnRemark] = useState('');

  const pendingList = salaries.filter((s) => s.approvalStatus === 'Pending Principal Approval');
  const approvedList = salaries.filter((s) => s.approvalStatus === 'Approved by Principal');
  const returnedList = salaries.filter((s) => s.approvalStatus === 'Returned by Principal');
  const approvedOutflow = approvedList.reduce((sum, s) => sum + computeSalaryTotals(s).net, 0);

  const visible = salaries.filter((s) => filter === 'All' || s.approvalStatus === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-2 bg-rose-50 text-rose-800 border-rose-200">
            L4 · Principal Executive Sign-Off
          </span>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">
            Staff Salary Approvals (Submitted by Accounts Team)
          </h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Review every staff salary structure prepared by the Accounts Department and grant final approval or return for revision.
          </p>
        </div>

        {pendingList.length > 0 && (
          <button
            type="button"
            onClick={onApproveAllPending}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto"
          >
            <CheckCircle2 className="w-4 h-4" />
            Approve All Pending ({pendingList.length})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Pending Your Approval
          </div>
          <div className="text-3xl font-bold text-amber-700 mt-2">{pendingList.length}</div>
          <p className="text-xs text-[#5B6568] mt-1">Submitted by Accounts Team</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Approved Staff Salaries
          </div>
          <div className="text-3xl font-bold text-emerald-700 mt-2">
            {approvedList.length} / {salaries.length}
          </div>
          <p className="text-xs text-[#5B6568] mt-1">Ready for Accounts disbursal</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Approved Payroll Outflow
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-2 font-mono-code">
            {formatInr(approvedOutflow)}
          </div>
          <p className="text-xs text-[#5B6568] mt-1">Sanctioned amount so far</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Returned to Accounts
          </div>
          <div className="text-3xl font-bold text-rose-700 mt-2">{returnedList.length}</div>
          <p className="text-xs text-[#5B6568] mt-1">Sent back for amount review</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#131B1E]">
            Staff Salary Queue ({visible.length})
          </h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-xs rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
          >
            <option value="All">All Staff ({salaries.length})</option>
            <option value="Pending Principal Approval">Pending Approval ({pendingList.length})</option>
            <option value="Approved by Principal">Approved ({approvedList.length})</option>
            <option value="Returned by Principal">Returned ({returnedList.length})</option>
            <option value="Draft (Accounts)">Draft in Accounts</option>
          </select>
        </div>

        <div className="divide-y divide-[#F2EFE8]">
          {visible.map((s) => {
            const { gross, deductions, net } = computeSalaryTotals(s);
            const isPending = s.approvalStatus === 'Pending Principal Approval';
            const isDraft = s.approvalStatus === 'Draft (Accounts)';

            return (
              <div key={s.empCode} className="p-5 hover:bg-[#FAF9F6] space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[#0F1A1C] text-white">
                        {s.empCode}
                      </span>
                      <span className="text-sm font-bold text-[#131B1E]">{s.name}</span>
                      <span className="text-xs text-[#5B6568]">
                        {s.designation} · {s.dept}
                      </span>
                      <SalaryStatusPill status={s.approvalStatus} />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-xs">
                      <div className="rounded-lg bg-[#FAF9F6] border border-[#EEECE6] px-3 py-2">
                        <div className="text-[10px] text-[#6E777A] uppercase font-semibold">Basic + AGP</div>
                        <div className="font-mono-code font-bold text-[#131B1E]">{formatInr(s.basicAgp)}</div>
                      </div>
                      <div className="rounded-lg bg-[#FAF9F6] border border-[#EEECE6] px-3 py-2">
                        <div className="text-[10px] text-[#6E777A] uppercase font-semibold">DA + HRA</div>
                        <div className="font-mono-code font-bold text-[#131B1E]">{formatInr(s.daHra)}</div>
                      </div>
                      <div className="rounded-lg bg-[#FAF9F6] border border-[#EEECE6] px-3 py-2">
                        <div className="text-[10px] text-[#6E777A] uppercase font-semibold">Allowance</div>
                        <div className="font-mono-code font-bold text-teal-800">{formatInr(s.specialAllowance)}</div>
                      </div>
                      <div className="rounded-lg bg-[#FAF9F6] border border-[#EEECE6] px-3 py-2">
                        <div className="text-[10px] text-[#6E777A] uppercase font-semibold">Deductions</div>
                        <div className="font-mono-code font-bold text-rose-700">-{formatInr(deductions)}</div>
                      </div>
                      <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                        <div className="text-[10px] text-emerald-800 uppercase font-bold">Net Salary</div>
                        <div className="font-mono-code font-extrabold text-emerald-950">{formatInr(net)}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5B6568] pt-1">
                      <span>Working: <strong>{s.workingDays}/30</strong> · LOP: <strong>{s.lopDays}</strong></span>
                      <span>Gross: <strong className="font-mono-code">{formatInr(gross)}</strong></span>
                      {s.submittedBy && <span>Submitted by: <strong>{s.submittedBy}</strong> ({s.submittedAt})</span>}
                    </div>

                    {s.accountsNote && (
                      <div className="text-xs text-[#323C3F] bg-[#F6F5F1] border border-[#E5E2DC] rounded-lg px-3 py-1.5">
                        <strong>Accounts Note:</strong> {s.accountsNote}
                      </div>
                    )}
                    {s.principalRemark && (
                      <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                        <strong>Principal Remark:</strong> {s.principalRemark}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setReturningEmpCode(returningEmpCode === s.empCode ? null : s.empCode);
                            setReturnRemark('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Return to Accounts
                        </button>
                        <button
                          type="button"
                          onClick={() => onApproveSalary(s.empCode, 'Approved for bank disbursal.')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Salary
                        </button>
                      </>
                    )}
                    {isDraft && (
                      <span className="text-[11px] text-[#6E777A] px-3 py-1.5 rounded-lg bg-[#F6F5F1] border border-[#E5E2DC]">
                        Being prepared by Accounts Team
                      </span>
                    )}
                    {s.approvalStatus === 'Approved by Principal' && (
                      <span className="text-[11px] font-semibold text-emerald-800 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                        Approved ✓ ({s.approvedAt})
                      </span>
                    )}
                  </div>
                </div>

                {returningEmpCode === s.empCode && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onReturnSalary(
                        s.empCode,
                        returnRemark.trim() || 'Please re-verify allowance/LOP amounts and resubmit.'
                      );
                      setReturningEmpCode(null);
                      setReturnRemark('');
                    }}
                    className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EEECE6]"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={returnRemark}
                      onChange={(e) => setReturnRemark(e.target.value)}
                      placeholder="Specify correction needed by Accounts Team..."
                      className="flex-1 min-w-[240px] rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Send Back to Accounts
                    </button>
                    <button
                      type="button"
                      onClick={() => setReturningEmpCode(null)}
                      className="px-3 py-2 text-xs text-[#5B6568] hover:text-[#131B1E] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
