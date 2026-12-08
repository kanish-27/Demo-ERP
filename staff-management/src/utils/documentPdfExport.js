import { ROLE_MAP } from '../data/hrmsData.js';

/**
 * Checks whether a request has received final approval and supports a
 * structured Gate Pass or Leave Form download.
 */
export function canDownloadApprovedDocument(request) {
  if (!request) return false;
  if (request.status !== 'Approved') return false;
  if (Array.isArray(request.route) && request.currentStepIndex < request.route.length) {
    return false;
  }
  return request.category === 'Leave' || request.category === 'Permission';
}

export function getDocumentLabel(request) {
  if (!request) return 'Document';
  return request.category === 'Permission' ? 'Gate Pass' : 'Leave Form';
}

function sanitizePdfText(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/[\u00B7\u2022]/g, '|')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfLiteral(text) {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text, maxWidthPt, fontSize, avgFactor = 0.54, maxLines = 4) {
  const clean = sanitizePdfText(text);
  if (!clean) return ['—'.replace(/[^\x20-\x7E]/g, '-')];
  const maxChars = Math.max(10, Math.floor(maxWidthPt / (fontSize * avgFactor)));
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (word.length > maxChars) {
        lines.push(word.slice(0, maxChars - 1) + '-');
        current = word.slice(maxChars - 1);
      } else {
        current = word;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 2) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, last.length - 3)}...` : last;
  }
  return lines;
}

class PdfCanvas {
  constructor(width, height) {
    this.w = width;
    this.h = height;
    this.ops = [];
  }

  y(topOffset) {
    return this.h - topOffset;
  }

  rgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
  }

  fillRect(x, top, w, h, fillHex, strokeHex = null, lineWidth = 0.75) {
    const yb = this.h - (top + h);
    this.ops.push('q');
    this.ops.push(`${this.rgb(fillHex)} rg`);
    if (strokeHex) {
      this.ops.push(`${lineWidth} w ${this.rgb(strokeHex)} RG`);
      this.ops.push(`${x.toFixed(2)} ${yb.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
    } else {
      this.ops.push(`${x.toFixed(2)} ${yb.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    }
    this.ops.push('Q');
  }

  strokeRect(x, top, w, h, strokeHex = '#CBD5E1', lineWidth = 0.75) {
    const yb = this.h - (top + h);
    this.ops.push('q');
    this.ops.push(`${lineWidth} w ${this.rgb(strokeHex)} RG`);
    this.ops.push(`${x.toFixed(2)} ${yb.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
    this.ops.push('Q');
  }

  line(x1, top1, x2, top2, strokeHex = '#CBD5E1', lineWidth = 0.75) {
    this.ops.push('q');
    this.ops.push(`${lineWidth} w ${this.rgb(strokeHex)} RG`);
    this.ops.push(`${x1.toFixed(2)} ${this.y(top1).toFixed(2)} m ${x2.toFixed(2)} ${this.y(top2).toFixed(2)} l S`);
    this.ops.push('Q');
  }

  text(str, x, topBaseline, { font = 'F1', size = 9.5, color = '#131B1E' } = {}) {
    const escaped = escapePdfLiteral(str);
    this.ops.push('q');
    this.ops.push(`${this.rgb(color)} rg`);
    this.ops.push(`BT /${font} ${size} Tf ${x.toFixed(2)} ${this.y(topBaseline).toFixed(2)} Td (${escaped}) Tj ET`);
    this.ops.push('Q');
  }

  textLines(lines, x, topBaseline, lineHeight, opts) {
    lines.forEach((ln, idx) => {
      this.text(ln, x, topBaseline + idx * lineHeight, opts);
    });
  }

  buildBytes() {
    const contentStr = this.ops.join('\n') + '\n';
    const encoder = new TextEncoder();
    const contentLen = encoder.encode(contentStr).length;

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.w} ${this.h}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n`,
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
      '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
      `8 0 obj\n<< /Length ${contentLen} >>\nstream\n${contentStr}endstream\nendobj\n`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(encoder.encode(pdf).length);
      pdf += obj;
    }

    const xrefOffset = encoder.encode(pdf).length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    return encoder.encode(pdf);
  }
}

function drawKeyValueCell(canvas, x, top, w, h, label, value, { mono = false, highlight = false } = {}) {
  canvas.fillRect(x, top, w, h, highlight ? '#ECFDF5' : '#FFFFFF', '#D6D3CB', 0.7);
  canvas.text(label.toUpperCase(), x + 8, top + 12, { font: 'F2', size: 7, color: '#6E777A' });
  const lines = wrapLines(value, w - 16, 9.5, mono ? 0.6 : 0.54, 2);
  canvas.textLines(lines, x + 8, top + 25, 11, {
    font: mono ? 'F4' : 'F2',
    size: 9.2,
    color: highlight ? '#065F46' : '#131B1E',
  });
}

function getLatestApprovalEntry(request, roleId) {
  const entries = (request.history || []).filter((h) => h.roleId === roleId);
  return entries.length ? entries[entries.length - 1] : null;
}

/**
 * Generates a compact, structured single-page Gate Pass PDF (A5 landscape: 595 x 420 pt).
 */
export function buildGatePassPdf(request) {
  const W = 595;
  const H = 420;
  const M = 28;
  const CW = W - M * 2;
  const c = new PdfCanvas(W, H);

  const applicant = ROLE_MAP[request.applicantId] || {};
  const hodEntry = getLatestApprovalEntry(request, 'L2_HOD');
  const finalRoleId = request.route?.[request.route.length - 1];
  const finalEntry = getLatestApprovalEntry(request, finalRoleId);
  const finalAuthority = ROLE_MAP[finalRoleId] || {};

  // Outer card frame
  c.fillRect(M - 6, 18, CW + 12, H - 36, '#FAF9F6', '#D6D3CB', 0.9);

  // Header band
  c.fillRect(M, 24, CW, 52, '#0F1A1C');
  c.text('CAMPUSCORE INSTITUTIONAL GATE PASS', M + 14, 45, { font: 'F2', size: 13, color: '#FFFFFF' });
  c.text('Official Security Exit & Re-Entry Permit (Final Approved)', M + 14, 60, {
    font: 'F1',
    size: 8.5,
    color: '#CBD5E1',
  });

  // Pass ID & Status badge on right
  c.fillRect(W - M - 148, 33, 136, 34, '#065F46', '#34D399', 0.8);
  c.text('STATUS: FINAL APPROVED', W - M - 140, 46, { font: 'F2', size: 7.5, color: '#D1FAE5' });
  c.text(`PASS ID: ${request.id}`, W - M - 140, 60, { font: 'F4', size: 9, color: '#FFFFFF' });

  // Structured 2-column grid (3 compact rows)
  const colW = CW / 2;
  const rowH = 38;
  let y = 86;

  drawKeyValueCell(c, M, y, colW, rowH, 'Staff Name & Designation', `${applicant.name || 'Staff Member'} (${applicant.roleTitle || 'Faculty'})`);
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Employee ID & Department', `${applicant.empCode || '-'} | ${applicant.department || '-'}`, { mono: false });
  y += rowH;

  drawKeyValueCell(c, M, y, colW, rowH, 'Permission Type', request.subType || 'Gate Permission');
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Date & Session', `${request.fromDate} (${request.session || 'Scheduled'})`, { mono: true });
  y += rowH;

  drawKeyValueCell(c, M, y, colW, rowH, 'Permitted Gate Exit Window', `${request.slot || '-'} (${request.durationLabel || '1 Hr'})`, { mono: true, highlight: true });
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Verification Token', `GP-${request.id}-VALID`, { mono: true, highlight: true });
  y += rowH + 8;

  // Purpose / Reason box
  c.fillRect(M, y, CW, 44, '#FFFFFF', '#D6D3CB', 0.7);
  c.text('STATED PURPOSE / REASON', M + 8, y + 12, { font: 'F2', size: 7, color: '#6E777A' });
  const reasonLines = wrapLines(request.reason || 'Official / Personal permission', CW - 16, 9, 0.54, 2);
  c.textLines(reasonLines, M + 8, y + 25, 11, { font: 'F1', size: 9, color: '#131B1E' });
  y += 52;

  // Sign-off & Clearance Bar
  c.fillRect(M, y, CW, 64, '#FFFFFF', '#D6D3CB', 0.7);
  c.line(M + colW, y, M + colW, y + 64, '#D6D3CB', 0.7);

  c.text('HOD CLEARANCE', M + 8, y + 13, { font: 'F2', size: 7, color: '#6E777A' });
  c.text(ROLE_MAP.L2_HOD?.name || 'Head of Department', M + 8, y + 27, { font: 'F2', size: 9.2, color: '#131B1E' });
  c.text(hodEntry ? `${hodEntry.action} | ${hodEntry.timestamp}` : 'Cleared', M + 8, y + 40, {
    font: 'F1',
    size: 8,
    color: '#065F46',
  });
  c.text('Digital Sign-Off Verified', M + 8, y + 53, { font: 'F3', size: 7.5, color: '#5B6568' });

  c.text('FINAL SANCTION / HR DESK', M + colW + 8, y + 13, { font: 'F2', size: 7, color: '#6E777A' });
  c.text(finalAuthority.name || 'Principal & HR Desk', M + colW + 8, y + 27, { font: 'F2', size: 9.2, color: '#131B1E' });
  c.text(finalEntry ? `${finalEntry.action} | ${finalEntry.timestamp}` : 'Final Approved', M + colW + 8, y + 40, {
    font: 'F1',
    size: 8,
    color: '#065F46',
  });
  c.text('Authorized for Gate Security Scan', M + colW + 8, y + 53, { font: 'F3', size: 7.5, color: '#5B6568' });
  y += 74;

  // Security instruction footer
  c.fillRect(M, y, CW, 28, '#ECFDF5', '#A7F3D0', 0.7);
  c.text('GATE SECURITY INSTRUCTION: Verify Staff ID & Exit Window above before permitting campus exit.', M + 10, y + 17, {
    font: 'F2',
    size: 8.2,
    color: '#065F46',
  });

  c.text('CampusCore HRMS | Compact Structured Gate Pass | Generated post final approval', M, H - 24, {
    font: 'F1',
    size: 7.5,
    color: '#6E777A',
  });

  return c.buildBytes();
}

/**
 * Generates a compact, well-structured single-page Leave / On-Duty Form PDF (A4: 595 x 842 pt).
 */
export function buildLeaveFormPdf(request) {
  const W = 595;
  const H = 842;
  const M = 34;
  const CW = W - M * 2;
  const c = new PdfCanvas(W, H);

  const applicant = ROLE_MAP[request.applicantId] || {};
  const finalRoleId = request.route?.[request.route.length - 1];
  const finalAuthority = ROLE_MAP[finalRoleId] || {};
  const hodEntry = getLatestApprovalEntry(request, 'L2_HOD');
  const finalEntry = getLatestApprovalEntry(request, finalRoleId);

  // Header band
  c.fillRect(M, 30, CW, 56, '#0F1A1C');
  c.text('CAMPUSCORE LEAVE / ON-DUTY SANCTION FORM', M + 14, 52, { font: 'F2', size: 13.5, color: '#FFFFFF' });
  c.text('Structured Institutional Leave Application & Final Approval Record', M + 14, 68, {
    font: 'F1',
    size: 8.5,
    color: '#CBD5E1',
  });

  c.fillRect(W - M - 148, 40, 136, 36, '#065F46', '#34D399', 0.8);
  c.text('STATUS: FINAL APPROVED', W - M - 140, 53, { font: 'F2', size: 7.5, color: '#D1FAE5' });
  c.text(`REF: ${request.id}`, W - M - 140, 67, { font: 'F4', size: 9, color: '#FFFFFF' });

  let y = 100;

  // Section 1: Applicant & Leave Particulars
  c.text('1. APPLICANT & LEAVE PARTICULARS', M, y, { font: 'F2', size: 9, color: '#0F766E' });
  y += 8;

  const colW = CW / 2;
  const rowH = 38;
  drawKeyValueCell(c, M, y, colW, rowH, 'Applicant Name', applicant.name || 'Faculty Member');
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Employee Code & Designation', `${applicant.empCode || '-'} | ${applicant.roleTitle || '-'}`);
  y += rowH;

  drawKeyValueCell(c, M, y, colW, rowH, 'Department', applicant.department || '-');
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Leave / OD Category', request.subType || request.category, { highlight: true });
  y += rowH;

  const dateRange =
    request.toDate && request.toDate !== request.fromDate
      ? `${request.fromDate} to ${request.toDate}`
      : request.fromDate;
  drawKeyValueCell(c, M, y, colW, rowH, 'Leave Period', dateRange, { mono: true });
  drawKeyValueCell(c, M + colW, y, colW, rowH, 'Total Duration & Applied On', `${request.durationLabel} | ${request.createdAt || '-'}`, { mono: true });
  y += rowH + 16;

  // Section 2: Academic Arrangement & Justification
  c.text('2. CLASS ARRANGEMENT & REASON', M, y, { font: 'F2', size: 9, color: '#0F766E' });
  y += 8;

  drawKeyValueCell(c, M, y, colW, 44, 'Affected Timetable / Slots', request.affectedClasses || 'No classes impacted');
  drawKeyValueCell(c, M + colW, y, colW, 44, 'HOD-Assigned Class Substitute', request.assignedSubstitute || 'Not Required', {
    highlight: Boolean(request.assignedSubstitute && request.assignedSubstitute !== 'Not Required'),
  });
  y += 44;

  c.fillRect(M, y, CW, 48, '#FFFFFF', '#D6D3CB', 0.7);
  c.text('REASON / JUSTIFICATION', M + 8, y + 12, { font: 'F2', size: 7, color: '#6E777A' });
  const reasonLines = wrapLines(request.reason || '-', CW - 16, 9.2, 0.54, 2);
  c.textLines(reasonLines, M + 8, y + 25, 11.5, { font: 'F1', size: 9.2, color: '#131B1E' });
  y += 48;

  if (request.attachment) {
    c.fillRect(M, y, CW, 24, '#FAF9F6', '#D6D3CB', 0.7);
    c.text('SUPPORTING DOCUMENT:', M + 8, y + 15, { font: 'F2', size: 7.5, color: '#6E777A' });
    c.text(request.attachment, M + 125, y + 15, { font: 'F4', size: 8.5, color: '#0F766E' });
    y += 24;
  }

  if (request.odProof?.status === 'Verified') {
    c.fillRect(M, y, CW, 24, '#ECFDF5', '#A7F3D0', 0.7);
    c.text('POST-OD PROOF:', M + 8, y + 15, { font: 'F2', size: 7.5, color: '#065F46' });
    c.text(
      `Verified (${request.odProof.fileName}) | 0 Loss of Pay Confirmed`,
      M + 100,
      y + 15,
      { font: 'F4', size: 8.2, color: '#065F46' }
    );
    y += 24;
  }

  y += 18;

  // Section 3: Multi-Level Approval Log (Compact Table)
  c.text('3. MULTI-LEVEL APPROVAL & SANCTION TRAIL', M, y, { font: 'F2', size: 9, color: '#0F766E' });
  y += 8;

  const c1 = 148;
  const c2 = 132;
  const c3 = CW - c1 - c2;

  c.fillRect(M, y, CW, 22, '#EFECE4', '#D6D3CB', 0.7);
  c.text('AUTHORITY LEVEL', M + 8, y + 14, { font: 'F2', size: 7.5, color: '#323C3F' });
  c.text('ACTION & TIME', M + c1 + 8, y + 14, { font: 'F2', size: 7.5, color: '#323C3F' });
  c.text('OFFICIAL REMARK', M + c1 + c2 + 8, y + 14, { font: 'F2', size: 7.5, color: '#323C3F' });
  y += 22;

  const historyRows = (request.history || []).slice(0, 5);
  for (const entry of historyRows) {
    const actor = ROLE_MAP[entry.roleId] || {};
    const remarkLines = wrapLines(entry.remark || '-', c3 - 14, 8.2, 0.54, 2);
    const rowBoxH = Math.max(32, 16 + remarkLines.length * 10);

    c.fillRect(M, y, CW, rowBoxH, '#FFFFFF', '#D6D3CB', 0.7);
    c.line(M + c1, y, M + c1, y + rowBoxH, '#D6D3CB', 0.7);
    c.line(M + c1 + c2, y, M + c1 + c2, y + rowBoxH, '#D6D3CB', 0.7);

    c.text(actor.shortLabel || entry.roleId, M + 8, y + 13, { font: 'F2', size: 8.2, color: '#131B1E' });
    c.text(actor.name || '', M + 8, y + 24, { font: 'F1', size: 7.8, color: '#5B6568' });

    c.text(entry.action || '-', M + c1 + 8, y + 13, { font: 'F2', size: 8.2, color: '#0F766E' });
    c.text(entry.timestamp || '-', M + c1 + 8, y + 24, { font: 'F3', size: 7.2, color: '#5B6568' });

    c.textLines(remarkLines, M + c1 + c2 + 8, y + 13, 10, { font: 'F1', size: 8.2, color: '#323C3F' });
    y += rowBoxH;
  }

  y += 20;

  // Section 4: Digital Sign-Off Strip
  c.text('4. AUTHORIZED SIGNATURES & HR SUBMISSION STAMP', M, y, { font: 'F2', size: 9, color: '#0F766E' });
  y += 8;

  const sigW = CW / 3;
  const sigH = 62;
  const sigBoxes = [
    {
      title: 'APPLICANT',
      name: applicant.name || '-',
      status: 'Digitally Submitted',
      sub: request.createdAt || '',
      bg: '#FFFFFF',
    },
    {
      title: 'HOD VERIFICATION',
      name: ROLE_MAP.L2_HOD?.name || 'Head of Dept',
      status: hodEntry ? hodEntry.action : 'Verified',
      sub: hodEntry?.timestamp || '',
      bg: '#FFFFFF',
    },
    {
      title: 'FINAL SANCTIONING AUTHORITY',
      name: finalAuthority.name || 'Dean / Principal',
      status: finalEntry ? `${finalEntry.action} (FINAL)` : 'FINAL APPROVED',
      sub: finalEntry?.timestamp || 'Synced to HR Ledger',
      bg: '#ECFDF5',
    },
  ];

  sigBoxes.forEach((box, idx) => {
    const bx = M + idx * sigW;
    c.fillRect(bx, y, sigW, sigH, box.bg, '#D6D3CB', 0.7);
    c.text(box.title, bx + 8, y + 12, { font: 'F2', size: 6.8, color: '#6E777A' });
    c.text(box.name, bx + 8, y + 26, { font: 'F2', size: 8.5, color: '#131B1E' });
    c.text(box.status, bx + 8, y + 40, { font: 'F2', size: 8, color: '#065F46' });
    c.text(box.sub, bx + 8, y + 52, { font: 'F3', size: 7, color: '#5B6568' });
  });

  // Footer
  c.line(M, H - 44, W - M, H - 44, '#E5E2DC', 0.7);
  c.text(`CampusCore HRMS | Official Sanctioned Leave Form | Ticket ${request.id} | Ready for Office / HR Submission`, M, H - 28, {
    font: 'F1',
    size: 7.8,
    color: '#6E777A',
  });

  return c.buildBytes();
}

export function buildApprovedDocumentPdf(request) {
  if (!canDownloadApprovedDocument(request)) {
    throw new Error('Document download is locked until the request receives final approval.');
  }
  return request.category === 'Permission' ? buildGatePassPdf(request) : buildLeaveFormPdf(request);
}

export function getApprovedDocumentFilename(request) {
  const safeId = String(request?.id || 'DOC').replace(/[^A-Za-z0-9_-]/g, '_');
  return request?.category === 'Permission'
    ? `Gate_Pass_${safeId}.pdf`
    : `Leave_Form_${safeId}.pdf`;
}

export function downloadApprovedDocument(request) {
  const bytes = buildApprovedDocumentPdf(request);
  const filename = getApprovedDocumentFilename(request);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
