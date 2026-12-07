import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  ArrowRight,
  RotateCcw,
  XCircle,
  Send,
  FileText,
  UserCheck,
  Bell,
  ArrowUpRight,
  Users,
  Download,
  Lock,
} from 'lucide-react';
import { ROLE_MAP, SUBSTITUTE_OPTIONS } from '../data/hrmsData';
import {
  canDownloadApprovedDocument,
  downloadApprovedDocument,
  getDocumentLabel,
} from '../utils/documentPdfExport';

export default function TransferInspectorDrawer({
  request,
  activeRoleId,
  onClose,
  onSwitchRole,
  onAdvanceRequest,
  onSendBackRequest,
  onRejectRequest,
}) {
  const [remark, setRemark] = useState('');
  const [selectedSubstitute, setSelectedSubstitute] = useState('');

  if (!request) return null;

  const isCompleted = request.status === 'Approved' || request.status === 'Rejected';
  const currentHolderRoleId = !isCompleted ? request.route[request.currentStepIndex] : null;
  const currentHolder = currentHolderRoleId ? ROLE_MAP[currentHolderRoleId] : null;
  const isCurrentUserHolder = currentHolderRoleId === activeRoleId;
  const isFinalStep = request.currentStepIndex === request.route.length - 1;
  const nextRoleId = !isFinalStep ? request.route[request.currentStepIndex + 1] : null;
  const nextRole = nextRoleId ? ROLE_MAP[nextRoleId] : null;
  const prevRoleId = request.currentStepIndex > 0 ? request.route[request.currentStepIndex - 1] : null;
  const prevRole = prevRoleId ? ROLE_MAP[prevRoleId] : null;

  const needsHodClassAlter =
    isCurrentUserHolder && currentHolderRoleId === 'L2_HOD' && request.category === 'Leave';

  const effectiveSubstitute =
    selectedSubstitute || request.assignedSubstitute || SUBSTITUTE_OPTIONS[0].label;
  const effectiveSubMeta =
    SUBSTITUTE_OPTIONS.find((s) => s.label === effectiveSubstitute) || SUBSTITUTE_OPTIONS[0];

  const defaultApproveRemark = isFinalStep
    ? 'Final institutional sanction granted. Synced to Attendance & Payroll Ledger.'
    : needsHodClassAlter
    ? `HOD altered timetable: Assigned ${effectiveSubstitute}. Forwarded to ${nextRole?.shortLabel}.`
    : `Verified & cleared. Forwarding to ${nextRole?.shortLabel} (${nextRole?.name}).`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F1A1C]/45 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl bg-[#FAF9F6] h-full shadow-2xl border-l border-[#E5E2DC] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-5 border-b border-[#E5E2DC] flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#0F1A1C] text-white">
                {request.id}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {request.category} · {request.subType}
              </span>
              <StatusPill status={request.status} />
            </div>
            <h2 className="font-serif-display text-2xl text-[#131B1E] mt-2">
              Level Traversal &amp; Message Transfer Log
            </h2>
            <p className="text-xs text-[#5B6568] mt-0.5">
              Originator: <strong className="text-[#131B1E]">{ROLE_MAP[request.applicantId]?.name}</strong> ·{' '}
              {request.fromDate}
              {request.toDate !== request.fromDate ? ` to ${request.toDate}` : ''} ({request.durationLabel})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#4A5457] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Structured Gate Pass / Leave Form Download Gate (Only After Final Approval) */}
          {(request.category === 'Leave' || request.category === 'Permission') && (
            canDownloadApprovedDocument(request) ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-emerald-950">
                      Final Approval Granted — {getDocumentLabel(request)} Ready
                    </div>
                    <p className="text-[11px] text-emerald-900/80 mt-0.5">
                      {request.category === 'Permission'
                        ? 'Download this compact structured Gate Pass PDF to present at the campus security gate.'
                        : 'Download this structured single-page Leave / OD Form PDF for department or HR submission.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadApprovedDocument(request)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download {getDocumentLabel(request)}
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F6F5F1] border border-[#E5E2DC] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#5B6568]">
                  <Lock className="w-4 h-4 text-[#737C80] shrink-0" />
                  <span>
                    <strong className="text-[#131B1E]">{getDocumentLabel(request)}</strong> download unlocks strictly after{' '}
                    <strong>Final Approval</strong> ({request.status === 'Rejected' ? 'Request was declined' : 'currently in review'}).
                  </span>
                </div>
              </div>
            )
          )}

          {/* Live Horizontal Pipeline Visualizer */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5B6568]">
                  Live Institutional Chain ({request.route.length} Levels)
                </h3>
                <p className="text-xs text-[#737C80] mt-0.5">
                  Watch how ownership, HOD class alteration &amp; sign-off transfer across levels
                </p>
              </div>
              {currentHolder && (
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Holding at {currentHolder.shortLabel}
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-1 overflow-x-auto pb-2">
              {request.route.map((roleId, idx) => {
                const role = ROLE_MAP[roleId];
                const stepDone =
                  request.status === 'Approved' || idx < request.currentStepIndex;
                const stepActive = !isCompleted && idx === request.currentStepIndex;
                const stepRejected =
                  request.status === 'Rejected' && idx === request.currentStepIndex;

                return (
                  <React.Fragment key={`${roleId}-${idx}`}>
                    <div className="flex flex-col items-center text-center min-w-[104px] flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 transition ${
                          stepDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : stepRejected
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : stepActive
                            ? 'bg-amber-50 border-amber-500 text-amber-900 animate-node-pulse'
                            : 'bg-[#F6F5F1] border-[#DFDCD5] text-[#858E91]'
                        }`}
                      >
                        {stepDone ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : stepRejected ? (
                          <XCircle className="w-5 h-5" />
                        ) : (
                          `L${role.level}`
                        )}
                      </div>
                      <div className="mt-2 text-[11px] font-bold text-[#131B1E] leading-tight">
                        {role.shortLabel.replace(/^L\d\s·\s/, '')}
                      </div>
                      <div className="text-[10px] text-[#6E777A] mt-0.5 truncate max-w-[104px]">
                        {role.name.replace('Dr. ', '').replace('Prof. ', '')}
                      </div>
                      <div className="mt-1">
                        {stepDone ? (
                          <span className="text-[9px] font-mono-code text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            CLEARED
                          </span>
                        ) : stepActive ? (
                          <span className="text-[9px] font-mono-code text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                            ACTIVE NOW
                          </span>
                        ) : stepRejected ? (
                          <span className="text-[9px] font-mono-code text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                            DECLINED
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono-code text-[#858E91] bg-[#F6F5F1] px-1.5 py-0.5 rounded">
                            QUEUED
                          </span>
                        )}
                      </div>
                    </div>

                    {idx < request.route.length - 1 && (
                      <div className="flex items-center pt-3.5 shrink-0">
                        <div className="w-8 h-[2px] bg-[#DFDCD5] relative overflow-hidden rounded-full">
                          {idx < request.currentStepIndex ? (
                            <div className="absolute inset-0 bg-emerald-500" />
                          ) : idx === request.currentStepIndex - 1 ? (
                            <div className="absolute inset-0 bg-teal-500 animate-packet" />
                          ) : null}
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 -ml-0.5 ${
                            idx < request.currentStepIndex ? 'text-emerald-600' : 'text-[#C5C0B6]'
                          }`}
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Request Payload Summary */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[#737C80] font-medium block">Reason &amp; Justification</span>
              <p className="text-[#131B1E] font-medium mt-1 leading-relaxed">{request.reason}</p>
            </div>
            <div className="space-y-2.5">
              {request.affectedClasses && (
                <div>
                  <span className="text-[#737C80] font-medium block">
                    Affected Timetable / Hours
                  </span>
                  <p className="text-[#131B1E] font-medium mt-0.5">{request.affectedClasses}</p>
                </div>
              )}
              {request.category === 'Leave' && (
                <div>
                  <span className="text-[#737C80] font-medium block">
                    HOD-Assigned Class Substitute
                  </span>
                  {request.assignedSubstitute ? (
                    <p className="text-teal-800 font-semibold mt-0.5">
                      {request.assignedSubstitute}
                    </p>
                  ) : (
                    <p className="text-amber-700 font-semibold mt-0.5">
                      Pending HOD Alteration
                    </p>
                  )}
                </div>
              )}
              {request.slot && (
                <div>
                  <span className="text-[#737C80] font-medium block">Time Window / Punch</span>
                  <p className="font-mono-code text-[#131B1E] font-medium mt-0.5">{request.slot}</p>
                </div>
              )}
              {request.attachment && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F6F5F1] border border-[#E5E2DC] text-[#131B1E] font-medium">
                  <FileText className="w-3.5 h-3.5 text-teal-700" />
                  {request.attachment}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Transfer Action Box */}
          {!isCompleted && currentHolder && (
            <div
              className={`rounded-2xl border p-5 ${
                isCurrentUserHolder
                  ? 'bg-teal-50/70 border-teal-300'
                  : 'bg-amber-50/60 border-amber-200'
              }`}
            >
              {isCurrentUserHolder ? (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-teal-700" />
                      <h4 className="text-sm font-bold text-[#131B1E]">
                        Your Action Required ({currentHolder.shortLabel})
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono-code text-teal-800 bg-white px-2 py-0.5 rounded border border-teal-200">
                      {isFinalStep ? 'FINAL SANCTION' : `NEXT -> ${nextRole?.shortLabel}`}
                    </span>
                  </div>

                  {/* HOD Class Substitute Alteration Control */}
                  {needsHodClassAlter && (
                    <div className="mb-3 p-3.5 rounded-xl bg-white border border-teal-200 space-y-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-[#131B1E]">
                        <Users className="w-3.5 h-3.5 text-teal-700" />
                        Alter Timetable &amp; Assign Class Substitute (HOD Responsibility)
                      </label>
                      <select
                        value={effectiveSubstitute}
                        onChange={(e) => setSelectedSubstitute(e.target.value)}
                        className="w-full rounded-lg border border-[#DFDCD5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#131B1E]"
                      >
                        {SUBSTITUTE_OPTIONS.map((sub) => (
                          <option key={sub.label} value={sub.label}>
                            {sub.label} — {sub.availability}
                          </option>
                        ))}
                      </select>
                      <div className="flex flex-wrap items-center gap-2 text-[10px]">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded-full border ${effectiveSubMeta.statusColor}`}
                        >
                          {effectiveSubMeta.availability}
                        </span>
                        <span className="font-mono-code text-[#5B6568]">
                          Weekly Load: {effectiveSubMeta.weeklyHours}
                        </span>
                        {effectiveSubMeta.recommended && (
                          <span className="font-semibold text-teal-700">
                            ★ Zero Timetable Clash
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder={`Add digital remark to transfer with this ticket (default: "${defaultApproveRemark}")`}
                    className="w-full rounded-xl border border-[#DFDCD5] bg-white px-3.5 py-2.5 text-xs text-[#131B1E] focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => {
                        onAdvanceRequest(
                          request.id,
                          remark.trim() || defaultApproveRemark,
                          needsHodClassAlter ? effectiveSubstitute : undefined
                        );
                        setRemark('');
                        setSelectedSubstitute('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isFinalStep
                        ? 'Approve & Commit to HR Ledger'
                        : needsHodClassAlter
                        ? `Alter Class & Transfer to ${nextRole?.shortLabel}`
                        : `Approve & Transfer to ${nextRole?.shortLabel}`}
                    </button>

                    {prevRole && request.currentStepIndex > 1 && (
                      <button
                        onClick={() => {
                          onSendBackRequest(
                            request.id,
                            remark.trim() ||
                              `Returned to ${prevRole.shortLabel} for additional verification.`
                          );
                          setRemark('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Send Back to {prevRole.shortLabel}
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onRejectRequest(
                          request.id,
                          remark.trim() || 'Declined due to academic schedule conflict.'
                        );
                        setRemark('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold transition cursor-pointer ml-auto"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Decline
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-700" />
                      Currently sitting in {currentHolder.shortLabel}’s inbox ({currentHolder.name})
                    </div>
                    <p className="text-[11px] text-amber-900/80 mt-0.5">
                      You are currently previewing as <strong>{ROLE_MAP[activeRoleId]?.shortLabel}</strong>. Switch
                      into {currentHolder.shortLabel}’s view to approve or transfer this request live.
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchRole(currentHolderRoleId)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F1A1C] text-white text-xs font-semibold hover:bg-[#1E3135] transition cursor-pointer"
                  >
                    Switch to {currentHolder.shortLabel}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Inter-Level Message Transfer Audit Trail */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5B6568] mb-4">
              Message &amp; Handoff Audit Trail
            </h3>
            <div className="space-y-4">
              {request.history.map((entry, index) => {
                const actor = ROLE_MAP[entry.roleId];
                return (
                  <div key={index} className="relative pl-6 pb-4 last:pb-0 border-l-2 border-[#E5E2DC]">
                    <span className="w-3 h-3 rounded-full bg-teal-600 border-2 border-white ring-2 ring-teal-100 absolute -left-[7px] top-0.5" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#131B1E]">{actor?.name}</span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${actor?.badgeBg}`}
                        >
                          {actor?.shortLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-teal-800">
                          · {entry.action}
                        </span>
                      </div>
                      <span className="font-mono-code text-[10px] text-[#737C80]">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#3D474A] mt-1.5 bg-[#FAF9F6] border border-[#EEECE6] rounded-lg px-3 py-2">
                      “{entry.remark}”
                    </p>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-mono-code text-[#5B6568]">
                      <Bell className="w-3 h-3 text-teal-700" />
                      Dispatched: {entry.channel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatusPill({ status }) {
  const styles = {
    Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'In Review': 'bg-amber-50 text-amber-800 border-amber-200',
    Returned: 'bg-sky-50 text-sky-800 border-sky-200',
    Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
        styles[status] || styles['In Review']
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Approved'
            ? 'bg-emerald-600'
            : status === 'Rejected'
            ? 'bg-rose-600'
            : 'bg-amber-600'
        }`}
      />
      {status}
    </span>
  );
}
