/**
 * =========================================================================
 * teacher.js — Server-Verified Teacher Auth, Dashboard, Roster Import & Sync
 * Get INVOLVED! M.3 Online Exercise & E-Certificate (v2.1.0)
 * =========================================================================
 */

function openTeacherAuthModal() {
  if (getTeacherToken()) {
    openTeacherDashboard();
    return;
  }
  const input = document.getElementById('inputTeacherPin');
  if (input) input.value = '';
  hidePinError();
  const modal = document.getElementById('teacherAuthModal');
  if (modal) modal.classList.remove('hidden');
  setTimeout(() => { if (input) input.focus(); }, 100);
}

function closeTeacherAuthModal() {
  hidePinError();
  const modal = document.getElementById('teacherAuthModal');
  if (modal) modal.classList.add('hidden');
}

async function checkTeacherPin() {
  const pinInput = document.getElementById('inputTeacherPin');
  const pin = (pinInput ? pinInput.value : '').trim();
  const btn = document.getElementById('btnVerifyTeacherPin');
  if (!pin) {
    showPinError('กรุณากรอกรหัสผ่านคุณครู');
    return;
  }

  if (btn) { btn.disabled = true; btn.innerText = 'กำลังตรวจสอบ...'; }
  try {
    const data = await callGasPost('teacherLogin', { pin: pin });
    if (data && data.ok && data.token) {
      setTeacherToken(data.token);
      hidePinError();
      closeTeacherAuthModal();
      openTeacherDashboard();
      showToast('เข้าสู่ระบบคุณครูสำเร็จ (เซสชันปลอดภัย)', 'success');
    } else {
      showPinError((data && data.message) || 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง', 6000);
    }
  } catch (err) {
    showPinError(err.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ตรวจสอบรหัสผ่านได้', 6000);
  } finally {
    if (btn) { btn.disabled = false; btn.innerText = 'เข้าสู่ระบบคุณครู'; }
  }
}

async function teacherLogout() {
  const tok = getTeacherToken();
  if (tok) {
    callGasPost('teacherLogout', { token: tok }).catch(err => console.warn('Teacher logout skipped:', err.message));
  }
  setTeacherToken('');
  studentsDbCache = [];
  loginLogsCache = [];
  closeTeacherDashboardModal();
  showToast('ออกจากระบบคุณครูเรียบร้อยแล้ว', 'info');
}

function openTeacherDashboard() {
  if (!getTeacherToken()) {
    openTeacherAuthModal();
    return;
  }
  const modal = document.getElementById('teacherDashboardModal');
  if (modal) modal.classList.remove('hidden');
  switchTeacherTab('scores');
  fetchScoresFromGoogleSheet();
}

function closeTeacherDashboardModal() {
  const modal = document.getElementById('teacherDashboardModal');
  if (modal) modal.classList.add('hidden');
}

function switchTeacherTab(tab) {
  ['scores', 'students', 'logins', 'certs', 'settings'].forEach(t => {
    const btn = document.getElementById(`ttab-${t}`);
    const content = document.getElementById(`tcontent-${t}`);
    if (!btn || !content) return;
    if (t === tab) {
      btn.className = 'px-3.5 py-2 font-bold text-amber-800 border-b-2 border-amber-500 transition whitespace-nowrap';
      content.classList.remove('hidden');
    } else {
      btn.className = 'px-3.5 py-2 font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition whitespace-nowrap';
      content.classList.add('hidden');
    }
  });

  if (tab === 'scores') renderTeacherScoresTable();
  else if (tab === 'students') { renderTeacherStudentsTable(); if (studentsDbCache.length === 0) fetchStudentsFromGoogleSheet(); }
  else if (tab === 'logins') { renderTeacherLoginsTable(); if (loginLogsCache.length === 0) fetchLoginLogsFromGoogleSheet(); }
  else if (tab === 'certs') { renderTeacherCertsTable(); fetchCertificatesFromGoogleSheet(); }
}

function handleUnauthorizedTeacher(data) {
  if (data && data.code === 'ERR_UNAUTHORIZED') {
    setTeacherToken('');
    closeTeacherDashboardModal();
    openTeacherAuthModal();
    showPinError('เซสชันคุณครูหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง', 6000);
    return true;
  }
  return false;
}

// =========================================================================
// TEACHER TABLES (All XSS-Sanitized via escapeHtml)
// =========================================================================

function renderTeacherScoresTable() {
  const filterUnit = document.getElementById('filterUnitSelect')?.value || 'all';
  const searchKeyword = (document.getElementById('searchStudentInput')?.value || '').toLowerCase().trim();
  const tbody = document.getElementById('teacherScoresTableBody');
  if (!tbody) return;

  const filtered = submissionsCache.filter(item => {
    if (filterUnit !== 'all' && !String(item.unit || '').includes(filterUnit)) return false;
    if (searchKeyword) {
      const m1 = String(item.studentName || '').toLowerCase().includes(searchKeyword);
      const m2 = String(item.school || '').toLowerCase().includes(searchKeyword);
      const m3 = String(item.email || '').toLowerCase().includes(searchKeyword);
      if (!m1 && !m2 && !m3) return false;
    }
    return true;
  });

  const uniqueStudents = new Set(submissionsCache.map(s => s.email || s.studentName)).size;
  const elTotalStd = document.getElementById('statTotalStudents');
  const elTotalSub = document.getElementById('statTotalSubmissions');
  const elAvg = document.getElementById('statAvgScore');
  const elPending = document.getElementById('statPendingFeedback');

  if (elTotalStd) elTotalStd.innerText = `${uniqueStudents} คน`;
  if (elTotalSub) elTotalSub.innerText = `${submissionsCache.length} ครั้ง`;

  let totalPct = 0;
  let pendingFeedbackCount = 0;
  submissionsCache.forEach(s => {
    totalPct += parseFloat(s.percentage) || 0;
    if (s.studentNote && !s.teacherFeedback) pendingFeedbackCount++;
  });
  if (elAvg) elAvg.innerText = `${submissionsCache.length > 0 ? (totalPct / submissionsCache.length).toFixed(1) : 0}%`;
  if (elPending) elPending.innerText = `${pendingFeedbackCount} รายการ`;

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="text-center py-8 text-slate-400">ยังไม่มีข้อมูลคะแนน (กดปุ่ม "ดึงข้อมูลจาก Sheet" เพื่อซิงก์ล่าสุด)</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(row => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-3 px-3 text-slate-500 whitespace-nowrap font-code text-xs">${escapeHtml(row.timestamp)}</td>
      <td class="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">${escapeHtml(row.studentName)}</td>
      <td class="py-3 px-3 text-amber-800 font-code text-xs whitespace-nowrap">${row.email ? escapeHtml(row.email) : '<span class="text-slate-300">-</span>'}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.school)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.gradeClass || '-')}${row.studentNo ? ` (เลขที่ ${escapeHtml(row.studentNo)})` : ''}</td>
      <td class="py-3 px-3 text-amber-800 font-medium whitespace-nowrap">${escapeHtml(row.unit)}</td>
      <td class="py-3 px-3 text-center whitespace-nowrap font-code">
        <span class="font-bold text-slate-800">${escapeHtml(row.score)}/${escapeHtml(row.totalScore)}</span>
        <span class="inline-block ml-1 px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900">${escapeHtml(row.percentage)}</span>
      </td>
      <td class="py-3 px-3 max-w-[160px] truncate" title="${escapeHtml(row.studentNote || '-')}">
        ${row.studentNote ? `<span class="text-slate-700">💬 ${escapeHtml(row.studentNote)}</span>` : '<span class="text-slate-300">-</span>'}
      </td>
      <td class="py-3 px-3 max-w-[160px] truncate" title="${escapeHtml(row.teacherFeedback || '-')}">
        ${row.teacherFeedback ? `<span class="text-emerald-700 font-medium">✅ ${escapeHtml(row.teacherFeedback)}</span>` : '<span class="text-amber-600 text-xs font-semibold">รอให้คำแนะนำ</span>'}
      </td>
      <td class="py-3 px-3 text-center whitespace-nowrap">
        <button onclick="openTeacherFeedbackModal('${escapeHtml(row.submissionId)}')" class="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold rounded-xl text-xs transition border border-amber-200">
          ${row.teacherFeedback ? 'แก้ไขคำแนะนำ' : 'ให้คำแนะนำ'}
        </button>
      </td>
    </tr>
  `).join('');
}

function renderTeacherStudentsTable() {
  const kw = (document.getElementById('searchStudentsDbInput')?.value || '').toLowerCase().trim();
  const tbody = document.getElementById('teacherStudentsTableBody');
  if (!tbody) return;

  const filtered = studentsDbCache.filter(item => {
    if (!kw) return true;
    return [item.name, item.school, item.email, item.studentId].some(v => String(v || '').toLowerCase().includes(kw));
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center py-8 text-slate-400">ไม่พบรายชื่อนักเรียน (กดปุ่ม "ดึงรายชื่อจาก Sheet" เพื่อซิงก์จาก Google Sheet)</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(row => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-3 px-3 font-code font-bold text-slate-700 whitespace-nowrap">${escapeHtml(row.studentId || '-')}</td>
      <td class="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">${escapeHtml(row.name)}</td>
      <td class="py-3 px-3 text-amber-800 font-code text-xs whitespace-nowrap">${escapeHtml(row.email)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.school)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.gradeClass || '-')}${row.studentNo ? ` (เลขที่ ${escapeHtml(row.studentNo)})` : ''}</td>
      <td class="py-3 px-3 text-center whitespace-nowrap">
        <span class="px-2 py-0.5 rounded-full text-xs font-bold ${row.hasPassword ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
          ${row.hasPassword ? '✓ ตั้งแล้ว' : 'ยังไม่มี'}
        </span>
      </td>
      <td class="py-3 px-3 text-center whitespace-nowrap">
        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">${escapeHtml(row.status || 'Active')}</span>
      </td>
      <td class="py-3 px-3 text-slate-500 whitespace-nowrap font-code text-xs">${escapeHtml(row.createdAt || '-')}</td>
    </tr>
  `).join('');
}

