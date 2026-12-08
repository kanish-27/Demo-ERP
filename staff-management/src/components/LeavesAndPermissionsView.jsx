import React, { useState } from 'react';
import {
  Plus,
  Eye,
  Download,
  Clock,
  Hourglass,
  FileText,
  X,
  ArrowRight,
  GitMerge,
  Send,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { LEAVE_QUOTAS, ROLE_MAP, computeRouteForRequest, isOnDutyRequest } from '../data/hrmsData';
import { downloadCsv } from '../utils/csvExport';
import {
  canDownloadApprovedDocument,
  downloadApprovedDocument,
} from '../utils/documentPdfExport';
import { StatusPill } from './TransferInspectorDrawer';

export function LeavesView({ requests, onInspectRequest, onOpenApplyModal }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const leaveRequests = requests.filter((r) => r.category === 'Leave');
  const filtered = leaveRequests.filter((r) => {
    const matchStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchType = typeFilter === 'All' || r.subType === typeFilter;
    return matchStatus && matchType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">Leaves &amp; On-Duty</h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Review academic-year balances and inspect live multi-level approval chains.
          </p>
        </div>
        <button
          onClick={() => onOpenApplyModal('Leave')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Apply for Leave / OD
        </button>
      </div>

      {/* 6 Quota Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEAVE_QUOTAS.map((q) => {
          const pct = q.total > 0 ? Math.round((q.used / q.total) * 100) : 0;
          const r = 18;
          const c = 2 * Math.PI * r;
          const offset = c - (pct / 100) * c;
          return (
            <div
              key={q.key}
              className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex items-center justify-between"
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
                  {q.key}
                </div>
                <div className="text-lg font-bold text-[#131B1E] mt-1">
                  {q.used} / {q.total} Days
                </div>
                <div className="text-[11px] text-[#737C80] mt-0.5">
                  {q.total - q.used} Days Available
                </div>
              </div>
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r={r} fill="none" stroke="#EFECE4" strokeWidth="4" />
                  <circle
                    cx="22"
                    cy="22"
                    r={r}
                    fill="none"
                    stroke={q.color}
                    strokeWidth="4"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute font-mono-code text-[10px] font-bold text-[#131B1E]">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leave List Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#131B1E]">
            My Leave &amp; OD Requests ({filtered.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
            >
              <option value="All">All Leave Types</option>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Medical Leave">Medical Leave</option>
              <option value="On Duty - Research">On Duty - Research</option>
              <option value="On Duty - Exam">On Duty - Exam</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
            >
              <option value="All">All Status</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button
              onClick={() =>
                downloadCsv(
                  'faculty_leave_requests.csv',
                  ['Ticket ID', 'Leave Type', 'From', 'To', 'Duration', 'Substitute', 'Status'],
                  filtered.map((r) => [
                    r.id,
                    r.subType,
                    r.fromDate,
                    r.toDate,
                    r.durationLabel,
                    r.assignedSubstitute || 'Pending HOD',
                    r.status,
                  ])
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-[#DFDCD5] bg-white hover:bg-[#FAF9F6] text-[#131B1E] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3 px-5">Leave Type</th>
                <th className="py-3 px-4">Doc</th>
                <th className="py-3 px-4">From</th>
                <th className="py-3 px-4">To</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Routing Stage</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {filtered.map((req) => {
                const holder =
                  req.status === 'In Review' ? ROLE_MAP[req.route[req.currentStepIndex]] : null;
                return (
                  <tr
                    key={req.id}
                    onClick={() => onInspectRequest(req.id)}
                    className="hover:bg-[#FAF9F6] cursor-pointer transition"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-[#131B1E]">{req.subType}</div>
                      <div className="font-mono-code text-[10px] text-[#737C80]">{req.id}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {req.attachment ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          <FileText className="w-3 h-3" /> PDF
                        </span>
                      ) : (
                        <span className="text-[#9EA5A8]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono-code text-[#323C3F]">{req.fromDate}</td>
                    <td className="py-3.5 px-4 font-mono-code text-[#323C3F]">{req.toDate}</td>
                    <td className="py-3.5 px-4 font-semibold text-teal-800">
                      {req.durationLabel}
                    </td>
                    <td className="py-3.5 px-4">
                      {holder ? (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${holder.badgeBg}`}
                        >
                          At {holder.shortLabel}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#6E777A]">
                          {req.route.length}/{req.route.length} Cleared
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <StatusPill status={req.status} />
                        {isOnDutyRequest(req) && req.status === 'Approved' && (
                          <div className="text-[10px] font-semibold">
                            {req.odProof?.status === 'Verified' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700">
                                <CheckCircle2 className="w-3 h-3" /> OD Proof Verified (0 LOP)
                              </span>
                            ) : req.odProof?.status === 'In Verification' ? (
                              <span className="text-amber-700">
                                Proof at {ROLE_MAP[req.odProof.route[req.odProof.currentStepIndex]]?.shortLabel}
                              </span>
                            ) : (
                              <span className="text-rose-700">
                                Return Proof Pending (LOP Risk)
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isOnDutyRequest(req) &&
                          req.status === 'Approved' &&
                          (!req.odProof ||
                            req.odProof.status === 'Pending Upload' ||
                            req.odProof.status === 'Returned') && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onInspectRequest(req.id);
                              }}
                              title="Upload post-OD return document to avoid Loss of Pay"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              Upload OD Doc
                            </button>
                          )}
                        {canDownloadApprovedDocument(req) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadApprovedDocument(req);
                            }}
                            title="Download structured Leave Form (PDF)"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            Leave Form
                          </button>
                        )}
                        <button
                          type="button"
                          className="p-1.5 rounded-lg border border-[#E5E2DC] bg-white hover:bg-[#EFECE4] text-[#323C3F]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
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

export function PermissionsView({ requests, onInspectRequest, onOpenApplyModal }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const permRequests = requests.filter((r) => r.category === 'Permission');
  const filtered = permRequests.filter(
    (r) => statusFilter === 'All' || r.status === statusFilter
  );

  const takenHours = permRequests.filter((r) => r.status === 'Approved').length;
  const remainingHours = Math.max(2 - (permRequests.some((r) => r.fromDate.startsWith('2026-12') && r.status === 'Approved') ? 1 : 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl text-[#131B1E]">Permissions &amp; Gate Passes</h1>
          <p className="text-sm text-[#5B6568] mt-1">
            Track monthly 1-hour gate permission limits and download structured Gate Passes after final approval.
          </p>
        </div>
        <button
          onClick={() => onOpenApplyModal('Permission')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F1A1C] hover:bg-[#1E3135] text-white text-xs font-semibold transition cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Apply for Permission / Gate Pass
        </button>
      </div>

      {/* 3 Monthly Permission Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E5E2DC] text-[#5B6568]">
              This month
            </span>
          </div>
          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Total Permission (TP)
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1">2 Hours</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E5E2DC] text-[#5B6568]">
              Approved Total
            </span>
          </div>
          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Permission Taken (PT)
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1">{takenHours} Hour(s)</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Hourglass className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E5E2DC] text-[#5B6568]">
              Dec 2026
            </span>
          </div>
          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#6E777A]">
            Remaining Permission (RP)
          </div>
          <div className="text-2xl font-bold text-[#131B1E] mt-1">{remainingHours} Hours</div>
        </div>
      </div>

      {/* Permission Requests Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#131B1E]">
            Permission Requests ({filtered.length})
          </h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-[#131B1E]"
          >
            <option value="All">All Status</option>
            <option value="In Review">In Review</option>
            <option value="Approved">Approved</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E2DC] text-[10px] font-bold uppercase tracking-wider text-[#6E777A]">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-4">Session</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Slot</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Active Level</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8] text-xs">
              {filtered.map((req) => {
                const holder =
                  req.status === 'In Review' ? ROLE_MAP[req.route[req.currentStepIndex]] : null;
                return (
                  <tr
                    key={req.id}
                    onClick={() => onInspectRequest(req.id)}
                    className="hover:bg-[#FAF9F6] cursor-pointer transition"
                  >
                    <td className="py-3.5 px-5 font-semibold text-[#131B1E]">{req.fromDate}</td>
                    <td className="py-3.5 px-4 text-[#323C3F]">{req.session || 'Afternoon'}</td>
                    <td className="py-3.5 px-4 font-semibold text-teal-800">
                      {req.durationLabel}
                    </td>
                    <td className="py-3.5 px-4 font-mono-code text-teal-700">{req.slot}</td>
                    <td className="py-3.5 px-4 text-[#323C3F] max-w-xs truncate">{req.reason}</td>
                    <td className="py-3.5 px-4">
                      {holder ? (
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${holder.badgeBg}`}
                        >
                          {holder.shortLabel}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#6E777A]">Biometric Synced</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <StatusPill status={req.status} />
                        {isOnDutyRequest(req) && req.status === 'Approved' && (
                          <div className="text-[10px] font-semibold">
                            {req.odProof?.status === 'Verified' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700">
                                <CheckCircle2 className="w-3 h-3" /> OD Proof Verified (0 LOP)
                              </span>
                            ) : req.odProof?.status === 'In Verification' ? (
                              <span className="text-amber-700">
                                Proof at {ROLE_MAP[req.odProof.route[req.odProof.currentStepIndex]]?.shortLabel}
                              </span>
                            ) : (
                              <span className="text-rose-700">
                                Return Proof Pending (LOP Risk)
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isOnDutyRequest(req) &&
                          req.status === 'Approved' &&
                          (!req.odProof ||
                            req.odProof.status === 'Pending Upload' ||
                            req.odProof.status === 'Returned') && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onInspectRequest(req.id);
                              }}
                              title="Upload post-OD return document to avoid Loss of Pay"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              Upload OD Doc
                            </button>
                          )}
                        {canDownloadApprovedDocument(req) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadApprovedDocument(req);
                            }}
                            title="Download structured Gate Pass (PDF)"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            Gate Pass
                          </button>
                        )}
                        <button
                          type="button"
                          className="p-1.5 rounded-lg border border-[#E5E2DC] bg-white hover:bg-[#EFECE4] text-[#323C3F]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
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

export function ApplyRequestModal({ initialCategory, onClose, onSubmit }) {
  const [category, setCategory] = useState(initialCategory || 'Leave');
  const [subType, setSubType] = useState(
    initialCategory === 'Permission'
      ? 'Afternoon Gate Permission'
      : initialCategory === 'Regularization'
      ? 'Missed Biometric Check-Out'
      : 'Casual Leave'
  );
  const [fromDate, setFromDate] = useState('2026-12-14');
  const [toDate, setToDate] = useState('2026-12-14');
  const [durationDays, setDurationDays] = useState(1);
  const [session, setSession] = useState('Afternoon');
  const [affectedClasses, setAffectedClasses] = useState(
    'CS3502 Compiler Design (11:30 AM) & Data Structures Lab (2:00 PM)'
  );
  const [reason, setReason] = useState('');

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    if (nextCat === 'Permission') {
      setSubType('Afternoon Gate Permission');
      setDurationDays(0.125);
    } else if (nextCat === 'Regularization') {
      setSubType('Missed Biometric Check-Out');
      setDurationDays(1);
    } else if (nextCat === 'CompOff') {
      setSubType('Weekend Hackathon / Exam Duty');
      setDurationDays(1);
    } else {
      setSubType('Casual Leave');
      setDurationDays(1);
    }
  };

  const previewRoute = computeRouteForRequest(category, subType, Number(durationDays));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      category,
      subType,
      fromDate,
      toDate: category === 'Permission' ? fromDate : toDate,
      durationDays: Number(durationDays),
      durationLabel:
        category === 'Permission'
          ? '1 Hour'
          : category === 'Regularization'
          ? 'Punch Fix'
          : category === 'CompOff'
          ? '+1.0 Credit'
          : `${durationDays} Day${Number(durationDays) > 1 ? 's' : ''}`,
      session: category === 'Permission' ? session : undefined,
      slot:
        category === 'Permission'
          ? session === 'Forenoon'
            ? '08:40 AM – 09:40 AM'
            : '03:10 PM – 04:10 PM'
          : category === 'Regularization'
          ? '08:40 AM -> 05:30 PM (Claimed)'
          : undefined,
      affectedClasses:
        category === 'Leave' ? affectedClasses : 'No lecture alteration required',
      assignedSubstitute: category === 'Leave' ? '' : 'Not Required',
      reason:
        reason.trim() ||
        `Submitted ${subType} request to demonstrate automated multi-level college routing.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1A1C]/50 backdrop-blur-[2px]">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#E5E2DC] shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#EEECE6] flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-2xl text-[#131B1E]">
              Initiate Staff Request (Live Routing)
            </h2>
            <p className="text-xs text-[#6E777A]">
              Watch the route preview adapt automatically based on request type &amp; duration.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] hover:bg-[#EFECE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#F6F5F1] border border-[#E5E2DC]">
            {['Leave', 'Permission', 'Regularization', 'CompOff'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  category === cat
                    ? 'bg-[#0F1A1C] text-white shadow-2xs'
                    : 'text-[#5B6568] hover:text-[#131B1E]'
                }`}
              >
                {cat === 'CompOff' ? 'Comp Off' : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#323C3F] mb-1">Request Sub-Type</label>
              <select
                value={subType}
                onChange={(e) => setSubType(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
              >
                {category === 'Leave' && (
                  <>
                    <option value="Casual Leave">Casual Leave (CL)</option>
                    <option value="Medical Leave">Medical Leave (ML)</option>
                    <option value="On Duty - Research">On Duty - Research</option>
                    <option value="On Duty - Exam">On Duty - Exam</option>
                    <option value="On Duty - Official">On Duty - Official</option>
                  </>
                )}
                {category === 'Permission' && (
                  <>
                    <option value="Afternoon Gate Permission">Afternoon Gate Permission</option>
                    <option value="Forenoon Gate Permission">Forenoon Gate Permission</option>
                    <option value="Campus Gate Pass (Short Exit)">Campus Gate Pass (Short Exit)</option>
                  </>
                )}
                {category === 'Regularization' && (
                  <>
                    <option value="Missed Biometric Check-Out">Missed Biometric Check-Out</option>
                    <option value="Late Entry Exemption">Late Entry Exemption</option>
                  </>
                )}
                {category === 'CompOff' && (
                  <>
                    <option value="Weekend Hackathon / Exam Duty">Weekend Hackathon / Exam Duty</option>
                    <option value="Admission Counseling Sunday">Admission Counseling Sunday</option>
                  </>
                )}
              </select>
            </div>

            {category === 'Leave' ? (
              <div>
                <label className="block text-xs font-semibold text-[#323C3F] mb-1">
                  Duration (Days) — Try &gt;2 Days!
                </label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                >
                  <option value={1}>1 Day</option>
                  <option value={2}>2 Days</option>
                  <option value={3}>3 Days (Escalates to Principal)</option>
                  <option value={5}>5 Days (Escalates to Principal)</option>
                </select>
              </div>
            ) : category === 'Permission' ? (
              <div>
                <label className="block text-xs font-semibold text-[#323C3F] mb-1">Slot Window</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                >
                  <option value="Afternoon">Afternoon (03:10 PM – 04:10 PM)</option>
                  <option value="Forenoon">Forenoon (08:40 AM – 09:40 AM)</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#323C3F] mb-1">Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                />
              </div>
            )}
          </div>

          {category === 'Leave' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#323C3F] mb-1">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#323C3F] mb-1">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                />
              </div>
            </div>
          )}

          {category === 'Leave' && (
            <div>
              <label className="block text-xs font-semibold text-[#323C3F] mb-1">
                Affected Classes / Lab Hours (HOD will alter &amp; assign substitute)
              </label>
              <input
                type="text"
                value={affectedClasses}
                onChange={(e) => setAffectedClasses(e.target.value)}
                className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#323C3F] mb-1">Reason / Notes</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter institutional reason (optional for quick demo)..."
              className="w-full rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
            />
          </div>

          {/* Live Dynamic Route Preview */}
          <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-900 flex items-center gap-1.5">
                <GitMerge className="w-3.5 h-3.5" />
                Computed Approval Traversal ({previewRoute.length} Levels)
              </span>
              <span className="font-mono-code text-[10px] text-teal-800">AUTO-ROUTED</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {previewRoute.map((rId, idx) => (
                <React.Fragment key={`${rId}-${idx}`}>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-teal-200 text-[#131B1E]">
                    {ROLE_MAP[rId]?.shortLabel}
                  </span>
                  {idx < previewRoute.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-teal-700" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFDCD5] text-xs font-semibold text-[#4A5457] hover:bg-[#FAF9F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              Dispatch to {ROLE_MAP[previewRoute[1]]?.shortLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
