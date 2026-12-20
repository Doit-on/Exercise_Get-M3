/**
 * =========================================================================
 * auth.js — Student Authentication, Profile & Feedback Lookup (Zero PII)
 * Get INVOLVED! M.3 Online Exercise & E-Certificate (v2.1.0)
 * =========================================================================
 */

let emailLookupTimer = null;

function switchStudentAuthTab(tab) {
  hideFormError('loginErrorMessage');
  hideFormError('regErrorMessage');
  const tabs = ['login', 'register', 'profile', 'guest'];
  tabs.forEach(t => {
    const btn = document.getElementById(`stab-${t}`);
    const content = document.getElementById(`scontent-${t}`);
    if (!btn || !content) return;
    if (t === tab) {
      btn.className = 'py-2 rounded-xl bg-white text-amber-800 shadow-xs font-bold transition';
      content.classList.remove('hidden');
    } else {
      btn.className = 'py-2 rounded-xl text-slate-600 hover:text-slate-900 font-bold transition';
      content.classList.add('hidden');
    }
  });
  if (tab === 'profile') renderStudentProfile();
}

function openStudentModal() {
  const modal = document.getElementById('studentModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  if (studentProfile.name && (studentProfile.email || studentProfile.isLoggedIn)) {
    switchStudentAuthTab('profile');
  } else {
    switchStudentAuthTab('login');
  }
}

function closeStudentModal() {
  const modal = document.getElementById('studentModal');
  if (modal) modal.classList.add('hidden');
}

/**
 * ตรวจสอบสถานะบัญชีแบบปลอดภัย (ไม่แสดงชื่อ/โรงเรียนก่อนยืนยันรหัสผ่านตาม PDPA)
 */
function onStudentLoginEmailInput(emailInput) {
  const cleanEmail = String(emailInput || '').trim().toLowerCase();
  const previewCard = document.getElementById('studentAutoPreviewCard');
  const previewName = document.getElementById('previewStudentName');
  const previewSchool = document.getElementById('previewStudentSchool');
  const pwHint = document.getElementById('passwordHelperHint');
  if (!previewCard) return;

  if (emailLookupTimer) clearTimeout(emailLookupTimer);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    previewCard.classList.add('hidden');
    if (pwHint) pwHint.innerText = 'กรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร (หากเข้าระบบครั้งแรก ระบบจะตั้งรหัสผ่านให้ทันที)';
    return;
  }

  emailLookupTimer = setTimeout(async () => {
    try {
      const data = await callGasPost('lookupStudentStatus', { email: cleanEmail });
      if (data && data.ok && data.exists) {
        if (previewName) previewName.innerText = 'พบบัญชีอีเมลนี้ในฐานข้อมูลโครงการ ม.3';
        if (previewSchool) {
          previewSchool.innerText = data.hasPassword
            ? 'กรุณากรอกรหัสผ่านเพื่อยืนยันตัวตน'
            : 'เข้าสู่ระบบครั้งแรก: กรอกรหัสผ่านที่ต้องการตั้ง (อย่างน้อย 4 ตัวอักษร)';
        }
        if (pwHint) {
          pwHint.innerText = data.hasPassword
            ? '🔐 กรอกรหัสผ่านที่คุณเคยตั้งไว้'
            : '✨ เข้าระบบครั้งแรก: รหัสที่คุณกรอกจะถูกบันทึกเป็นรหัสผ่านประจำตัว';
        }
        previewCard.classList.remove('hidden');
      } else {
        previewCard.classList.add('hidden');
        if (pwHint) pwHint.innerText = 'หากยังไม่มีบัญชี สามารถคลิกแท็บ "ลงทะเบียนใหม่" ด้านบนได้ทันที';
      }
    } catch (err) {
      previewCard.classList.add('hidden');
    }
  }, 450);
}

