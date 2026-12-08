import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  GitBranch,
  Bell,
  Shield,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { HIERARCHY_ROLES, ROLE_MAP, WORKFLOW_BLUEPRINTS } from '../data/hrmsData';

export default function WorkflowBlueprintView({ requests, onInspectRequest, onSwitchRole }) {
  const [selectedTrackId, setSelectedTrackId] = useState(WORKFLOW_BLUEPRINTS[2].id);
  const [simStep, setSimStep] = useState(1);

  const track = WORKFLOW_BLUEPRINTS.find((t) => t.id === selectedTrackId) || WORKFLOW_BLUEPRINTS[0];

  const handleSelectTrack = (id) => {
    setSelectedTrackId(id);
    setSimStep(0);
  };

  const handleNextStep = () => {
    setSimStep((prev) => (prev < track.steps.length - 1 ? prev + 1 : 0));
  };

  const activeSimRole = ROLE_MAP[track.steps[simStep]];
  const nextSimRole =
    simStep < track.steps.length - 1 ? ROLE_MAP[track.steps[simStep + 1]] : null;

  const liveActiveRequests = requests.filter((r) => r.status === 'In Review');

  return (
    <div className="space-y-6">
      {/* Intro Hero Banner */}
      <div className="rounded-3xl bg-[#0F1A1C] text-white p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-teal-200">
              <GitBranch className="w-3.5 h-3.5" />
              Institutional Governance Blueprint
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl mt-3 leading-tight">
              How Every Request Traverses &amp; Transfers Across College Levels
            </h1>
            <p className="text-sm text-slate-300 mt-2">
              This interactive map demonstrates the exact routing rules we will implement: smart
              escalation based on leave type &amp; duration, HOD timetable alteration &amp;
              substitute assignment, send-back loops, and automatic Payroll/Biometric sync.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/8 border border-white/12 px-4 py-3">
              <div className="text-2xl font-bold text-teal-300">{HIERARCHY_ROLES.length}</div>
              <div className="text-[11px] text-slate-300">Hierarchy Levels</div>
            </div>
            <div className="rounded-2xl bg-white/8 border border-white/12 px-4 py-3">
              <div className="text-2xl font-bold text-amber-300">{liveActiveRequests.length}</div>
              <div className="text-[11px] text-slate-300">Tickets In Transit</div>
            </div>
          </div>
        </div>
      </div>

      {/* Before vs With CampusCore Value Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#E5E2DC] p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 mb-2">
            Traditional Manual Process (Current Pain)
          </div>
          <ul className="space-y-1.5 text-xs text-[#4A5457]">
            <li>• Faculty walks between HOD, Dean &amp; Principal offices with paper leave slips.</li>
            <li>• HOD calls 4–5 staff members manually to find who is free for class substitution.</li>
            <li>• HR manually tallies WhatsApp permissions &amp; biometric registers in Excel for payroll.</li>
          </ul>
        </div>
        <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800 mb-2">
            With CampusCore HRMS (Automated Flow)
          </div>
          <ul className="space-y-1.5 text-xs text-[#131B1E]">
            <li>• Smart routing automatically skips unnecessary levels (e.g., 1-hr Permissions stop at HOD).</li>
            <li>• HOD sees zero-clash free faculty availability &amp; alters classes in 1 click.</li>
            <li>• Every approval, class cover &amp; biometric fix syncs straight into monthly Payroll Lock.</li>
          </ul>
        </div>
      </div>

      {/* 5 Institutional Roles Directory */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#131B1E] flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-700" />
              Institutional Authority Matrix (Click Any Role to Preview Their Workspace)
            </h2>
            <p className="text-xs text-[#6E777A] mt-0.5">
              Each person only sees requests routed to their level plus their own personal attendance &amp; quota.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {HIERARCHY_ROLES.map((role, idx) => (
            <button
              key={role.id}
              onClick={() => onSwitchRole(role.id)}
              className="text-left p-4 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] hover:bg-white hover:border-teal-600/50 hover:shadow-sm transition group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${role.badgeBg}`}
                  >
                    {role.shortLabel}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#858E91] group-hover:text-teal-700 transition" />
                </div>
                <div className="text-xs font-bold text-[#131B1E]">{role.name}</div>
                <div className="text-[11px] text-[#5B6568]">{role.roleTitle}</div>
                <p className="text-[11px] text-[#737C80] mt-2 leading-relaxed">{role.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#E5E2DC] flex items-center justify-between text-[10px] font-mono-code text-[#5B6568]">
                <span>NODE 0{idx + 1}</span>
                <span className="text-teal-700 font-semibold group-hover:underline">Enter View</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Packet Traversal Simulator */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-[#131B1E]">
              Interactive Routing Simulator — Pick a Request Type
            </h2>
            <p className="text-xs text-[#6E777A] mt-0.5">
              Demonstrates how different college requests skip or traverse specific approval levels automatically.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              {simStep < track.steps.length - 1 ? 'Simulate Transfer to Next Level' : 'Restart Loop'}
            </button>
            <button
              onClick={() => setSimStep(0)}
              className="p-2 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#4A5457] cursor-pointer"
              title="Reset Simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Track Selector Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {WORKFLOW_BLUEPRINTS.map((item) => {
            const selected = item.id === selectedTrackId;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTrack(item.id)}
                className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                  selected
                    ? 'bg-[#0F1A1C] text-white border-[#0F1A1C] shadow-sm'
                    : 'bg-[#FAF9F6] text-[#131B1E] border-[#E5E2DC] hover:border-[#BDB8AE]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono-code text-[10px] font-semibold px-2 py-0.5 rounded ${
                      selected ? 'bg-teal-500/20 text-teal-200' : 'bg-[#EFECE4] text-[#4A5457]'
                    }`}
                  >
                    {item.code}
                  </span>
                  <span className={`text-[10px] ${selected ? 'text-slate-300' : 'text-[#6E777A]'}`}>
                    {item.steps.length} Levels · {item.sla}
                  </span>
                </div>
                <div className="text-xs font-bold mt-2">{item.title}</div>
                <div
                  className={`text-[11px] mt-1 line-clamp-2 ${
                    selected ? 'text-slate-300' : 'text-[#6E777A]'
                  }`}
                >
                  {item.summary}
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Node Chain */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E2DC] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2 text-xs text-[#323C3F]">
              <Shield className="w-4 h-4 text-teal-700" />
              <strong>Routing Rule:</strong> {track.rule}
            </div>
            <div className="flex items-center gap-1.5">
              {track.channels.map((ch) => (
                <span
                  key={ch}
                  className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-white border border-[#E5E2DC] text-[#4A5457]"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {track.steps.map((roleId, idx) => {
              const role = ROLE_MAP[roleId];
              const isPast = idx < simStep;
              const isCurrent = idx === simStep;
              return (
                <React.Fragment key={`${roleId}-${idx}`}>
                  <button
                    onClick={() => setSimStep(idx)}
                    className={`flex-1 text-left p-4 rounded-xl border-2 transition cursor-pointer ${
                      isCurrent
                        ? 'bg-white border-teal-600 shadow-md'
                        : isPast
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-white/70 border-[#E5E2DC] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono-code text-[10px] font-bold text-[#5B6568]">
                        HOP {idx + 1}
                      </span>
                      {isPast ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isCurrent ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-ping" />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D4D0C7]" />
                      )}
                    </div>
                    <div className="text-xs font-bold text-[#131B1E]">{track.stepLabels[idx]}</div>
                    <div className="text-[11px] font-medium text-teal-800 mt-0.5">
                      {role.shortLabel}
                    </div>
                    <div className="text-[10px] text-[#6E777A] mt-0.5 truncate">{role.name}</div>
                  </button>

                  {idx < track.steps.length - 1 && (
                    <div className="hidden md:flex items-center justify-center shrink-0 px-1">
                      <div className="w-8 h-[2px] bg-[#D4D0C7] relative overflow-hidden">
                        {isPast && <div className="absolute inset-0 bg-emerald-500" />}
                        {isCurrent && <div className="absolute inset-0 bg-teal-600 animate-packet" />}
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 -ml-1 ${
                          isPast || isCurrent ? 'text-teal-700' : 'text-[#BDB8AE]'
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Current Node Payload Readout */}
          <div className="mt-5 rounded-xl bg-white border border-[#E5E2DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#131B1E]">
                <Bell className="w-4 h-4 text-teal-700" />
                Active Packet at {activeSimRole?.shortLabel} ({activeSimRole?.name})
              </div>
              <p className="text-xs text-[#4A5457]">
                {nextSimRole
                  ? `When ${activeSimRole?.shortLabel} clicks "Approve & Forward", the signed digital packet + remark immediately transfers to ${nextSimRole.shortLabel} (${nextSimRole.name}) via Portal Push & Email.`
                  : `Final Node Reached! ${activeSimRole?.shortLabel} commits the verified decision to the Biometric Attendance Register & Monthly Payroll Engine.`}
              </p>
            </div>
            <button
              onClick={() => onSwitchRole(activeSimRole.id)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] hover:bg-[#EFECE4] text-xs font-semibold text-[#131B1E] cursor-pointer"
            >
              Open {activeSimRole?.shortLabel} View
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Tickets Currently Traversing the System */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
        <h2 className="text-sm font-bold text-[#131B1E] mb-3">
          Live Tickets Currently In Transit (Click to Inspect &amp; Advance)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {liveActiveRequests.map((req) => {
            const holder = ROLE_MAP[req.route[req.currentStepIndex]];
            return (
              <div
                key={req.id}
                onClick={() => onInspectRequest(req.id)}
                className="p-4 rounded-xl border border-[#E5E2DC] bg-[#FAF9F6] hover:bg-white hover:border-teal-600/50 transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] font-bold text-[#131B1E]">
                      {req.id}
                    </span>
                    <span className="text-[11px] font-semibold text-teal-800">{req.subType}</span>
                  </div>
                  <p className="text-xs text-[#5B6568] truncate mt-1">{req.reason}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    {req.route.map((rId, idx) => (
                      <span
                        key={`${rId}-${idx}`}
                        className={`h-1.5 flex-1 max-w-[36px] rounded-full ${
                          idx < req.currentStepIndex
                            ? 'bg-emerald-500'
                            : idx === req.currentStepIndex
                            ? 'bg-amber-500'
                            : 'bg-[#DFDCD5]'
                        }`}
                      />
                    ))}
                    <span className="text-[10px] font-medium text-amber-800 ml-1">
                      At {holder?.shortLabel}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-teal-700 inline-flex items-center gap-1">
                  Inspect
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
