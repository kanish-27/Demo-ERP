import React from 'react';
import { Sparkles, ArrowRight, X, CheckCircle2 } from 'lucide-react';

const TOUR_STEPS = [
  {
    step: 1,
    roleId: 'L1_FACULTY',
    nav: 'dashboard',
    title: 'Faculty Applies (10 sec)',
    summary: 'Staff checks live quota & submits Leave/OD with affected class hours—no paper slips.',
    actionLabel: 'Open Faculty Apply Form',
    actionType: 'apply',
  },
  {
    step: 2,
    roleId: 'L2_HOD',
    nav: 'hod_leaves',
    title: 'HOD Alters Class (15 sec)',
    summary: 'HOD sees free faculty slots automatically, assigns a substitute & forwards to Dean.',
    actionLabel: 'Open HOD Class Alter Queue',
  },
  {
    step: 3,
    roleId: 'L3_DEAN',
    nav: 'dean_approvals',
    title: 'Dean Sanctions (5 sec)',
    summary: 'Dean verifies HOD-arranged coverage is intact and approves with 1 click.',
    actionLabel: 'Open Dean Queue',
  },
  {
    step: 4,
    roleId: 'L5_ACCOUNTS',
    nav: 'payroll',
    title: 'Accounts Prepares Salaries',
    summary: 'Accounts Team edits staff Basic, DA/HRA, allowances & LOP amounts and submits to Principal.',
    actionLabel: 'Open Accounts Salary Desk',
  },
  {
    step: 5,
    roleId: 'L4_PRINCIPAL_HR',
    nav: 'salary_approvals',
    title: 'Principal Approves Salaries',
    summary: 'Principal reviews every staff salary prepared by Accounts & grants final approval for disbursal.',
    actionLabel: 'Open Principal Salary Queue',
  },
];

export default function GuidedTourStrip({
  visible,
  activeRoleId,
  onClose,
  onRunStep,
}) {
  if (!visible) return null;

  return (
    <div className="bg-gradient-to-r from-[#0F1A1C] via-[#13292D] to-[#0F1A1C] text-white border-b border-white/15 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="w-full">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-200">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Interactive Client Walkthrough — Click Any Step to Experience How Work Gets Easier</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-lg cursor-pointer"
            title="Hide Guided Tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
          {TOUR_STEPS.map((item) => {
            const isActive = activeRoleId === item.roleId;
            return (
              <button
                key={item.step}
                onClick={() => onRunStep(item)}
                className={`text-left p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-teal-600/25 border-teal-400 shadow-sm'
                    : 'bg-white/6 border-white/12 hover:bg-white/12'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-[10px] font-bold px-2 py-0.5 rounded bg-white/12 text-amber-300">
                      STEP 0{item.step}
                    </span>
                    {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />}
                  </div>
                  <div className="text-xs font-bold text-white mt-1.5">{item.title}</div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-snug">{item.summary}</p>
                </div>
                <div className="mt-2 pt-2 border-t border-white/10 text-[11px] font-semibold text-teal-300 flex items-center gap-1">
                  {item.actionLabel}
                  <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