function renderTeacherLoginsTable() {
  const kw = (document.getElementById('searchLoginsInput')?.value || '').toLowerCase().trim();
  const tbody = document.getElementById('teacherLoginsTableBody');
  if (!tbody) return;

  const filtered = loginLogsCache.filter(item => {
    if (!kw) return true;
    return [item.studentName, item.email, item.school].some(v => String(v || '').toLowerCase().includes(kw));
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-slate-400">ยังไม่มีประวัติการเข้าสู่ระบบ</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(row => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-3 px-3 text-slate-500 whitespace-nowrap font-code text-xs">${escapeHtml(row.timestamp)}</td>
      <td class="py-3 px-3 font-code font-bold text-slate-700 whitespace-nowrap">${escapeHtml(row.studentId || '-')}</td>
      <td class="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">${escapeHtml(row.studentName)}</td>
      <td class="py-3 px-3 text-amber-800 font-code text-xs whitespace-nowrap">${escapeHtml(row.email)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.school)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.loginType)}</td>
      <td class="py-3 px-3 text-center whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">${escapeHtml(row.status)}</span></td>
    </tr>
  `).join('');
}

function renderTeacherCertsTable() {
  const tbody = document.getElementById('teacherCertsTableBody');
  if (!tbody) return;
  if (certificatesCache.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-slate-400">ยังไม่มีนักเรียนที่ได้รับเกียรติบัตร</td></tr>';
    return;
  }

  tbody.innerHTML = certificatesCache.map(row => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-3 px-3 font-code font-bold text-amber-900 whitespace-nowrap">${escapeHtml(row.certId)}</td>
      <td class="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">${escapeHtml(row.studentName)}</td>
      <td class="py-3 px-3 text-slate-600 font-code text-xs whitespace-nowrap">${escapeHtml(row.email)}</td>
      <td class="py-3 px-3 text-slate-600 whitespace-nowrap">${escapeHtml(row.school)}</td>
      <td class="py-3 px-3 text-center font-bold text-emerald-700 font-code">${escapeHtml(row.averageScore)}</td>
      <td class="py-3 px-3 text-slate-500 whitespace-nowrap font-code text-xs">${escapeHtml(row.issueDate)}</td>
      <td class="py-3 px-3 text-center whitespace-nowrap text-xs">${escapeHtml(row.emailStatus || 'พร้อมส่ง')}</td>
    </tr>
  `).join('');
}

