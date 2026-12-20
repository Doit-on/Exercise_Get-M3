/**
 * =========================================================================
 * exercise.js — Navigation, Exercise Engine, Grading & Offline Queue Sync
 * Get INVOLVED! M.3 Online Exercise & E-Certificate (v2.1.0)
 * =========================================================================
 */

function updateLiveDateTime() {
  const now = new Date();
  const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const thaiMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const d = now.getDate();
  const m = thaiMonths[now.getMonth()];
  const y = now.getFullYear() + 543;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const tickerEl = document.getElementById('liveDateTimeDisplay');
  if (tickerEl) tickerEl.innerText = `วัน${thaiDays[now.getDay()]}ที่ ${d} ${m} ${y} • ${hh}:${mm}:${ss} น.`;

  const examTimeEl = document.getElementById('examAutoTimestamp');
  if (examTimeEl) examTimeEl.innerText = `วันที่ทำ: ${d} ${m} ${y} ${hh}:${mm} น.`;
}

function loadStoredSettings() {
  // Clean legacy keys from older versions
  ['twp_m2_submissions', 'twp_m2_submissions_v2', 'twp_m3_submissions', 'twp_m3_submissions_v2',
    'twp_m3_submissions_v3', 'twp_m3_submissions_v4', 'twp_m3_students_db_v2',
    'twp_m3_students_db_v4', 'twp_m3_teacher_pin', 'twp_m2_students_db'].forEach(k => {
    try { localStorage.removeItem(k); } catch (err) { console.warn('Storage cleanup skipped:', err.message); }
  });

  try {
    const storedProfile = localStorage.getItem(LS_STUDENT_PROFILE);
    if (storedProfile) studentProfile = JSON.parse(storedProfile);

    const storedUrl = localStorage.getItem(LS_GAS_URL);
    googleAppsScriptUrl = (storedUrl && storedUrl.trim()) ? storedUrl.trim() : DEFAULT_GAS_URL;
    const gasInput = document.getElementById('settingGasUrl');
    if (gasInput) gasInput.value = googleAppsScriptUrl;

    const storedSubs = localStorage.getItem(LS_SUBMISSIONS);
    submissionsCache = storedSubs ? JSON.parse(storedSubs) : [];
    if (!Array.isArray(submissionsCache)) submissionsCache = [];

    const storedCerts = localStorage.getItem(LS_CERTS);
    certificatesCache = storedCerts ? JSON.parse(storedCerts) : [];
    if (!Array.isArray(certificatesCache)) certificatesCache = [];

    const savedAns = localStorage.getItem(LS_SAVED_ANSWERS);
    if (savedAns) userAnswers = JSON.parse(savedAns);
  } catch (e) {
    console.warn('Error loading local state:', e.message);
  }

  updateGasStatusBadge();
  renderStudentProfile();
  checkAndUnlockCertificate();
  flushOfflineScoreQueue();
}

