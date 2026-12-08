import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  GitMerge,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { HIERARCHY_ROLES } from '../data/hrmsData';

export default function AuthDemoScreen({ onAuthenticated }) {
  const [step, setStep] = useState('login'); // 'login' | 'otp'
  const [selectedRoleId, setSelectedRoleId] = useState('L1_FACULTY');
  const [email, setEmail] = useState('tamilselvan.m@eshwar.edu.in');
  const [password, setPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(['4', '8', '2', '9', '1', '6']);
  const [timer, setTimer] = useState(294);

  const handleSelectRole = (roleId) => {
    setSelectedRoleId(roleId);
    const found = HIERARCHY_ROLES.find((r) => r.id === roleId);
    if (found) setEmail(found.email);
  };

  useEffect(() => {
    if (step !== 'otp') return;
    const id = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [step]);

  const mins = Math.floor(timer / 60);
  const secs = String(timer % 60).padStart(2, '0');

  const handleOtpChange = (idx, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = clean;
    setOtp(next);
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] flex flex-col justify-between p-4 sm:p-8">
      {/* Top Prototype Context Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F1A1C] text-white flex items-center justify-center font-serif-display text-xl shadow-sm">
            C
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-[#131B1E]">
                CampusCore HRMS
              </span>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                CLIENT PROTOTYPE v1.0
              </span>
            </div>
            <p className="text-xs text-[#5B6568]">
              College Staff Governance &amp; Multi-Level Routing Suite
            </p>
          </div>
        </div>

        <button
          onClick={() => onAuthenticated(selectedRoleId)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0F1A1C] text-white hover:bg-[#1B2C2F] transition cursor-pointer shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Skip Auth &amp; Enter Live Demo
        </button>
      </div>

      {/* Main Split Card */}
      <div className="w-full bg-white rounded-3xl border border-[#E5E2DC] shadow-[0_24px_60px_-24px_rgba(15,26,28,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Auth Form */}
        <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6F5F1] border border-[#E5E2DC] text-[11px] font-medium text-[#4A5457] mb-6">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              {step === 'login' ? 'Step 1 of 2 · Institutional SSO' : 'Step 2 of 2 · 2FA Email OTP'}
            </div>

            {step === 'login' ? (
              <>
                <h1 className="font-serif-display text-3xl sm:text-4xl text-[#131B1E] leading-tight">
                  Welcome to Institutional HRMS
                </h1>
                <p className="text-sm text-[#5B6568] mt-2">
                  Select any hierarchy persona below to preview role-scoped sign-in and approval routing.
                </p>

                {/* Quick Role Selector for Client Presentation */}
                <div className="mt-5">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E777A] mb-2">
                    Demo Persona (Hierarchy Level)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {HIERARCHY_ROLES.map((role) => {
                      const active = role.id === selectedRoleId;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => handleSelectRole(role.id)}
                          className={`text-left px-2.5 py-2 rounded-lg border text-xs transition cursor-pointer ${
                            active
                              ? 'bg-[#0F1A1C] text-white border-[#0F1A1C] shadow-xs'
                              : 'bg-[#FAF9F6] text-[#323C3F] border-[#E5E2DC] hover:border-[#BDB8AE]'
                          }`}
                        >
                          <div className="font-semibold truncate">{role.shortLabel}</div>
                          <div className={`text-[10px] truncate ${active ? 'text-teal-200' : 'text-[#737C80]'}`}>
                            {role.name.replace('Dr. ', '').replace('Prof. ', '').replace('Ms. ', '')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStep('otp');
                  }}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#323C3F] mb-1.5">
                      Institutional Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#7B8487] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] text-sm text-[#131B1E] focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#323C3F] mb-1.5">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#7B8487] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] text-sm text-[#131B1E] focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8487] hover:text-[#131B1E] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                  >
                    Continue to OTP Verification
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="font-serif-display text-3xl sm:text-4xl text-[#131B1E] leading-tight">
                  Verify One-Time Passcode
                </h1>
                <p className="text-sm text-[#5B6568] mt-2">
                  A 6-digit security code has been dispatched to{' '}
                  <span className="font-semibold text-[#131B1E]">{email}</span>.
                </p>

                <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    OTP dispatched (pre-filled for demo)
                  </div>
                  <span className="font-mono-code text-xs font-semibold text-emerald-900">
                    {mins}:{secs}
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onAuthenticated(selectedRoleId);
                  }}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#323C3F] mb-2">
                      Enter 6-Digit Verification Code *
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          className="h-12 text-center font-mono-code text-lg font-bold rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] text-[#131B1E] focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                  >
                    Verify &amp; Enter Workspace
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('login')}
                    className="w-full py-2 text-xs font-medium text-[#5B6568] hover:text-[#131B1E] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Sign In
                  </button>
                </form>
              </>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-[#EEECE6] flex items-center justify-between text-[11px] text-[#788184]">
            <span>2FA Biometric &amp; SSO Ready</span>
            <span>Interactive Client Architecture Demo</span>
          </div>
        </div>

        {/* Right Architectural Preview Panel (Non-Generic Deep Pine Canvas) */}
        <div className="lg:col-span-7 bg-[#0F1A1C] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Architectural Grid Pattern */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-teal-200">
              <GitMerge className="w-3.5 h-3.5" />
              Transparent 4-Level Institutional Routing
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl mt-4 leading-tight text-white">
              Every leave, permission &amp; biometric punch{' '}
              <span className="italic text-teal-300">traverses cleanly</span> across levels.
            </h2>
            <p className="text-sm text-slate-300 mt-3 max-w-xl">
              Designed specifically for college governance: Faculty applies, HOD alters class
              substitutes &amp; clears workload, Dean reviews academic schedule, Accounts Team
              manages staff salary amounts, and Principal approves final leaves &amp; salaries.
            </p>
          </div>

          {/* Live Mini Architectural Preview Cards */}
          <div className="relative z-10 my-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/6 border border-white/12 p-4 backdrop-blur-xs">
              <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                <span className="font-semibold text-white">Live Packet Traversal</span>
                <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-teal-500/20 text-teal-200">
                  OD-RESEARCH
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { lvl: 'L1 Faculty', state: 'Submitted', color: 'bg-emerald-400' },
                  { lvl: 'L2 HOD (Class Alter)', state: 'Active Review', color: 'bg-amber-400 animate-pulse' },
                  { lvl: 'L3 Dean Academics', state: 'Queued', color: 'bg-slate-500' },
                  { lvl: 'L4 Principal', state: 'Sanction & Salary Approval', color: 'bg-slate-500' },
                  { lvl: 'L5 Accounts Team', state: 'Salary Prep & Disbursal', color: 'bg-teal-400' },
                ].map((node, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${node.color}`} />
                      <span className="text-slate-200">{node.lvl}</span>
                    </div>
                    <span className="font-mono-code text-[10px] text-slate-400">{node.state}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/6 border border-white/12 p-4 flex flex-col justify-between backdrop-blur-xs">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                  <span className="font-semibold text-white">Attendance &amp; Shift Pulse</span>
                  <Clock className="w-3.5 h-3.5 text-teal-300" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-white">97.4%</span>
                  <span className="text-xs text-emerald-300 font-medium">Excellent Standing</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Biometric check-ins, hourly gate permissions, and comp-off credits reconcile automatically.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
                <div>
                  <div className="text-base font-bold text-white">30</div>
                  <div className="text-[10px] text-slate-400">Working</div>
                </div>
                <div>
                  <div className="text-base font-bold text-emerald-300">27</div>
                  <div className="text-[10px] text-slate-400">Present</div>
                </div>
                <div>
                  <div className="text-base font-bold text-amber-300">01</div>
                  <div className="text-[10px] text-slate-400">Reg. Fix</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-white/10 pt-4">
            <span>Sri Eshwar College Reference Architecture · Redesigned Prototype</span>
            <span className="font-mono-code text-teal-300">5 Roles · Separate Principal &amp; Accounts Logins</span>
          </div>
        </div>
      </div>

      <div className="w-full text-center text-[11px] text-[#788184] pt-4">
        Interactive Prototype Demo · Built to demonstrate end-to-end visual UX and multi-level approval handoffs
      </div>
    </div>
  );
}