// =========================================================================
// PROTECTED GOOGLE SHEET FETCHERS (POST + Teacher Session Token)
// =========================================================================

async function fetchScoresFromGoogleSheet() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  try {
    const data = await callGasPost('getSubmissions', { token });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok && Array.isArray(data.submissions)) {
      submissionsCache = data.submissions;
      renderTeacherScoresTable();
      showToast(`ดึงข้อมูลคะแนนล่าสุดสำเร็จ ${submissionsCache.length} รายการ`, 'success');
    }
  } catch (e) {
    showToast('ไม่สามารถดึงข้อมูลคะแนนได้: ' + e.message, 'error');
  }
}

async function fetchStudentsFromGoogleSheet() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  try {
    const data = await callGasPost('getStudents', { token });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok && Array.isArray(data.students)) {
      studentsDbCache = data.students;
      renderTeacherStudentsTable();
      showToast(`ดึงรายชื่อนักเรียนสำเร็จ ${studentsDbCache.length} คน`, 'success');
    }
  } catch (e) {
    showToast('ไม่สามารถดึงรายชื่อได้: ' + e.message, 'error');
  }
}

async function fetchLoginLogsFromGoogleSheet() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  try {
    const data = await callGasPost('getLoginLogs', { token });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok && Array.isArray(data.logs)) {
      loginLogsCache = data.logs;
      renderTeacherLoginsTable();
      showToast(`ดึงประวัติเข้าสู่ระบบสำเร็จ ${loginLogsCache.length} รายการ`, 'success');
    }
  } catch (e) {
    showToast('ไม่สามารถดึงประวัติเข้าสู่ระบบได้: ' + e.message, 'error');
  }
}

