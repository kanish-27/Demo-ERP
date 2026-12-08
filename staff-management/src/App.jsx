import React, { useState } from 'react';
import {
  LayoutDashboard,
  GitMerge,
  CalendarDays,
  Clock,
  FileCheck2,
  RefreshCw,
  Award,
  Calendar,
  IndianRupee,
  LogOut,
  Search,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  Menu,
  X,
  Bell,
  Users,
  CheckSquare,
} from 'lucide-react';
import {
  HIERARCHY_ROLES,
  INITIAL_STAFF_SALARIES,
  ROLE_MAP,
  ROLE_TABS,
  INITIAL_REQUESTS,
  computeRouteForRequest,
  createInitialOdProof,
  isOnDutyRequest,
} from './data/hrmsData';
import AuthDemoScreen from './components/AuthDemoScreen';
import DashboardView from './components/DashboardView';
import WorkflowBlueprintView from './components/WorkflowBlueprintView';
import {
  LeavesView,
  PermissionsView,
  ApplyRequestModal,
} from './components/LeavesAndPermissionsView';
import {
  AttendanceView,
  RegularizationView,
  CompOffView,
  CalendarView,
  PayrollView,
  PrincipalSalaryApprovalView,
} from './components/AttendanceAndOpsView';
import {
  RoleApprovalQueueView,
  RosterCoverageView,
  CampusLedgerView,
} from './components/RoleScopedViews';
import TransferInspectorDrawer from './components/TransferInspectorDrawer';
import GuidedTourStrip from './components/GuidedTourStrip';