function navigateTo(viewName) {
  const landing = document.getElementById('viewLandingPage');
  const exercise = document.getElementById('viewExercisePage');
  const btnHome = document.getElementById('btnHeaderHome');
  if (!landing || !exercise) return;

  if (viewName === 'exercise') {
    landing.classList.add('hidden');
    exercise.classList.remove('hidden');
    if (btnHome) btnHome.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    exercise.classList.add('hidden');
    landing.classList.remove('hidden');
    if (btnHome) btnHome.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function startExerciseDirect(unitKey) {
  navigateTo('exercise');
  switchUnit(unitKey);
}

function switchUnit(unitKey) {
  currentUnitKey = unitKey;
  document.querySelectorAll('.unit-tab-btn').forEach(btn => {
    btn.className = 'unit-tab-btn text-left p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-amber-300 text-slate-700 shadow-xs transition';
    const sub = btn.querySelectorAll('div');
    if (sub[0]) sub[0].className = 'text-xs font-semibold text-slate-400';
    if (sub[1]) sub[1].className = 'font-extrabold text-sm sm:text-base text-slate-800 truncate mt-0.5';
    if (sub[2]) sub[2].className = 'text-xs text-slate-500 mt-0.5 truncate';
  });

  const activeBtn = document.getElementById(`tab-${unitKey}`);
  if (activeBtn) {
    activeBtn.className = 'unit-tab-btn active text-left p-3.5 rounded-2xl border-2 border-slate-900 bg-slate-900 text-white shadow-md transition';
    const sub = activeBtn.querySelectorAll('div');
    if (sub[0]) sub[0].className = 'text-xs font-bold text-amber-400';
    if (sub[1]) sub[1].className = 'font-black text-sm sm:text-base text-white truncate mt-0.5';
    if (sub[2]) sub[2].className = 'text-xs text-slate-300 mt-0.5 truncate';
  }

  renderExercise(unitKey);
  updateProgress();
}

function formatPromptForDisplay(promptText) {
  if (!promptText) return '';
  const safe = escapeHtml(promptText);
  const highlighted = safe
    .replace(/_{3,}/g, '<span class="inline-block px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold text-xs sm:text-sm mx-1">________</span>');
  return `<div class="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">${highlighted}</div>`;
}

function renderExercise(unitKey) {
  const container = document.getElementById('exerciseContainer');
  const unit = UNITS_DATA[unitKey];
  if (!container || !unit) return;

  let html = '';
  unit.sections.forEach((section, sIdx) => {
    html += `
      <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 space-y-5 transition">
        <div class="border-b border-slate-100 pb-4">
          <div class="flex items-center gap-2 mb-1.5">
            <span class="inline-flex items-center px-3 py-1 bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs rounded-full font-code">
              PART ${sIdx + 1}
            </span>
            <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">M.3 Assessment</span>
          </div>
          <h3 class="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug tracking-tight">${escapeHtml(section.title)}</h3>
          <p class="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">${escapeHtml(section.description)}</p>
        </div>
    `;

    if (section.type === 'matching') {
      html += `<div class="space-y-3.5">${section.questions.map((q, qIdx) => {
        const val = userAnswers[q.id] || '';
        const cleanTerm = q.term.replace(/^\d+\.\s*/, '');
        const isSelected = Boolean(val);
        return `
          <div id="card_${q.id}" class="question-card p-4 sm:p-5 rounded-2xl border-2 ${isSelected ? 'border-amber-400 bg-amber-50/40 shadow-xs' : 'border-slate-200 bg-slate-50/70'} flex flex-col md:flex-row md:items-center justify-between gap-3.5 transition">
            <div class="flex items-center gap-3 min-w-0 md:flex-1">
              <span class="w-8 h-8 rounded-xl ${isSelected ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-200 text-slate-700 font-bold'} flex items-center justify-center text-xs sm:text-sm flex-shrink-0 shadow-xs font-code">
                ${qIdx + 1}
              </span>
              <div class="min-w-0">
                <span class="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight block">${escapeHtml(cleanTerm)}</span>
                <span class="text-xs text-slate-400">คำศัพท์ที่ ${qIdx + 1}</span>
              </div>
            </div>
            <div class="w-full md:w-[420px] lg:w-[480px] flex-shrink-0">
              <select aria-label="เลือกความหมายสำหรับ ${escapeHtml(cleanTerm)}" onchange="onAnswerChange('${q.id}', this.value)" class="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-semibold text-slate-800 bg-white border-2 ${isSelected ? 'border-amber-500 bg-amber-50/30' : 'border-slate-300'} rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none shadow-xs transition">
                <option value="">-- แตะเลือกความหมายภาษาอังกฤษ (Definition) --</option>
                ${section.options.map(opt => `<option value="${escapeHtml(opt.code)}" ${val === opt.code ? 'selected' : ''}>${escapeHtml(opt.code)}. ${escapeHtml(opt.label)}</option>`).join('')}
              </select>
            </div>
          </div>`;
      }).join('')}</div>`;
    } else if (section.type === 'fill_select') {
      html += `
        <div class="space-y-4">
          <div class="p-4 bg-gradient-to-r from-amber-50/90 to-orange-50/70 border border-amber-200 rounded-2xl">
            <span class="text-xs font-bold text-amber-950 uppercase tracking-wider block mb-2.5">📦 คลังคำศัพท์สำหรับเลือกตอบ (Word Bank):</span>
            <div class="flex flex-wrap gap-2">
              ${section.wordBank.map(w => `<span class="px-3.5 py-1.5 bg-white text-slate-900 font-bold text-sm rounded-xl border border-amber-300 shadow-xs">${escapeHtml(w)}</span>`).join('')}
            </div>
          </div>
          ${section.questions.map((q, qIndex) => {
            let blankCounter = 0;
            const textWithInlineSelects = q.text.split('[___]').reduce((acc, part, pIdx, arr) => {
              const safePart = escapeHtml(part).replace(/\n/g, '<br>');
              if (pIdx === arr.length - 1) return acc + safePart;
              const blank = q.blanks[blankCounter];
              const bVal = blank ? (userAnswers[blank.id] || '') : '';
              const blankNum = blankCounter + 1;
              blankCounter++;
              const placeholderText = q.blanks.length > 1 ? `-- ช่องที่ ${blankNum} --` : '-- แตะเลือกคำตอบ --';
              const selectHtml = `
                <span class="inline-block mx-1 my-1 align-middle">
                  <select aria-label="เลือกคำตอบข้อ ${qIndex + 1}" onchange="onAnswerChange('${blank ? blank.id : ''}', this.value)" class="min-h-[44px] px-3.5 py-2 text-sm font-bold text-slate-900 bg-white border-2 ${bVal ? 'border-amber-500 bg-amber-50/80 shadow-xs' : 'border-slate-300'} rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none transition shadow-xs max-w-[260px]">
                    <option value="">${placeholderText}</option>
                    ${section.wordBank.map(wb => `<option value="${escapeHtml(wb)}" ${bVal === wb ? 'selected' : ''}>${escapeHtml(wb)}</option>`).join('')}
                  </select>
                </span>`;
              return acc + safePart + selectHtml;
            }, '');
            return `
              <div id="card_${q.id}" class="question-card p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2">
                <div class="flex items-center gap-2 mb-1">
                  <span class="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 font-bold flex items-center justify-center text-xs flex-shrink-0 font-code">${qIndex + 1}</span>
                  <span class="text-xs font-bold text-slate-500 uppercase tracking-wide">เติมคำลงในช่องว่าง:</span>
                </div>
                <div class="text-sm sm:text-base text-slate-800 font-medium leading-loose pl-1">${textWithInlineSelects}</div>
              </div>`;
          }).join('')}
        </div>`;
    } else if (section.type === 'multiple_choice') {
      html += `<div class="space-y-4">${section.questions.map((q, qIndex) => {
        const val = userAnswers[q.id] || '';
        return `
          <div id="card_${q.id}" class="question-card p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
            <div class="flex items-start gap-3">
              <span class="w-7 h-7 rounded-lg bg-slate-900 text-amber-400 font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5 shadow-xs font-code">${qIndex + 1}</span>
              <div class="flex-1">${formatPromptForDisplay(q.prompt)}</div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 pl-0 sm:pl-10">
              ${q.choices.map((c, cIdx) => {
                const isChecked = val === c;
                const letter = String.fromCharCode(65 + cIdx);
                return `
                  <label data-qid="${q.id}" data-cidx="${cIdx}" onclick="selectRadioChoiceByIndex('${q.id}', ${cIdx}, this)" class="choice-label min-h-[44px] cursor-pointer flex items-center gap-3 p-3.5 rounded-xl border-2 ${isChecked ? 'border-amber-500 bg-amber-50/90 text-slate-950 font-bold shadow-xs ring-2 ring-amber-500/20' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'} transition">
                    <span class="choice-letter w-6 h-6 rounded-lg ${isChecked ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-100 text-slate-600 font-bold'} flex items-center justify-center text-xs flex-shrink-0 font-code">${letter}</span>
                    <input type="radio" name="ans_${q.id}" ${isChecked ? 'checked' : ''} class="hidden">
                    <span class="text-sm leading-snug flex-1">${escapeHtml(c)}</span>
                  </label>`;
              }).join('')}
            </div>
          </div>`;
      }).join('')}</div>`;
    }

    html += `</div>`;
  });

  container.innerHTML = html;
}

function selectRadioChoiceByIndex(questionId, choiceIdx, labelEl) {
  const unit = UNITS_DATA[currentUnitKey];
  if (!unit) return;
  let choiceText = '';
  unit.sections.forEach(sec => {
    if (sec.type === 'multiple_choice') {
      const q = sec.questions.find(item => item.id === questionId);
      if (q && q.choices[choiceIdx] !== undefined) choiceText = q.choices[choiceIdx];
    }
  });
  if (!choiceText) return;
  onAnswerChange(questionId, choiceText);

  const card = document.getElementById(`card_${questionId}`);
  if (card) {
    card.querySelectorAll('.choice-label').forEach(lbl => {
      lbl.className = 'choice-label min-h-[44px] cursor-pointer flex items-center gap-3 p-3.5 rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition';
      const lt = lbl.querySelector('.choice-letter');
      if (lt) lt.className = 'choice-letter w-6 h-6 rounded-lg bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs flex-shrink-0 font-code';
    });
    if (labelEl) {
      labelEl.className = 'choice-label min-h-[44px] cursor-pointer flex items-center gap-3 p-3.5 rounded-xl border-2 border-amber-500 bg-amber-50/90 text-slate-950 font-bold shadow-xs ring-2 ring-amber-500/20 transition';
      const lt = labelEl.querySelector('.choice-letter');
      if (lt) lt.className = 'choice-letter w-6 h-6 rounded-lg bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xs flex-shrink-0 font-code';
    }
  }
}

function onAnswerChange(questionId, val) {
  if (!questionId) return;
  if (val) userAnswers[questionId] = val;
  else delete userAnswers[questionId];
  localStorage.setItem(LS_SAVED_ANSWERS, JSON.stringify(userAnswers));

  const card = document.getElementById(`card_${questionId}`);
  if (card) card.classList.remove('unanswered-highlight');
  updateProgress();
}

function resetCurrentUnitAnswers(confirmDialog = true) {
  if (confirmDialog && !confirm('ต้องการล้างคำตอบทั้งหมดในบทเรียนนี้เพื่อเริ่มทำใหม่ใช่หรือไม่?')) return;
  getUnitQuestionList(currentUnitKey).forEach(q => { delete userAnswers[q.id]; });
  localStorage.setItem(LS_SAVED_ANSWERS, JSON.stringify(userAnswers));
  renderExercise(currentUnitKey);
  updateProgress();
  showToast('ล้างคำตอบในบทเรียนนี้เรียบร้อยแล้ว', 'info');
}

function getUnitQuestionList(unitKey) {
  const unit = UNITS_DATA[unitKey];
  if (!unit) return [];
  const list = [];
  unit.sections.forEach(sec => {
    if (sec.type === 'fill_select') {
      sec.questions.forEach(q => {
        q.blanks.forEach(b => list.push({ id: b.id, cardId: q.id, label: b.label, answer: b.answer, explanation: q.explanation }));
      });
    } else {
      sec.questions.forEach(q => {
        list.push({ id: q.id, cardId: q.id, label: q.term || q.prompt || q.text, answer: q.answer, explanation: q.explanation });
      });
    }
  });
  return list;
}

function checkAnswer(q, studentAns) {
  const cleanStudentAns = String(studentAns || '').trim();
  const correctAns = String(q.answer || '').trim();
  if (!cleanStudentAns) {
    return { isCorrect: false, studentAns: '(ไม่ได้ตอบ)', correctAns: correctAns, explanation: q.explanation };
  }
  return {
    isCorrect: cleanStudentAns.toLowerCase() === correctAns.toLowerCase(),
    studentAns: cleanStudentAns,
    correctAns: correctAns,
    explanation: q.explanation
  };
}

function updateProgress() {
  const qList = getUnitQuestionList(currentUnitKey);
  const total = qList.length;
  const answered = qList.filter(q => userAnswers[q.id] && String(userAnswers[q.id]).trim() !== '').length;
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;

  const summaryEl = document.getElementById('unitProgressSummary');
  if (summaryEl) summaryEl.innerText = `ตอบแล้ว ${answered} / ${total} ข้อ (${pct}%)`;

  const barEl = document.getElementById('unitProgressBar');
  if (barEl) barEl.style.width = `${pct}%`;

  const btnReveal = document.getElementById('btnRevealAnswers');
  const iconReveal = document.getElementById('btnRevealIcon');
  const textReveal = document.getElementById('btnRevealText');
  if (btnReveal && iconReveal && textReveal) {
    if (answered === total && total > 0) {
      btnReveal.className = 'min-h-[44px] px-4 py-3 text-sm font-bold rounded-2xl transition flex items-center justify-center gap-2 bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200 cursor-pointer shadow-xs';
      iconReveal.innerText = '🔓';
      textReveal.innerText = 'ส่งตรวจ & ดูเฉลยละเอียด';
    } else {
      btnReveal.className = 'min-h-[44px] px-4 py-3 text-sm font-bold rounded-2xl transition flex items-center justify-center gap-2 bg-slate-200 text-slate-700 cursor-pointer shadow-xs';
      iconReveal.innerText = '🔒';
      textReveal.innerText = `เฉลยคำตอบ (เหลืออีก ${total - answered} ข้อ)`;
    }
  }
}

function triggerRevealAnswerKey() {
  const qList = getUnitQuestionList(currentUnitKey);
  const unanswered = qList.filter(q => !userAnswers[q.id] || String(userAnswers[q.id]).trim() === '');
  if (unanswered.length > 0) {
    showToast(`ยังมีข้อที่ยังไม่ได้ตอบอีก ${unanswered.length} ข้อ ระบบกำลังพาไปยังข้อแรกที่เว้นว่าง`, 'warning');
    const firstCard = document.getElementById(`card_${unanswered[0].cardId}`);
    if (firstCard) {
      firstCard.classList.add('unanswered-highlight');
      firstCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  revealAnswersAndShowModal(false);
}

function finishEarlyAndSummarize() {
  const qList = getUnitQuestionList(currentUnitKey);
  const answered = qList.filter(q => userAnswers[q.id] && String(userAnswers[q.id]).trim() !== '');
  if (answered.length === 0) {
    showToast('กรุณาตอบคำถามอย่างน้อย 1 ข้อก่อนสรุปคะแนน', 'warning');
    return;
  }
  if (!confirm(`คุณทำไปแล้ว ${answered.length}/${qList.length} ข้อ ต้องการส่งสรุปคะแนนเฉพาะข้อที่ทำใช่หรือไม่? (จะยังไม่ปลดล็อกเกียรติบัตร)`)) return;
  revealAnswersAndShowModal(true);
}

async function revealAnswersAndShowModal(isEarlyExit = false) {
  const btnSubmit = document.getElementById('btnSubmitAnswers');
  if (btnSubmit) btnSubmit.disabled = true;

  try {
    const unit = UNITS_DATA[currentUnitKey];
    const qList = getUnitQuestionList(currentUnitKey);
    let score = 0;
    const reviewList = [];
    const unitAnswersObj = {};

    qList.forEach(q => {
      const ans = userAnswers[q.id] || '';
      unitAnswersObj[q.id] = ans;
      const result = checkAnswer(q, ans);
      if (result.isCorrect) score++;
      reviewList.push({ label: q.label, ...result });
    });

    const total = qList.length;
    const pct = total > 0 ? ((score / total) * 100).toFixed(1) + '%' : '0.0%';
    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const subId = `SUB-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reqId = `REQ-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const noteEl = document.getElementById('studentNoteInput');
    const studentNote = noteEl ? noteEl.value.trim() : '';

    const record = {
      requestId: reqId,
      timestamp: ts,
      submissionId: subId,
      studentId: studentProfile.studentId || '',
      email: studentProfile.email || '',
      studentName: studentProfile.name || '(นักเรียนทั่วไป)',
      school: studentProfile.school || '-',
      gradeClass: studentProfile.gradeClass || 'ม.3',
      studentNo: studentProfile.studentNo || '-',
      unit: unit.name + (isEarlyExit ? ' (เลิกทำก่อน)' : ''),
      score: score,
      totalScore: total,
      percentage: pct,
      isEarlyExit: isEarlyExit,
      studentNote: studentNote,
      teacherFeedback: '',
      teacherFeedbackDate: '',
      answers: unitAnswersObj,
      systemVersion: APP_VERSION
    };

    submissionsCache.unshift(record);
    localStorage.setItem(LS_SUBMISSIONS, JSON.stringify(submissionsCache));
    renderStudentProfile();
    checkAndUnlockCertificate();
    displayResultModal(score, total, pct, reviewList, isEarlyExit);

    await sendScoreToGoogleSheet(record);
  } finally {
    if (btnSubmit) btnSubmit.disabled = false;
  }
}

async function sendScoreToGoogleSheet(record) {
  const statusBox = document.getElementById('resultSyncStatus');
  const statusText = document.getElementById('resultSyncStatusText');
  if (statusText) statusText.innerText = 'กำลังบันทึกคะแนนขึ้น Google Sheet...';

  try {
    const data = await callGasPost('submitScore', record);
    if (data && (data.ok || data.status === 'success')) {
      if (statusBox) statusBox.className = 'p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-sm flex items-center justify-center gap-2 mb-5';
      if (statusText) statusText.innerText = 'บันทึกคะแนนเข้าสู่ Google Sheet เรียบร้อยแล้ว ✓';
      if (data.certificate) {
        certificatesCache.unshift({
          certId: data.certificate.certId,
          email: record.email,
          studentName: record.studentName,
          school: record.school,
          gradeClass: record.gradeClass,
          averageScore: data.certificate.avgScore,
          issueDate: data.certificate.issueDate
        });
        localStorage.setItem(LS_CERTS, JSON.stringify(certificatesCache));
        checkAndUnlockCertificate();
        showToast('🏆 ยินดีด้วย! คุณทำครบทั้ง 4 บทเรียนและได้รับเกียรติบัตรแล้ว', 'success', 6000);
      }
      return true;
    }
    throw new Error((data && data.message) || 'เซิร์ฟเวอร์ไม่สามารถบันทึกข้อมูลได้');
  } catch (err) {
    enqueueOfflineScore(record);
    if (statusBox) statusBox.className = 'p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl text-sm flex items-center justify-center gap-2 mb-5';
    if (statusText) statusText.innerText = `บันทึกคะแนนในเครื่องแล้ว (รอซิงก์อัตโนมัติเมื่อออนไลน์: ${err.code || 'OFFLINE'})`;
    return false;
  }
}

function enqueueOfflineScore(record) {
  try {
    const q = JSON.parse(localStorage.getItem(LS_OFFLINE_QUEUE) || '[]');
    if (!q.some(item => item.submissionId === record.submissionId)) {
      q.push(record);
      localStorage.setItem(LS_OFFLINE_QUEUE, JSON.stringify(q));
    }
  } catch (err) {
    console.warn('Offline queue save failed:', err.message);
  }
}

async function flushOfflineScoreQueue() {
  if (!navigator.onLine || !googleAppsScriptUrl) return;
  let queue = [];
  try { queue = JSON.parse(localStorage.getItem(LS_OFFLINE_QUEUE) || '[]'); } catch (e) { return; }
  if (!Array.isArray(queue) || queue.length === 0) return;

  const remaining = [];
  for (const rec of queue) {
    try {
      const res = await callGasPost('submitScore', rec);
      if (!(res && (res.ok || res.status === 'success'))) remaining.push(rec);
    } catch (e) {
      remaining.push(rec);
    }
  }
  localStorage.setItem(LS_OFFLINE_QUEUE, JSON.stringify(remaining));
  if (remaining.length < queue.length) {
    showToast(`ซิงก์คะแนนค้างส่งขึ้น Google Sheet สำเร็จ ${queue.length - remaining.length} รายการ`, 'success');
  }
}

function displayResultModal(score, total, percentage, reviewList, isEarlyExit = false) {
  const modal = document.getElementById('resultModal');
  if (!modal) return;
  const pctNum = parseFloat(percentage) || 0;
  document.getElementById('resultEmoji').innerText = isEarlyExit ? '📝' : (pctNum >= 80 ? '🎉' : pctNum >= 50 ? '👍' : '💪');
  document.getElementById('resultTitle').innerText = isEarlyExit ? 'สรุปคะแนนเฉพาะข้อที่ทำ' : (pctNum >= 80 ? 'ยอดเยี่ยมมาก! ทำแบบฝึกหัดเสร็จสมบูรณ์' : 'ทำแบบฝึกหัดเสร็จเรียบร้อยแล้ว');
  document.getElementById('resultSubtitle').innerText = isEarlyExit ? 'คุณสามารถกลับมาทำต่อให้ครบทุกข้อเพื่อรับเกียรติบัตรได้' : 'ตรวจคำตอบและบันทึกคะแนนเรียบร้อยแล้ว';
  document.getElementById('resultScore').innerText = score;
  document.getElementById('resultTotal').innerText = total;
  document.getElementById('resultPercentage').innerText = `คิดเป็น ${percentage}`;

  const listEl = document.getElementById('resultReviewList');
  if (listEl) {
    listEl.innerHTML = reviewList.map((item, idx) => `
      <div class="p-3.5 rounded-2xl border ${item.isCorrect ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-200 bg-rose-50/70'} space-y-1.5">
        <div class="flex items-start justify-between gap-2">
          <span class="font-bold text-slate-900">${idx + 1}. ${escapeHtml(item.label)}</span>
          <span class="px-2 py-0.5 rounded-md text-xs font-bold flex-shrink-0 ${item.isCorrect ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'}">
            ${item.isCorrect ? '✓ ถูก' : '✕ ผิด'}
          </span>
        </div>
        <div class="text-xs text-slate-700">คำตอบของคุณ: <strong>${escapeHtml(item.studentAns)}</strong> ${!item.isCorrect ? ` | เฉลย: <strong class="text-emerald-800">${escapeHtml(item.correctAns)}</strong>` : ''}</div>
        <div class="text-xs text-slate-600 bg-white/80 p-2 rounded-lg border border-slate-200">💡 <strong>Tutor Insight:</strong> ${escapeHtml(item.explanation || '')}</div>
      </div>
    `).join('');
  }
  modal.classList.remove('hidden');
}

function closeResultModal() {
  const modal = document.getElementById('resultModal');
  if (modal) modal.classList.add('hidden');
}

function goToNextUnit() {
  closeResultModal();
  const order = ['unit5', 'unit6', 'unit7', 'unit8'];
  const idx = order.indexOf(currentUnitKey);
  if (idx >= 0 && idx < order.length - 1) {
    switchUnit(order[idx + 1]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    openCertificateModal();
  }
}

window.addEventListener('online', () => { flushOfflineScoreQueue(); });