async function fetchCertificatesFromGoogleSheet() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  try {
    const data = await callGasPost('getCertificates', { token });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok && Array.isArray(data.certificates)) {
      certificatesCache = data.certificates;
      renderTeacherCertsTable();
    }
  } catch (e) {
    showToast('ไม่สามารถดึงทะเบียนเกียรติบัตรได้: ' + e.message, 'error');
  }
}

// =========================================================================
// TEACHER FEEDBACK, EXCEL IMPORT, CSV EXPORT (UTF-8 BOM) & SETTINGS
// =========================================================================

function openTeacherFeedbackModal(submissionId) {
  activeFeedbackSubmissionId = submissionId;
  const sub = submissionsCache.find(s => s.submissionId === submissionId);
  if (!sub) return;
  const info = document.getElementById('feedbackTargetStudentInfo');
  const note = document.getElementById('feedbackTargetStudentNote');
  const input = document.getElementById('inputTeacherFeedbackText');
  if (info) info.innerText = `${sub.studentName} | ${sub.unit} (${sub.score}/${sub.totalScore})`;
  if (note) note.innerText = sub.studentNote || '(นักเรียนไม่ได้เขียนคำถาม)';
  if (input) input.value = sub.teacherFeedback || '';
  document.getElementById('teacherFeedbackModal')?.classList.remove('hidden');
}

function closeTeacherFeedbackModal() {
  activeFeedbackSubmissionId = null;
  document.getElementById('teacherFeedbackModal')?.classList.add('hidden');
}

async function saveTeacherFeedbackSubmit() {
  const token = getTeacherToken();
  if (!token || !activeFeedbackSubmissionId) return;
  const feedback = (document.getElementById('inputTeacherFeedbackText')?.value || '').trim();
  try {
    const data = await callGasPost('updateTeacherFeedback', {
      token,
      submissionId: activeFeedbackSubmissionId,
      teacherFeedback: feedback
    });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok) {
      const target = submissionsCache.find(s => s.submissionId === activeFeedbackSubmissionId);
      if (target) {
        target.teacherFeedback = feedback;
        target.teacherFeedbackDate = data.feedbackDate || '';
      }
      renderTeacherScoresTable();
      closeTeacherFeedbackModal();
      showToast('บันทึกข้อเสนอแนะเรียบร้อยแล้ว', 'success');
    } else {
      showToast((data && data.message) || 'บันทึกไม่สำเร็จ', 'error');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function handleExcelDrop(e) {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (file) parseUploadedExcelFile(file);
}

function handleExcelFileUpload(e) {
  const file = e.target?.files?.[0];
  if (file) parseUploadedExcelFile(file);
}

function parseUploadedExcelFile(file) {
  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      if (typeof XLSX === 'undefined') throw new Error('ไม่พบไลบรารี SheetJS (xlsx.full.min.js)');
      const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
      stagedImportStudents = rows.map((r, idx) => {
        const pick = (keys) => {
          for (const k of Object.keys(r)) {
            if (keys.some(t => k.toLowerCase().includes(t))) return String(r[k] || '').trim();
          }
          return '';
        };
        return {
          studentId: pick(['รหัส', 'id']) || `STD-${String(idx + 1).padStart(3, '0')}`,
          name: pick(['ชื่อ', 'name']),
          email: pick(['email', 'อีเมล', 'mail']).toLowerCase(),
          gradeClass: pick(['ชั้น', 'grade', 'class']) || 'ม.3',
          studentNo: pick(['เลขที่', 'no']),
          school: pick(['โรงเรียน', 'สถานศึกษา', 'school']),
          province: pick(['จังหวัด', 'province'])
        };
      }).filter(s => s.email && s.name);

      const box = document.getElementById('excelImportPreviewBox');
      const countEl = document.getElementById('excelPreviewCount');
      if (countEl) countEl.innerText = `${stagedImportStudents.length} รายการ`;
      if (box) box.classList.remove('hidden');
      showToast(`อ่านไฟล์สำเร็จ พบรายชื่อพร้อมนำเข้า ${stagedImportStudents.length} คน`, 'info');
    } catch (err) {
      showToast('อ่านไฟล์ Excel/CSV ไม่สำเร็จ: ' + err.message, 'error');
    }
  };
  reader.readAsArrayBuffer(file);
}