const ICON_MAP = {
  LayoutDashboard,
  GitMerge,
  CalendarDays,
  Clock,
  FileCheck2,
  RefreshCw,
  Award,
  Calendar,
  IndianRupee,
  Users,
  CheckSquare,
  ShieldCheck,
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeRoleId, setActiveRoleId] = useState('L1_FACULTY');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [salaries, setSalaries] = useState(INITIAL_STAFF_SALARIES);
  const [inspectedRequestId, setInspectedRequestId] = useState(null);
  const [applyModalCategory, setApplyModalCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [transferToast, setTransferToast] = useState(null);
  const [showTour, setShowTour] = useState(true);
  const [showBellMenu, setShowBellMenu] = useState(false);

  const activeRole = ROLE_MAP[activeRoleId] || HIERARCHY_ROLES[0];
  const roleNavItems = ROLE_TABS[activeRoleId] || ROLE_TABS.L1_FACULTY;
  const inspectedRequest = requests.find((r) => r.id === inspectedRequestId) || null;

  const switchActiveRole = (nextRoleId, targetNav) => {
    setActiveRoleId(nextRoleId);
    const allowedIds = (ROLE_TABS[nextRoleId] || []).map((t) => t.id);
    if (targetNav && (allowedIds.includes(targetNav) || targetNav === 'blueprint')) {
      setActiveNav(targetNav);
    } else if (activeNav !== 'blueprint' && !allowedIds.includes(activeNav)) {
      setActiveNav('dashboard');
    }
  };

  const showTransferNotification = (payload) => {
    setTransferToast(payload);
    setTimeout(() => {
      setTransferToast((current) => (current?.id === payload.id ? null : current));
    }, 6500);
  };

  const isOdProofWaitingAt = (req, roleId) =>
    isOnDutyRequest(req) &&
    req.odProof?.status === 'In Verification' &&
    req.odProof.route?.[req.odProof.currentStepIndex] === roleId;

  const countPendingForRole = (roleId) => {
    const reqPending = requests.filter(
      (r) =>
        (r.status === 'In Review' && r.route[r.currentStepIndex] === roleId) ||
        isOdProofWaitingAt(r, roleId)
    ).length;
    if (roleId === 'L4_PRINCIPAL_HR') {
      const salaryPending = salaries.filter(
        (s) => s.approvalStatus === 'Pending Principal Approval'
      ).length;
      return reqPending + salaryPending;
    }
    if (roleId === 'L5_ACCOUNTS') {
      return salaries.filter(
        (s) => s.approvalStatus === 'Draft (Accounts)' || s.approvalStatus === 'Returned by Principal'
      ).length;
    }
    return reqPending;
  };

  const getTabQueueCount = (queueKey) => {
    if (!queueKey) return 0;
    const isWaitingAt = (req, rId) =>
      req.status === 'In Review' && req.route[req.currentStepIndex] === rId;

    if (queueKey === 'hod_leaves')
      return requests.filter(
        (r) => (r.category === 'Leave' && isWaitingAt(r, 'L2_HOD')) || isOdProofWaitingAt(r, 'L2_HOD')
      ).length;
    if (queueKey === 'hod_permissions')
      return requests.filter((r) => r.category === 'Permission' && isWaitingAt(r, 'L2_HOD'))
        .length;
    if (queueKey === 'hod_reg')
      return requests.filter(
        (r) =>
          (r.category === 'Regularization' || r.category === 'CompOff') &&
          isWaitingAt(r, 'L2_HOD')
      ).length;
    if (queueKey === 'dean')
      return requests.filter((r) => isWaitingAt(r, 'L3_DEAN') || isOdProofWaitingAt(r, 'L3_DEAN')).length;
    if (queueKey === 'exec')
      return requests.filter(
        (r) => isWaitingAt(r, 'L4_PRINCIPAL_HR') || isOdProofWaitingAt(r, 'L4_PRINCIPAL_HR')
      ).length;
    if (queueKey === 'salary_principal')
      return salaries.filter((s) => s.approvalStatus === 'Pending Principal Approval').length;
    if (queueKey === 'salary_accounts')
      return salaries.filter(
        (s) => s.approvalStatus === 'Draft (Accounts)' || s.approvalStatus === 'Returned by Principal'
      ).length;
    return 0;
  };

  const handleAdvanceRequest = (reqId, remark, assignedSubstitute) => {
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;
        const actingRoleId = req.route[req.currentStepIndex];
        const isLast = req.currentStepIndex >= req.route.length - 1;
        const nextRoleId = !isLast ? req.route[req.currentStepIndex + 1] : null;
        const nextRole = nextRoleId ? ROLE_MAP[nextRoleId] : null;
        const isHodAlter = actingRoleId === 'L2_HOD' && Boolean(assignedSubstitute);

        showTransferNotification({
          id: `${reqId}-${Date.now()}`,
          reqId,
          fromLabel: ROLE_MAP[actingRoleId]?.shortLabel,
          toLabel: nextRole ? nextRole.shortLabel : 'HR & Payroll Ledger',
          toRoleId: nextRoleId,
          message: isLast
            ? req.category === 'Permission'
              ? `${reqId} finalized! Gate Pass is ready to download.`
              : req.category === 'Leave'
              ? `${reqId} finalized! Leave Form is ready to download.`
              : `${reqId} finalized and committed to Attendance & Payroll!`
            : isHodAlter
            ? `${reqId}: Class altered & transferred to ${nextRole.shortLabel}`
            : `${reqId} approved & transferred to ${nextRole.shortLabel}`,
        });

        return {
          ...req,
          assignedSubstitute: assignedSubstitute || req.assignedSubstitute,
          currentStepIndex: isLast ? req.route.length : req.currentStepIndex + 1,
          status: isLast ? 'Approved' : 'In Review',
          history: [
            ...req.history,
            {
              stepIndex: req.currentStepIndex,
              roleId: actingRoleId,
              action: isLast
                ? 'Final Approval'
                : isHodAlter
                ? 'Altered Class & Forwarded'
                : 'Approved & Forwarded',
              timestamp: `Today, ${now}`,
              remark,
              channel: nextRole
                ? isHodAlter
                  ? `Portal + Substitute Alert -> ${nextRole.shortLabel}`
                  : `Portal Push + Email -> ${nextRole.shortLabel}`
                : 'Biometric & Payroll Sync Complete',
            },
          ],
        };
      })
    );
  };

  const handleSendBackRequest = (reqId, remark) => {
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;
        const actingRoleId = req.route[req.currentStepIndex];
        const targetIndex = Math.max(1, req.currentStepIndex - 1);
        const targetRole = ROLE_MAP[req.route[targetIndex]];

        showTransferNotification({
          id: `${reqId}-${Date.now()}`,
          reqId,
          fromLabel: ROLE_MAP[actingRoleId]?.shortLabel,
          toLabel: targetRole?.shortLabel,
          toRoleId: targetRole?.id,
          message: `${reqId} sent back to ${targetRole?.shortLabel} for clarification`,
        });

        return {
          ...req,
          currentStepIndex: targetIndex,
          status: 'In Review',
          history: [
            ...req.history,
            {
              stepIndex: req.currentStepIndex,
              roleId: actingRoleId,
              action: 'Returned for Clarification',
              timestamp: `Today, ${now}`,
              remark,
              channel: `Returned -> ${targetRole?.shortLabel}`,
            },
          ],
        };
      })
    );
  };

  const handleRejectRequest = (reqId, remark) => {
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;
        const actingRoleId = req.route[req.currentStepIndex];

        showTransferNotification({
          id: `${reqId}-${Date.now()}`,
          reqId,
          fromLabel: ROLE_MAP[actingRoleId]?.shortLabel,
          toLabel: 'L1 · Originator',
          toRoleId: req.applicantId,
          message: `${reqId} declined at ${ROLE_MAP[actingRoleId]?.shortLabel}`,
        });

        return {
          ...req,
          status: 'Rejected',
          history: [
            ...req.history,
            {
              stepIndex: req.currentStepIndex,
              roleId: actingRoleId,
              action: 'Declined',
              timestamp: `Today, ${now}`,
              remark,
              channel: 'Portal Alert -> Originator',
            },
          ],
        };
      })
    );
  };

  const handleCreateRequest = (formData) => {
    const route = computeRouteForRequest(
      formData.category,
      formData.subType,
      formData.durationDays
    );
    const nextNum = 419 + requests.length;
    const newId = `REQ-2026-${nextNum}`;
    const nextHolder = ROLE_MAP[route[1]];
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const created = {
      id: newId,
      ...formData,
      applicantId: 'L1_FACULTY',
      attachment: formData.subType.includes('Research') ? 'Conference_Invite.pdf' : null,
      route,
      currentStepIndex: 1,
      status: 'In Review',
      createdAt: `Today, ${now}`,
      ...(isOnDutyRequest(formData) ? { odProof: createInitialOdProof() } : {}),
      history: [
        {
          stepIndex: 0,
          roleId: 'L1_FACULTY',
          action: 'Submitted',
          timestamp: `Today, ${now}`,
          remark: formData.reason,
          channel: `Portal + Email -> ${nextHolder?.shortLabel}`,
        },
      ],
    };

    setRequests((prev) => [created, ...prev]);
    setApplyModalCategory(null);
    setInspectedRequestId(newId);

    showTransferNotification({
      id: `${newId}-${Date.now()}`,
      reqId: newId,
      fromLabel: 'L1 · Faculty',
      toLabel: nextHolder?.shortLabel,
      toRoleId: nextHolder?.id,
      message: `${newId} created & dispatched to ${nextHolder?.shortLabel}`,
    });
  };

  const handleUploadOdProof = (reqId, { fileName, fileSize, fileUrl, docType, remark }) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;
        const baseProof = req.odProof || createInitialOdProof();
        return {
          ...req,
          odProof: {
            ...baseProof,
            status: 'In Verification',
            docType: docType || 'OD Attendance / Completion Certificate',
            fileName,
            fileSize: fileSize || 'PDF Document',
            fileUrl: fileUrl || '',
            remark: remark || 'Uploaded post-OD return document for verification.',
            uploadedAt: `Today, ${now}`,
            route: ['L2_HOD', 'L3_DEAN', 'L4_PRINCIPAL_HR'],
            currentStepIndex: 0,
            lopCleared: false,
            history: [
              ...(baseProof.history || []),
              {
                roleId: 'L1_FACULTY',
                action: 'Uploaded Post-OD Document',
                timestamp: `Today, ${now}`,
                remark: `${docType || 'OD Proof'} (${fileName}): ${remark || 'Submitted on return from OD to avoid LOP.'}`,
              },
            ],
          },
        };
      })
    );
    showTransferNotification({
      id: `od-up-${reqId}-${Date.now()}`,
      reqId,
      fromLabel: 'L1 · Faculty',
      toLabel: 'L2 · HOD',
      toRoleId: 'L2_HOD',
      message: `${reqId}: Post-OD proof uploaded & sent to HOD -> Dean -> Principal for LOP clearance.`,
    });
  };

  const handleVerifyOdProof = (reqId, remark) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let completed = false;
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId || !req.odProof) return req;
        const proof = req.odProof;
        const route = proof.route || ['L2_HOD', 'L3_DEAN', 'L4_PRINCIPAL_HR'];
        const actingRoleId = route[proof.currentStepIndex];
        const isLast = proof.currentStepIndex >= route.length - 1;
        const nextRoleId = !isLast ? route[proof.currentStepIndex + 1] : null;
        const nextRole = nextRoleId ? ROLE_MAP[nextRoleId] : null;
        completed = isLast;

        showTransferNotification({
          id: `od-ver-${reqId}-${Date.now()}`,
          reqId,
          fromLabel: ROLE_MAP[actingRoleId]?.shortLabel,
          toLabel: nextRole ? nextRole.shortLabel : '0 LOP Confirmed',
          toRoleId: nextRoleId,
          message: isLast
            ? `${reqId}: Post-OD proof approved by Principal! Protected from Loss of Pay (0 LOP).`
            : `${reqId}: OD return proof verified by ${ROLE_MAP[actingRoleId]?.shortLabel} -> forwarded to ${nextRole.shortLabel}.`,
        });

        return {
          ...req,
          odProof: {
            ...proof,
            currentStepIndex: isLast ? route.length : proof.currentStepIndex + 1,
            status: isLast ? 'Verified' : 'In Verification',
            lopCleared: isLast,
            history: [
              ...(proof.history || []),
              {
                roleId: actingRoleId,
                action: isLast ? 'Final OD Proof Approved (0 LOP)' : 'OD Proof Verified & Forwarded',
                timestamp: `Today, ${now}`,
                remark:
                  remark?.trim() ||
                  (isLast
                    ? 'Verified post-OD document. Sanctioned as On-Duty with 0 Loss of Pay.'
                    : `Document verified. Forwarding to ${nextRole?.shortLabel}.`),
              },
            ],
          },
        };
      })
    );

    if (completed) {
      setSalaries((prev) =>
        prev.map((s) =>
          s.empCode === 'FAC-CSE-104'
            ? {
                ...s,
                lopDays: 0,
                lopDeduction: 0,
                accountsNote: `${s.accountsNote ? `${s.accountsNote} · ` : ''}Post-OD proof verified by Principal (${reqId} · 0 LOP).`,
              }
            : s
        )
      );
    }
  };

  const handleReturnOdProof = (reqId, remark) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId || !req.odProof) return req;
        const proof = req.odProof;
        const actingRoleId = (proof.route || ['L2_HOD', 'L3_DEAN', 'L4_PRINCIPAL_HR'])[
          proof.currentStepIndex
        ];
        return {
          ...req,
          odProof: {
            ...proof,
            status: 'Returned',
            currentStepIndex: 0,
            lopCleared: false,
            history: [
              ...(proof.history || []),
              {
                roleId: actingRoleId,
                action: 'Returned OD Proof for Re-upload',
                timestamp: `Today, ${now}`,
                remark: remark?.trim() || 'Document unclear or incomplete. Please re-upload OD proof.',
              },
            ],
          },
        };
      })
    );
    showTransferNotification({
      id: `od-ret-${reqId}-${Date.now()}`,
      reqId,
      fromLabel: activeRole.shortLabel,
      toLabel: 'L1 · Faculty',
      toRoleId: 'L1_FACULTY',
      message: `${reqId}: OD return document returned to staff for re-upload.`,
    });
  };

  const handleUpdateSalary = (empCode, updatedFields, submitNow = false) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let staffName = empCode;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.empCode !== empCode) return s;
        staffName = s.name;
        return {
          ...s,
          ...updatedFields,
          approvalStatus: submitNow ? 'Pending Principal Approval' : 'Draft (Accounts)',
          submittedBy: submitNow ? `${activeRole.name} (Accounts)` : s.submittedBy,
          submittedAt: submitNow ? `Today, ${now}` : s.submittedAt,
          principalRemark: submitNow ? '' : s.principalRemark,
        };
      })
    );
    showTransferNotification({
      id: `sal-${empCode}-${Date.now()}`,
      reqId: empCode,
      fromLabel: 'L5 · Accounts Team',
      toLabel: submitNow ? 'L4 · Principal' : 'Accounts Draft',
      toRoleId: submitNow ? 'L4_PRINCIPAL_HR' : null,
      message: submitNow
        ? `Salary details for ${staffName} updated & submitted to Principal for approval.`
        : `Saved salary draft for ${staffName}.`,
    });
  };

  const handleSubmitSalaryToPrincipal = (empCode) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let staffName = empCode;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.empCode !== empCode) return s;
        staffName = s.name;
        return {
          ...s,
          approvalStatus: 'Pending Principal Approval',
          submittedBy: `${activeRole.name} (Accounts)`,
          submittedAt: `Today, ${now}`,
          principalRemark: '',
        };
      })
    );
    showTransferNotification({
      id: `sal-sub-${empCode}-${Date.now()}`,
      reqId: empCode,
      fromLabel: 'L5 · Accounts Team',
      toLabel: 'L4 · Principal',
      toRoleId: 'L4_PRINCIPAL_HR',
      message: `Salary sheet for ${staffName} sent to Principal for approval.`,
    });
  };

  const handleSubmitAllDraftsToPrincipal = () => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let count = 0;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.approvalStatus !== 'Draft (Accounts)' && s.approvalStatus !== 'Returned by Principal') {
          return s;
        }
        count += 1;
        return {
          ...s,
          approvalStatus: 'Pending Principal Approval',
          submittedBy: `${activeRole.name} (Accounts)`,
          submittedAt: `Today, ${now}`,
          principalRemark: '',
        };
      })
    );
    if (count > 0) {
      showTransferNotification({
        id: `sal-batch-${Date.now()}`,
        reqId: `${count} STAFF`,
        fromLabel: 'L5 · Accounts Team',
        toLabel: 'L4 · Principal',
        toRoleId: 'L4_PRINCIPAL_HR',
        message: `Submitted ${count} staff salary sheet(s) to Principal for approval.`,
      });
    }
  };

  const handleApproveSalary = (empCode, remark) => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let staffName = empCode;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.empCode !== empCode) return s;
        staffName = s.name;
        return {
          ...s,
          approvalStatus: 'Approved by Principal',
          principalRemark: remark || 'Approved for bank disbursal.',
          approvedBy: `${activeRole.name} (Principal)`,
          approvedAt: `Today, ${now}`,
        };
      })
    );
    showTransferNotification({
      id: `sal-app-${empCode}-${Date.now()}`,
      reqId: empCode,
      fromLabel: 'L4 · Principal',
      toLabel: 'L5 · Accounts Team',
      toRoleId: 'L5_ACCOUNTS',
      message: `Principal approved ${staffName}'s salary! Ready in Accounts Team payroll.`,
    });
  };

  const handleReturnSalary = (empCode, remark) => {
    let staffName = empCode;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.empCode !== empCode) return s;
        staffName = s.name;
        return {
          ...s,
          approvalStatus: 'Returned by Principal',
          principalRemark: remark,
        };
      })
    );
    showTransferNotification({
      id: `sal-ret-${empCode}-${Date.now()}`,
      reqId: empCode,
      fromLabel: 'L4 · Principal',
      toLabel: 'L5 · Accounts Team',
      toRoleId: 'L5_ACCOUNTS',
      message: `Principal returned ${staffName}'s salary to Accounts Team for revision.`,
    });
  };

  const handleApproveAllPendingSalaries = () => {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    let count = 0;
    setSalaries((prev) =>
      prev.map((s) => {
        if (s.approvalStatus !== 'Pending Principal Approval') return s;
        count += 1;
        return {
          ...s,
          approvalStatus: 'Approved by Principal',
          principalRemark: 'Approved for bank disbursal.',
          approvedBy: `${activeRole.name} (Principal)`,
          approvedAt: `Today, ${now}`,
        };
      })
    );
    if (count > 0) {
      showTransferNotification({
        id: `sal-app-all-${Date.now()}`,
        reqId: `${count} STAFF`,
        fromLabel: 'L4 · Principal',
        toLabel: 'L5 · Accounts Team',
        toRoleId: 'L5_ACCOUNTS',
        message: `Principal approved all ${count} pending staff salaries!`,
      });
    }
  };

  const handleResetDemo = () => {
    setRequests(INITIAL_REQUESTS);
    setSalaries(INITIAL_STAFF_SALARIES);
    switchActiveRole('L1_FACULTY', 'dashboard');
    setInspectedRequestId(null);
    setTransferToast(null);
  };

  if (!isAuthenticated) {
    return (
      <AuthDemoScreen
        onAuthenticated={(roleId) => {
          switchActiveRole(roleId, 'dashboard');
          setIsAuthenticated(true);
        }}
      />
    );
  }

  const matchingSearch = searchQuery.trim()
    ? requests.filter(
        (r) =>
          r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.subType.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.reason.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen flex bg-[#F6F5F1] text-[#131B1E]">
      {/* Role-Scoped Sidebar (Deep Obsidian Pine) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0F1A1C] text-white flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* College Brand */}
          <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-serif-display text-xl shadow-sm">
                E
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-white leading-tight">
                  CampusCore HRMS
                </div>
                <div className="text-[10px] text-teal-200/80">
                  Sri Eshwar College · Prototype
                </div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current Login Scope Pill */}
          <div className="px-4 pt-4 pb-2">
            <div className="px-3 py-2 rounded-xl bg-white/6 border border-white/10">
              <div className="text-[10px] font-mono-code uppercase tracking-wider text-teal-300">
                Active Login Scope
              </div>
              <div className="text-xs font-bold text-white mt-0.5">{activeRole.shortLabel}</div>
              <div className="text-[10px] text-slate-400 truncate">{activeRole.roleTitle}</div>
            </div>
          </div>

          {/* Strictly Role-Scoped Navigation */}
          <nav className="p-3 space-y-1">
            {roleNavItems.map((item) => {
              const Icon = ICON_MAP[item.icon] || LayoutDashboard;
              const active = activeNav === item.id;
              const badgeCount = getTabQueueCount(item.queueBadge);
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span
                      className={`font-mono-code text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        active ? 'bg-white text-teal-900' : 'bg-amber-400 text-[#0F1A1C]'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Auth / Reset Controls */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setIsAuthenticated(false)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Replay Login &amp; OTP Flow
          </button>
          <button
            onClick={handleResetDemo}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] text-slate-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Prototype Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Demo Hierarchy Switcher Ribbon */}
        <div className="bg-[#0F1A1C] lg:bg-white border-b border-[#E5E2DC] px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="w-full flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-1.5 rounded-lg bg-white/10 text-white"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-300 lg:text-teal-800">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Switch Login View:
                </span>
              </div>
              <button
                onClick={() => setActiveNav('blueprint')}
                className={`xl:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  activeNav === 'blueprint'
                    ? 'bg-teal-700 text-white'
                    : 'bg-teal-50 text-teal-800 border border-teal-200'
                }`}
              >
                <GitMerge className="w-3 h-3" />
                Level Map
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {HIERARCHY_ROLES.map((role) => {
                const isSelected = role.id === activeRoleId;
                const pendingCount = countPendingForRole(role.id);
                return (
                  <button
                    key={role.id}
                    onClick={() => switchActiveRole(role.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F1A1C] text-white border-[#0F1A1C] shadow-2xs'
                        : 'bg-white text-[#323C3F] border-[#DFDCD5] hover:border-teal-600'
                    }`}
                  >
                    <span>{role.shortLabel}</span>
                    {pendingCount > 0 && (
                      <span
                        className={`font-mono-code text-[10px] px-1.5 py-0.2 rounded-full ${
                          isSelected
                            ? 'bg-amber-400 text-[#0F1A1C] font-bold'
                            : 'bg-amber-100 text-amber-900 font-bold'
                        }`}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                onClick={() => setShowTour((v) => !v)}
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ml-1 ${
                  showTour
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-white text-[#323C3F] border-[#DFDCD5] hover:bg-[#FAF9F6]'
                }`}
              >
                {showTour ? 'Hide Guided Tour' : 'Guided Tour'}
              </button>
              <button
                onClick={() => setActiveNav('blueprint')}
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  activeNav === 'blueprint'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100'
                }`}
              >
                <GitMerge className="w-3.5 h-3.5" />
                4-Level Flow Map
              </button>
            </div>
          </div>
        </div>

        {/* Guided Client Tour Strip */}
        <GuidedTourStrip
          visible={showTour}
          activeRoleId={activeRoleId}
          onClose={() => setShowTour(false)}
          onRunStep={(stepItem) => {
            switchActiveRole(stepItem.roleId, stepItem.nav);
            if (stepItem.actionType === 'apply') {
              setApplyModalCategory('Leave');
            }
          }}
        />

        {/* Sub-header Search & Active Persona */}
        <header className="bg-white/80 backdrop-blur-xs border-b border-[#E5E2DC] px-4 sm:px-6 lg:px-8 py-3 sticky top-0 z-20">
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#737C80] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket ID (e.g. REQ-2026-418), leave, or reason..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] text-xs text-[#131B1E] focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              {matchingSearch.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#DFDCD5] shadow-xl z-30 divide-y divide-[#F2EFE8]">
                  {matchingSearch.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setInspectedRequestId(item.id);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FAF9F6] flex items-center justify-between text-xs cursor-pointer"
                    >
                      <div>
                        <span className="font-mono-code font-bold text-[#131B1E]">{item.id}</span>
                        <span className="ml-2 text-[#4A5457]">{item.subType}</span>
                      </div>
                      <span className="text-teal-700 font-semibold">Trace →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 relative">
              <button
                onClick={() => setShowBellMenu((v) => !v)}
                className="relative p-2 rounded-xl border border-[#DFDCD5] bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#323C3F] cursor-pointer"
                title="View Transfers & Notifications for Active Role"
              >
                <Bell className="w-4 h-4" />
                {countPendingForRole(activeRoleId) > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1.5 right-1.5" />
                )}
              </button>

              {showBellMenu && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-[#DFDCD5] shadow-2xl z-30 p-4 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#EEECE6] pb-2">
                    <span className="text-xs font-bold text-[#131B1E]">
                      Role Alerts ({activeRole.shortLabel})
                    </span>
                    <button
                      onClick={() => setShowBellMenu(false)}
                      className="text-[11px] text-[#6E777A] hover:text-[#131B1E] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {requests
                    .filter((r) => r.route.includes(activeRoleId))
                    .slice(0, 4)
                    .map((r) => {
                      const waitingHere =
                        r.status === 'In Review' && r.route[r.currentStepIndex] === activeRoleId;
                      return (
                        <button
                          key={r.id}
                          onClick={() => {
                            setInspectedRequestId(r.id);
                            setShowBellMenu(false);
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE4] transition text-xs cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono-code font-bold text-[#131B1E]">{r.id}</span>
                            <span
                              className={`text-[10px] font-semibold ${
                                waitingHere ? 'text-amber-700' : 'text-teal-700'
                              }`}
                            >
                              {waitingHere ? 'Action Required' : r.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#4A5457] truncate mt-0.5">
                            {r.subType} · {r.history[r.history.length - 1]?.channel}
                          </div>
                        </button>
                      );
                    })}
                </div>
              )}

              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-[#131B1E]">{activeRole.name}</div>
                <div className="text-[11px] text-[#6E777A]">
                  {activeRole.roleTitle} · {activeRole.empCode}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#0F1A1C] text-white text-xs font-bold flex items-center justify-center">
                {activeRole.initials}
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="w-full">
            {activeNav === 'dashboard' && (
              <DashboardView
                activeRole={activeRole}
                requests={requests}
                salaries={salaries}
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onNavigate={(nav) => {
                  const allowed = roleNavItems.map((t) => t.id);
                  if (nav === 'blueprint' || allowed.includes(nav)) {
                    setActiveNav(nav);
                  } else {
                    setActiveNav('dashboard');
                  }
                }}
                onQuickApprove={handleAdvanceRequest}
                onVerifyOdProof={handleVerifyOdProof}
                onReturnOdProof={handleReturnOdProof}
                onApproveSalary={handleApproveSalary}
                onSubmitSalaryToPrincipal={handleSubmitSalaryToPrincipal}
              />
            )}

            {activeNav === 'blueprint' && (
              <WorkflowBlueprintView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onSwitchRole={(rId) => switchActiveRole(rId, 'dashboard')}
              />
            )}

            {/* L1 & L2 Personal Staff Views */}
            {activeNav === 'leaves' && (
              <LeavesView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
              />
            )}
            {activeNav === 'permissions' && (
              <PermissionsView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
              />
            )}
            {activeNav === 'attendance' && (
              <AttendanceView
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
                onInspectRequest={(id) => setInspectedRequestId(id)}
              />
            )}
            {activeNav === 'regularization' && (
              <RegularizationView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
              />
            )}
            {activeNav === 'compoff' && (
              <CompOffView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onOpenApplyModal={(cat) => setApplyModalCategory(cat)}
              />
            )}

            {/* L2 HOD Specific Views */}
            {activeNav === 'hod_leaves' && (
              <RoleApprovalQueueView
                title="Department Leave & Class Alteration"
                subtitle="Assign a class substitute when a teacher is on leave, then endorse Leave / OD tickets to Dean Academics."
                activeRole={activeRole}
                requests={requests}
                categoryFilter="Leave"
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onQuickApprove={handleAdvanceRequest}
                onSendBackRequest={handleSendBackRequest}
                onVerifyOdProof={handleVerifyOdProof}
                onReturnOdProof={handleReturnOdProof}
              />
            )}
            {activeNav === 'hod_permissions' && (
              <RoleApprovalQueueView
                title="Permission Gate Pass Queue"
                subtitle="Fast-track 1-hour Forenoon/Afternoon permission approvals for CSE staff."
                activeRole={activeRole}
                requests={requests}
                categoryFilter="Permission"
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onQuickApprove={handleAdvanceRequest}
                onSendBackRequest={handleSendBackRequest}
              />
            )}
            {activeNav === 'hod_reg_compoff' && (
              <RoleApprovalQueueView
                title="Regularization & Comp-Off Verification"
                subtitle="Verify missed biometric punches and weekend duty rosters before HR ledger credit."
                activeRole={activeRole}
                requests={requests}
                categoryFilter={['Regularization', 'CompOff']}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onQuickApprove={handleAdvanceRequest}
                onSendBackRequest={handleSendBackRequest}
              />
            )}
            {activeNav === 'dept_roster' && (
              <RosterCoverageView scope="dept" requests={requests} />
            )}

            {/* L3 Dean Specific Views */}
            {activeNav === 'dean_approvals' && (
              <RoleApprovalQueueView
                title="Escalated Leave & On-Duty Queue"
                subtitle="Sanction standard Casual Leaves or escalate Research OD / extended leaves to Principal."
                activeRole={activeRole}
                requests={requests}
                categoryFilter="Leave"
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onQuickApprove={handleAdvanceRequest}
                onSendBackRequest={handleSendBackRequest}
                onVerifyOdProof={handleVerifyOdProof}
                onReturnOdProof={handleReturnOdProof}
              />
            )}
            {activeNav === 'academic_coverage' && (
              <RosterCoverageView scope="campus" requests={requests} />
            )}

            {/* L4 Principal Specific Views */}
            {activeNav === 'exec_approvals' && (
              <RoleApprovalQueueView
                title="Executive Leave & OD Sanctions"
                subtitle="Final institutional sign-off for Research OD, Extended Leaves, Comp-Off, and Biometric Fixes."
                activeRole={activeRole}
                requests={requests}
                categoryFilter={null}
                onInspectRequest={(id) => setInspectedRequestId(id)}
                onQuickApprove={handleAdvanceRequest}
                onSendBackRequest={handleSendBackRequest}
                onVerifyOdProof={handleVerifyOdProof}
                onReturnOdProof={handleReturnOdProof}
              />
            )}
            {activeNav === 'salary_approvals' && (
              <PrincipalSalaryApprovalView
                salaries={salaries}
                onApproveSalary={handleApproveSalary}
                onReturnSalary={handleReturnSalary}
                onApproveAllPending={handleApproveAllPendingSalaries}
              />
            )}
            {activeNav === 'staff_ledger' && (
              <CampusLedgerView
                requests={requests}
                onInspectRequest={(id) => setInspectedRequestId(id)}
              />
            )}

            {/* Shared Role-Accessible Views */}
            {activeNav === 'calendar' && <CalendarView />}
            {activeNav === 'payroll' && (
              <PayrollView
                requests={requests}
                activeRoleId={activeRoleId}
                salaries={salaries}
                onUpdateSalary={handleUpdateSalary}
                onSubmitSalaryToPrincipal={handleSubmitSalaryToPrincipal}
                onSubmitAllDraftsToPrincipal={handleSubmitAllDraftsToPrincipal}
              />
            )}
          </div>
        </main>
      </div>

      {/* Live Packet Transfer Notification Toast */}
      {transferToast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#0F1A1C] text-white rounded-2xl border border-white/15 shadow-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-600/30 text-teal-300 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-mono-code text-teal-300">
                <span>{transferToast.fromLabel}</span>
                <ArrowRight className="w-3 h-3" />
                <span>{transferToast.toLabel}</span>
              </div>
              <p className="text-xs font-semibold mt-1">{transferToast.message}</p>
              <div className="flex items-center gap-3 mt-2.5">
                {transferToast.toRoleId && (
                  <button
                    onClick={() => {
                      switchActiveRole(transferToast.toRoleId, 'dashboard');
                      setInspectedRequestId(transferToast.reqId);
                      setTransferToast(null);
                    }}
                    className="text-[11px] font-semibold text-amber-300 hover:underline cursor-pointer"
                  >
                    Switch to {transferToast.toLabel} →
                  </button>
                )}
                <button
                  onClick={() => setTransferToast(null)}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer ml-auto"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Level Traversal & Transfer Inspector Drawer */}
      <TransferInspectorDrawer
        request={inspectedRequest}
        activeRoleId={activeRoleId}
        onClose={() => setInspectedRequestId(null)}
        onSwitchRole={(roleId) => switchActiveRole(roleId)}
        onAdvanceRequest={handleAdvanceRequest}
        onSendBackRequest={handleSendBackRequest}
        onRejectRequest={handleRejectRequest}
        onUploadOdProof={handleUploadOdProof}
        onVerifyOdProof={handleVerifyOdProof}
        onReturnOdProof={handleReturnOdProof}
      />

      {/* Apply Request Modal */}
      {applyModalCategory && (
        <ApplyRequestModal
          initialCategory={applyModalCategory}
          onClose={() => setApplyModalCategory(null)}
          onSubmit={handleCreateRequest}
        />
      )}
    </div>
  );
}