async function handleStudentLoginSubmit(e) {
  e.preventDefault();
  const email = (document.getElementById('inputLoginEmail').value || '').trim().toLowerCase();
  const password = (document.getElementById('inputLoginPassword').value || '').trim();
  const submitBtn = document.getElementById('btnStudentLoginSubmit');
  hideFormError('loginErrorMessage');

  if (!email || password.length < 4) {
    showFormError('loginErrorMessage', 'กรุณาระบุอีเมลและรหัสผ่านอย่างน้อย 4 ตัวอักษร', 5000);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerText = 'กำลังตรวจสอบบัญชี...';

  try {
    const data = await callGasPost('studentLogin', { email, password });
    if (!(data && (data.ok || data.status === 'success') && data.student)) {
      throw new Error((data && data.message) || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    studentProfile = {
      studentId: data.student.studentId || '',
      name: data.student.name || '',
      school: data.student.school || '',
      gradeClass: data.student.gradeClass || 'ม.3',
      studentNo: data.student.studentNo || '',
      email: data.student.email || email,
      isLoggedIn: true
    };
    localStorage.setItem(LS_STUDENT_PROFILE, JSON.stringify(studentProfile));
    if (data.studentToken) setStudentToken(data.studentToken);

    // Sync student's own historical submissions & cert from server
    await syncMySubmissionsFromServer();

    renderStudentProfile();
    checkAndUnlockCertificate();
    closeStudentModal();
    document.getElementById('inputLoginPassword').value = '';
    showToast(`ยินดีต้อนรับ ${studentProfile.name} เข้าสู่ระบบสำเร็จ`, 'success');
  } catch (err) {
    showFormError('loginErrorMessage', err.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่', 6000);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>เข้าสู่ระบบ (Sign In)</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>';
  }
}

async function handleStudentRegisterSubmit(e) {
  e.preventDefault();
  const name = (document.getElementById('inputRegName').value || '').trim();
  const school = (document.getElementById('inputRegSchool').value || '').trim();
  const gradeClass = (document.getElementById('inputRegGrade').value || 'ม.3').trim();
  const studentNo = (document.getElementById('inputRegNo').value || '').trim();
  const email = (document.getElementById('inputRegEmail').value || '').trim().toLowerCase();
  const password = (document.getElementById('inputRegPassword').value || '').trim();
  const submitBtn = document.getElementById('btnStudentRegSubmit');
  hideFormError('regErrorMessage');

  if (!name || !school || !email || password.length < 4) {
    showFormError('regErrorMessage', 'กรุณากรอกชื่อ โรงเรียน อีเมล และรหัสผ่านอย่างน้อย 4 ตัวอักษร', 5000);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerText = 'กำลังสร้างบัญชี...';

  try {
    const data = await callGasPost('studentRegister', { name, school, gradeClass, studentNo, email, password });
    if (!(data && (data.ok || data.status === 'success') && data.student)) {
      throw new Error((data && data.message) || 'ไม่สามารถลงทะเบียนได้');
    }

    studentProfile = {
      studentId: data.student.studentId || '',
      name, school, gradeClass, studentNo, email,
      isLoggedIn: true
    };
    localStorage.setItem(LS_STUDENT_PROFILE, JSON.stringify(studentProfile));
    if (data.studentToken) setStudentToken(data.studentToken);

    renderStudentProfile();
    checkAndUnlockCertificate();
    closeStudentModal();
    document.getElementById('inputRegPassword').value = '';
    showToast('🎉 ลงทะเบียนและเข้าสู่ระบบเรียบร้อยแล้ว!', 'success');
  } catch (err) {
    showFormError('regErrorMessage', err.message || 'เกิดข้อผิดพลาดในการลงทะเบียน', 6000);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerText = 'สร้างบัญชี & เข้าสู่ระบบทันที';
  }
}

function handleGuestProfileSubmit(e) {
  e.preventDefault();
  const name = (document.getElementById('inputGuestName').value || '').trim();
  const school = (document.getElementById('inputGuestSchool').value || '').trim();
  const gradeClass = (document.getElementById('inputGuestGrade').value || 'ม.3').trim();
  const studentNo = (document.getElementById('inputGuestNo').value || '').trim();

  if (!name || !school) {
    showToast('กรุณากรอกชื่อและโรงเรียน', 'warning');
    return;
  }

  studentProfile = {
    studentId: 'GUEST-' + Math.floor(1000 + Math.random() * 9000),
    name, school, gradeClass, studentNo,
    email: '',
    isLoggedIn: false
  };
  setStudentToken('');
  localStorage.setItem(LS_STUDENT_PROFILE, JSON.stringify(studentProfile));
  renderStudentProfile();
  checkAndUnlockCertificate();
  closeStudentModal();
  showToast('บันทึกข้อมูลเรียบร้อยแล้ว (โหมดทดลองใช้)', 'info');
}

async function studentLogout() {
  const sTok = getStudentToken();
  if (sTok) {
    callGasPost('logout', { studentToken: sTok }).catch(err => console.warn('Logout revoke skipped:', err.message));
  }
  setStudentToken('');
  studentProfile = { studentId: '', name: '', school: '', gradeClass: '', studentNo: '', email: '', isLoggedIn: false };
  localStorage.setItem(LS_STUDENT_PROFILE, JSON.stringify(studentProfile));
  renderStudentProfile();
  checkAndUnlockCertificate();
  closeStudentModal();
  showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
}

async function syncMySubmissionsFromServer() {
  const sTok = getStudentToken();
  if (!sTok) return;
  try {
    const data = await callGasPost('getMySubmissions', { studentToken: sTok });
    if (data && data.ok && Array.isArray(data.submissions)) {
      const myEmail = (studentProfile.email || '').toLowerCase();
      const others = submissionsCache.filter(s => (s.email || '').toLowerCase() !== myEmail);
      submissionsCache = [...data.submissions, ...others];
      localStorage.setItem(LS_SUBMISSIONS, JSON.stringify(submissionsCache));
    }
    const prog = await callGasPost('checkStudentProgress', { studentToken: sTok });
    if (prog && prog.ok && prog.progress && prog.progress.certificate) {
      const c = prog.progress.certificate;
      certificatesCache = [{
        certId: c.certId,
        email: studentProfile.email,
        studentName: studentProfile.name,
        school: studentProfile.school,
        gradeClass: studentProfile.gradeClass,
        averageScore: c.avgScore,
        issueDate: c.issueDate
      }];
      localStorage.setItem(LS_CERTS, JSON.stringify(certificatesCache));
    }
  } catch (err) {
    console.warn('Could not sync student progress:', err.message);
  }
}

function renderStudentProfile() {
  const nameEl = document.getElementById('displayStudentName');
  const detailsEl = document.getElementById('displayStudentDetails');
  const badgeEl = document.getElementById('studentStatusBadge');
  const btnText = document.getElementById('btnStudentModalText');
  const headerName = document.getElementById('headerStudentName');
  const headerIcon = document.getElementById('headerStudentIcon');
  const wbName = document.getElementById('workbookStudentName');

  const lpBadge = document.getElementById('landingStudentStatusBadge');
  const lpDesc = document.getElementById('landingStudentDesc');
  const lpBtnText = document.getElementById('landingStudentBtnText');
  const lpInfoBox = document.getElementById('landingStudentInfoBox');
  const lpInfoText = document.getElementById('landingStudentInfoText');

  const profLoggedView = document.getElementById('profileLoggedView');
  const profNotLoggedView = document.getElementById('profileNotLoggedView');

  if (studentProfile && studentProfile.name) {
    const detailStr = `${studentProfile.school || '-'} | ชั้น ${studentProfile.gradeClass || 'ม.3'}${studentProfile.studentNo ? ` เลขที่ ${studentProfile.studentNo}` : ''}`;
    if (nameEl) nameEl.innerText = studentProfile.name;
    if (detailsEl) detailsEl.innerText = detailStr;
    if (badgeEl) {
      badgeEl.className = studentProfile.isLoggedIn
        ? 'bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold'
        : 'bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold';
      badgeEl.innerText = studentProfile.isLoggedIn ? 'เข้าสู่ระบบแล้ว' : 'โหมดทดลองใช้';
    }
    if (btnText) btnText.innerText = 'ดูโปรไฟล์ / เปลี่ยนบัญชี';
    if (headerName) headerName.innerText = studentProfile.name;
    if (wbName) wbName.innerText = studentProfile.name;
    if (headerIcon) headerIcon.className = 'w-2 h-2 rounded-full bg-emerald-500';

    if (lpBadge) {
      lpBadge.className = 'bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold';
      lpBadge.innerText = studentProfile.isLoggedIn ? 'ยืนยันบัญชีแล้ว' : 'ระบุข้อมูลแล้ว';
    }
    if (lpDesc) lpDesc.innerText = `พร้อมบันทึกคะแนนและออกเกียรติบัตรในชื่อ ${studentProfile.name}`;
    if (lpBtnText) lpBtnText.innerText = 'ดูโปรไฟล์ / ออกจากระบบ';
    if (lpInfoBox) lpInfoBox.classList.remove('hidden');
    if (lpInfoText) lpInfoText.innerText = `${studentProfile.name} (${detailStr})`;

    if (profLoggedView) profLoggedView.classList.remove('hidden');
    if (profNotLoggedView) profNotLoggedView.classList.add('hidden');

    const pName = document.getElementById('profCardName');
    const pEmail = document.getElementById('profCardEmail');
    const pSchool = document.getElementById('profCardSchool');
    if (pName) pName.innerText = studentProfile.name;
    if (pEmail) pEmail.innerText = studentProfile.email || 'โหมดทดลองใช้ (ไม่มีอีเมล)';
    if (pSchool) pSchool.innerText = detailStr;
  } else {
    if (nameEl) nameEl.innerText = 'กรุณาระบุชื่อ โรงเรียน และระดับชั้น';
    if (detailsEl) detailsEl.innerText = 'เพื่อบันทึกผลคะแนนและรับข้อเสนอแนะจากคุณครู';
    if (badgeEl) {
      badgeEl.className = 'bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-semibold';
      badgeEl.innerText = 'ยังไม่ได้ระบุข้อมูล';
    }
    if (btnText) btnText.innerText = 'เข้าสู่ระบบ / ข้อมูล';
    if (headerName) headerName.innerText = 'เข้าสู่ระบบ';
    if (wbName) wbName.innerText = 'กรุณาระบุชื่อ';
    if (headerIcon) headerIcon.className = 'w-2 h-2 rounded-full bg-amber-400';

    if (lpBadge) {
      lpBadge.className = 'bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-semibold';
      lpBadge.innerText = 'ยังไม่ได้ระบุข้อมูล';
    }
    if (lpDesc) lpDesc.innerText = 'กรุณาเข้าสู่ระบบด้วยอีเมลหรือระบุชื่อ เพื่อให้ระบบบันทึกคะแนนส่งคุณครูได้อย่างถูกต้อง';
    if (lpBtnText) lpBtnText.innerText = 'เข้าสู่ระบบนักเรียน';
    if (lpInfoBox) lpInfoBox.classList.add('hidden');

    if (profLoggedView) profLoggedView.classList.add('hidden');
    if (profNotLoggedView) profNotLoggedView.classList.remove('hidden');
  }
  updateProfileUnitsProgress();
}

function getStudentUnitStatus() {
  const userEmail = (studentProfile.email || '').toLowerCase().trim();
  const userName = (studentProfile.name || '').trim();
  const units = {
    unit5: { done: false, score: 0, total: 0, pct: 0 },
    unit6: { done: false, score: 0, total: 0, pct: 0 },
    unit7: { done: false, score: 0, total: 0, pct: 0 },
    unit8: { done: false, score: 0, total: 0, pct: 0 }
  };
  if (!userName && !userEmail) return units;

  submissionsCache.forEach(s => {
    const matchEmail = userEmail && s.email && s.email.toLowerCase() === userEmail;
    const matchName = !userEmail && userName && s.studentName === userName;
    if (!(matchEmail || matchName)) return;
    let key = null;
    if (s.unit && s.unit.includes('Unit 5')) key = 'unit5';
    else if (s.unit && s.unit.includes('Unit 6')) key = 'unit6';
    else if (s.unit && s.unit.includes('Unit 7')) key = 'unit7';
    else if (s.unit && s.unit.includes('Unit 8')) key = 'unit8';

    if (key && !String(s.unit).includes('เลิกทำก่อน') && s.status !== 'เลิกทำก่อน') {
      const pct = parseFloat(s.percentage) || 0;
      if (!units[key].done || pct > units[key].pct) {
        units[key] = { done: true, score: s.score, total: s.totalScore, pct: pct };
      }
    }
  });
  return units;
}

function updateProfileUnitsProgress() {
  const status = getStudentUnitStatus();
  let completedCount = 0;
  [5, 6, 7, 8].forEach(num => {
    const item = status[`unit${num}`];
    if (item && item.done) completedCount++;
    const badge = document.getElementById(`profUnit${num}Badge`);
    if (badge) {
      badge.innerText = item && item.done ? `✓ ${item.pct.toFixed(0)}%` : 'ยังไม่ทำ';
      badge.className = item && item.done
        ? 'text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md'
        : 'text-xs text-slate-400';
    }
  });
  const countEl = document.getElementById('profUnitsCompletedCount');
  if (countEl) countEl.innerText = `${completedCount} / 4 บทเรียน`;
}

function checkAndUnlockCertificate() {
  const status = getStudentUnitStatus();
  const doneCount = [status.unit5, status.unit6, status.unit7, status.unit8].filter(u => u.done).length;
  const headerCert = document.getElementById('btnHeaderCert');
  if (headerCert) {
    if (doneCount === 4) headerCert.classList.remove('hidden');
    else headerCert.classList.add('hidden');
  }
}

// =========================================================================
// STUDENT FEEDBACK & SCORE LOOKUP (Authenticated via studentToken)
// =========================================================================

function openFeedbackLookupModal() {
  const modal = document.getElementById('feedbackLookupModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  searchStudentFeedback();
}

function closeFeedbackLookupModal() {
  const modal = document.getElementById('feedbackLookupModal');
  if (modal) modal.classList.add('hidden');
}

async function searchStudentFeedback() {
  const container = document.getElementById('feedbackLookupResults');
  if (!container) return;

  const sTok = getStudentToken();
  if (sTok) {
    container.innerHTML = '<div class="text-center py-6 text-slate-400 text-sm">กำลังดึงข้อมูลผลคะแนนของคุณจาก Google Sheet...</div>';
    await syncMySubmissionsFromServer();
  }

  const userEmail = (studentProfile.email || '').toLowerCase().trim();
  const userName = (studentProfile.name || '').trim();
  const mine = submissionsCache.filter(s => {
    if (userEmail) return (s.email || '').toLowerCase() === userEmail;
    if (userName) return s.studentName === userName;
    return true;
  });

  if (mine.length === 0) {
    container.innerHTML = '<div class="text-center py-8 text-slate-400 text-sm">ยังไม่มีประวัติการส่งงาน (เข้าสู่ระบบนักเรียนก่อนทำแบบฝึกหัดเพื่อซิงก์ผลคะแนนจากทุกอุปกรณ์)</div>';
    return;
  }

  container.innerHTML = mine.map(item => `
    <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <span class="font-bold text-slate-900 text-sm">${escapeHtml(item.unit)}</span>
        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-xs font-code">${escapeHtml(item.score)}/${escapeHtml(item.totalScore)} (${escapeHtml(item.percentage)})</span>
      </div>
      <div class="text-xs text-slate-500">ส่งเมื่อ: ${escapeHtml(item.timestamp)} | ${escapeHtml(item.studentName)}</div>
      ${item.studentNote ? `<div class="text-xs bg-white p-2.5 rounded-xl border border-slate-200 text-slate-700"><strong>คำถามของคุณ:</strong> ${escapeHtml(item.studentNote)}</div>` : ''}
      ${item.teacherFeedback ? `<div class="text-xs bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-900"><strong>คำแนะนำจากคุณครู:</strong> ${escapeHtml(item.teacherFeedback)}</div>` : '<div class="text-xs text-slate-400 italic">รอข้อเสนอแนะจากคุณครู</div>'}
    </div>
  `).join('');
}