function cancelExcelImport() {
  stagedImportStudents = [];
  document.getElementById('excelImportPreviewBox')?.classList.add('hidden');
}

async function commitExcelImport() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  if (stagedImportStudents.length === 0) return;

  try {
    const data = await callGasPost('batchImportStudents', { token, students: stagedImportStudents });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok) {
      showToast(data.message || 'นำเข้ารายชื่อสำเร็จ', 'success');
      cancelExcelImport();
      await fetchStudentsFromGoogleSheet();
    } else {
      showToast((data && data.message) || 'นำเข้าไม่สำเร็จ', 'error');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาดในการนำเข้า: ' + err.message, 'error');
  }
}

function downloadStudentTemplateCSV() {
  const csvContent = '\uFEFF' + [
    'รหัสนักเรียน,ชื่อ-นามสกุล,Email,ระดับชั้น,เลขที่,ชื่อสถานศึกษา (โรงเรียน),จังหวัด',
    '"STD-001","ตัวอย่าง ชื่อนามสกุล","example.student@school.ac.th","ม.3/1","1","โรงเรียนตัวอย่าง","กรุงเทพมหานคร"'
  ].join('\r\n');
  triggerCsvDownload(csvContent, 'twp_m3_roster_template.csv');
}

function exportScoresToCSV() {
  if (submissionsCache.length === 0) return showToast('ไม่มีข้อมูลคะแนนสำหรับส่งออก', 'warning');
  const headers = ['Timestamp', 'SubmissionID', 'Email', 'StudentName', 'School', 'GradeClass', 'StudentNo', 'Unit', 'Score', 'TotalScore', 'Percentage', 'StudentNote', 'TeacherFeedback'];
  const escCsv = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
  const rows = submissionsCache.map(s => [
    s.timestamp, s.submissionId, s.email, s.studentName, s.school, s.gradeClass,
    s.studentNo, s.unit, s.score, s.totalScore, s.percentage, s.studentNote, s.teacherFeedback
  ].map(escCsv).join(','));
  triggerCsvDownload('\uFEFF' + [headers.join(','), ...rows].join('\r\n'), `TWP_M3_Scores_${APP_UPDATED}.csv`);
}

function exportLoginsToCSV() {
  if (loginLogsCache.length === 0) return showToast('ไม่มีประวัติเข้าสู่ระบบสำหรับส่งออก', 'warning');
  const headers = ['Timestamp', 'StudentID', 'StudentName', 'Email', 'School', 'GradeClass', 'LoginType', 'Status'];
  const escCsv = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
  const rows = loginLogsCache.map(l => [
    l.timestamp, l.studentId, l.studentName, l.email, l.school, l.gradeClass, l.loginType, l.status
  ].map(escCsv).join(','));
  triggerCsvDownload('\uFEFF' + [headers.join(','), ...rows].join('\r\n'), `TWP_M3_LoginLogs_${APP_UPDATED}.csv`);
}

function triggerCsvDownload(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// =========================================================================
// SYSTEM SETTINGS, HEALTH CHECK (pingHealth) & PIN CHANGE
// =========================================================================

function updateGasStatusBadge() {
  const badge = document.getElementById('gasConnectionBadge');
  if (!badge) return;
  badge.innerText = googleAppsScriptUrl ? '🟢 เชื่อมต่อ Google Sheet แล้ว' : '🟡 ยังไม่ได้ระบุ GAS URL';
}

function saveSystemSettings() {
  const val = (document.getElementById('settingGasUrl')?.value || '').trim();
  if (!val || !val.startsWith('https://script.google.com/')) {
    return showToast('กรุณาระบุ Google Apps Script URL ที่ขึ้นต้นด้วย https://script.google.com/', 'error');
  }
  googleAppsScriptUrl = val;
  if (val === DEFAULT_GAS_URL) localStorage.removeItem(LS_GAS_URL);
  else localStorage.setItem(LS_GAS_URL, val);
  updateGasStatusBadge();
  showToast('บันทึกการตั้งค่า URL เรียบร้อยแล้ว', 'success');
}

function resetDefaultGasUrl() {
  googleAppsScriptUrl = DEFAULT_GAS_URL;
  localStorage.removeItem(LS_GAS_URL);
  const input = document.getElementById('settingGasUrl');
  if (input) input.value = DEFAULT_GAS_URL;
  updateGasStatusBadge();
  showToast('คืนค่า URL เริ่มต้นเรียบร้อยแล้ว', 'info');
}

async function testGoogleSheetConnection() {
  const resBox = document.getElementById('testConnectionResult');
  if (resBox) {
    resBox.className = 'p-3 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700';
    resBox.innerText = 'กำลังตรวจสอบสุขภาพระบบ (pingHealth)...';
    resBox.classList.remove('hidden');
  }
  try {
    const data = await callGasGet('pingHealth');
    if (data && data.ok) {
      if (resBox) {
        resBox.className = 'p-3 rounded-xl text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-900';
        resBox.innerText = `🟢 พร้อมทำงาน | GAS ${data.meta?.appVersion || ''} (${data.status}) | เวลา: ${data.meta?.timestamp || ''}`;
      }
      showToast('เชื่อมต่อ Google Sheet สำเร็จสมบูรณ์', 'success');
    } else {
      throw new Error((data && data.message) || 'ตอบกลับผิดปกติ');
    }
  } catch (err) {
    if (resBox) {
      resBox.className = 'p-3 rounded-xl text-xs font-bold bg-rose-50 border border-rose-200 text-rose-900';
      resBox.innerText = `❌ เชื่อมต่อไม่สำเร็จ [${err.code || 'ERR'}]: ${err.message}`;
    }
    showToast('เชื่อมต่อไม่สำเร็จ: ' + err.message, 'error');
  }
}

async function changeTeacherPin() {
  const token = getTeacherToken();
  if (!token) return openTeacherAuthModal();
  const oldPin = (document.getElementById('settingOldPin')?.value || '').trim();
  const newPin = (document.getElementById('settingNewPin')?.value || '').trim();
  if (newPin.length < 4) return showToast('กรุณากำหนดรหัสผ่านใหม่อย่างน้อย 4 ตัวอักษร', 'error');

  try {
    const data = await callGasPost('updateTeacherPin', { token, oldPin, newPin });
    if (handleUnauthorizedTeacher(data)) return;
    if (data && data.ok) {
      if (document.getElementById('settingOldPin')) document.getElementById('settingOldPin').value = '';
      if (document.getElementById('settingNewPin')) document.getElementById('settingNewPin').value = '';
      showToast('เปลี่ยนรหัสผ่านคุณครูบนเซิร์ฟเวอร์เรียบร้อยแล้ว', 'success');
    } else {
      showToast((data && data.message) || 'เปลี่ยนรหัสผ่านไม่สำเร็จ', 'error');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

// =========================================================================
// APP BOOTSTRAP & STARTUP HEALTH CHECK + ESCAPE KEY ACCESSIBILITY
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
  loadStoredSettings();
  updateLiveDateTime();
  setInterval(updateLiveDateTime, 1000);

  // Silent fast startup pingHealth
  callGasGet('pingHealth')
    .then(data => {
      const statusDot = document.getElementById('tickerHealthText');
      if (statusDot && data && data.ok) {
        statusDot.innerText = `พร้อมทำงาน (${data.meta?.appVersion || APP_VERSION})`;
      }
    })
    .catch(err => {
      const statusDot = document.getElementById('tickerHealthText');
      if (statusDot) statusDot.innerText = `โหมดออฟไลน์ (${err.code || 'OFFLINE'})`;
    });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ['resultModal', 'studentModal', 'teacherAuthModal', 'teacherDashboardModal',
      'certificateModal', 'teacherFeedbackModal', 'feedbackLookupModal', 'pdpaModal'].forEach(id => {
      document.getElementById(id)?.classList.add('hidden');
    });
  }
});
