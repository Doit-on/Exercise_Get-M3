/**
 * =========================================================================
 * certificate.js — Progressive E-Certificate High-DPI Canvas Renderer (M.3)
 * Get INVOLVED! M.3 Online Exercise & E-Certificate (v2.1.0)
 * =========================================================================
 */

const twpCertLogoImage = new Image();
twpCertLogoImage.src = 'twp-nex-logo.png?v=2.1.2';

function getProgressiveRevealedName(fullName, completedUnitsCount, totalUnits = 4) {
  if (!fullName || !fullName.trim()) {
    return { revealed: '', masked: '●●●●●', full: 'นักเรียน', pct: 0, completedCount: 0, isComplete: false };
  }
  const cleanName = fullName.trim();
  const clusters = cleanName.match(/\P{M}\p{M}*/gu) || Array.from(cleanName);
  const total = clusters.length;
  const ratio = Math.min(Math.max(completedUnitsCount / totalUnits, 0), 1);
  const pct = Math.round(ratio * 100);

  if (ratio >= 1) {
    return { revealed: cleanName, masked: '', full: cleanName, pct: 100, completedCount: completedUnitsCount, isComplete: true };
  }
  if (ratio === 0) {
    return { revealed: '', masked: '● '.repeat(Math.min(total, 12)).trim(), full: cleanName, pct: 0, completedCount: 0, isComplete: false };
  }

  const revealCount = Math.max(1, Math.ceil(total * ratio));
  return {
    revealed: clusters.slice(0, revealCount).join(''),
    masked: '● '.repeat(Math.min(Math.max(0, total - revealCount), 10)).trim(),
    full: cleanName,
    pct: pct,
    completedCount: completedUnitsCount,
    isComplete: false
  };
}

async function generateCertificateCanvas(certData) {
  const canvas = document.getElementById('certificateCanvas');
  if (!canvas) return;
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const ctx = canvas.getContext('2d');
  const w = canvas.width = 1200;
  const h = canvas.height = 850;
  const thaiYear = new Date().getFullYear() + 543;

  // 1. Background — Warm Ivory to Clean White
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(0.5, '#fffdf7');
  bgGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. M.3 Deep Slate Navy Outer Border + Warm Gold Inner Border
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d97706';
  ctx.strokeRect(38, 38, w - 76, h - 76);

  ctx.lineWidth = 1;
  ctx.strokeStyle = '#fde68a';
  ctx.strokeRect(44, 44, w - 88, h - 88);

  [[48, 48], [w - 48, 48], [48, h - 48], [w - 48, h - 48]].forEach(([cx, cy]) => {
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 3. Top TWP nex Logo (Preserving 3:1 Landscape Aspect Ratio)
  const drawLogo = (img) => {
    const ratio = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 3;
    const logoH = 54;
    const logoW = Math.round(logoH * ratio);
    ctx.drawImage(img, (w - logoW) / 2, 66, logoW, logoH);
  };
  if (twpCertLogoImage.complete && twpCertLogoImage.naturalWidth > 0) drawLogo(twpCertLogoImage);
  else twpCertLogoImage.onload = () => { drawLogo(twpCertLogoImage); drawSealLogo(twpCertLogoImage); };

  // 4. Company & Award Titles (Single-family Sarabun for zero floating vowels)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px Sarabun, sans-serif';
  ctx.fillText('บริษัท สำนักพิมพ์ ไทยวัฒนาพานิช จำกัด', w / 2, 166);

  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 13px Sarabun, sans-serif';
  ctx.fillText('THAI WATANA PANICH PUBLISHING CO., LTD.  •  EXCELLENCE IN EDUCATION', w / 2, 190);

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 38px Sarabun, sans-serif';
  ctx.fillText('เกียรติบัตรนี้มอบให้เพื่อแสดงว่า', w / 2, 248);

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 16px Sarabun, sans-serif';
  ctx.fillText('CERTIFICATE OF ACADEMIC ACHIEVEMENT  •  GRADE 9 (M.3)', w / 2, 276);

  // Gold Diamond Divider
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(340, 294);
  ctx.lineTo(570, 294);
  ctx.moveTo(630, 294);
  ctx.lineTo(w - 340, 294);
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(600, 287);
  ctx.lineTo(607, 294);
  ctx.lineTo(600, 301);
  ctx.lineTo(593, 294);
  ctx.closePath();
  ctx.fill();

  // 5. Recipient Name (Progressive Reveal)
  const statusObj = getStudentUnitStatus();
  const completedUnits = [statusObj.unit5, statusObj.unit6, statusObj.unit7, statusObj.unit8].filter(u => u.done).length;
  const rawStudentName = certData.studentName || (studentProfile && studentProfile.name) || 'นักเรียนโครงการ Get INVOLVED! ม.3';
  const revealInfo = getProgressiveRevealedName(rawStudentName, completedUnits, 4);

  if (revealInfo.isComplete) {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 48px Sarabun, sans-serif';
    ctx.fillText(revealInfo.full, w / 2, 364);
  } else {
    ctx.font = 'bold 44px Sarabun, sans-serif';
    const revW = ctx.measureText(revealInfo.revealed).width;
    const maskedText = revealInfo.masked ? ' ' + revealInfo.masked : '';
    ctx.font = '32px Sarabun, sans-serif';
    const maskW = ctx.measureText(maskedText).width;
    const startX = (w - (revW + maskW)) / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 44px Sarabun, sans-serif';
    ctx.fillText(revealInfo.revealed, startX, 364);
    ctx.fillStyle = '#d97706';
    ctx.font = '32px Sarabun, sans-serif';
    ctx.fillText(maskedText, startX + revW, 362);
    ctx.textAlign = 'center';

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 15px Sarabun, sans-serif';
    ctx.fillText(`🔒 ปลดล็อกแล้ว ${revealInfo.pct}% (${revealInfo.completedCount}/4 บท) • ทำแบบฝึกหัดครบ 4 บทเพื่อปลดล็อกชื่อเต็ม`, w / 2, 396);
  }

  // 6. School, Grade & Achievement (M.3!)
  ctx.fillStyle = '#334155';
  ctx.font = '22px Sarabun, sans-serif';
  ctx.fillText(`${certData.school || 'โรงเรียนในโครงการ'} (ระดับชั้น ${certData.gradeClass || 'ม.3'})`, w / 2, 426);

  ctx.fillStyle = '#475569';
  ctx.font = '21px Sarabun, sans-serif';
  ctx.fillText('ได้ผ่านการทำแบบฝึกหัดทบทวนบทเรียนภาษาอังกฤษออนไลน์', w / 2, 468);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px Sarabun, sans-serif';
  ctx.fillText('หลักสูตร Get INVOLVED! ชั้นมัธยมศึกษาปีที่ 3 ครบทุกหน่วยการเรียนรู้ (Unit 5 - 8)', w / 2, 504);

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 22px Sarabun, sans-serif';
  ctx.fillText(`ผลการประเมินคะแนนเฉลี่ยรวม: ${certData.averageScore || '-'}`, w / 2, 540);

  // 7. Serial Number & Issue Date Box
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(220, 568, w - 440, 48);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(220, 568, w - 440, 48);

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 15px Sarabun, sans-serif';
  ctx.fillText(`รหัสเกียรติบัตร: ${certData.certId || `CERT-TWP-M3-${thaiYear}`}   |   วันที่ออกเกียรติบัตร: ${certData.issueDate || thaiYear}`, w / 2, 598);

  // 8. Formal Authority Block (Left — Zero Fake Cursive)
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(210, 704);
  ctx.lineTo(450, 704);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px Sarabun, sans-serif';
  ctx.fillText('ฝ่ายวิชาการและนวัตกรรมการเรียนรู้ดิจิทัล', 330, 730);

  ctx.fillStyle = '#475569';
  ctx.font = '15px Sarabun, sans-serif';
  ctx.fillText('บริษัท สำนักพิมพ์ ไทยวัฒนาพานิช จำกัด', 330, 754);

  // 9. Official TWP Seal (Right)
  const sealX = 870, sealY = 708, sealR = 52;
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR - 6, 0, Math.PI * 2);
  ctx.fill();

  const drawSealLogo = (img) => {
    const ratio = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 3;
    const sW = 72;
    const sH = Math.round(sW / ratio);
    ctx.drawImage(img, sealX - sW / 2, sealY - sH / 2 - 12, sW, sH);
  };
  if (twpCertLogoImage.complete && twpCertLogoImage.naturalWidth > 0) drawSealLogo(twpCertLogoImage);

  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 10px Sarabun, sans-serif';
  ctx.fillText('TWP NEX OFFICIAL', sealX, sealY + 20);
  ctx.fillText(`VERIFIED ${thaiYear}`, sealX, sealY + 34);
}

function openCertificateModal(customCert = null) {
  const modal = document.getElementById('certificateModal');
  if (!modal) return;

  let certObj = customCert;
  if (!certObj) {
    const userEmail = (studentProfile.email || '').toLowerCase().trim();
    const existing = certificatesCache.find(c => userEmail && c.email && c.email.toLowerCase() === userEmail);
    if (existing) {
      certObj = existing;
    } else {
      const status = getStudentUnitStatus();
      const doneList = [status.unit5, status.unit6, status.unit7, status.unit8].filter(u => u.done);
      const avgScore = doneList.length > 0
        ? (doneList.reduce((acc, u) => acc + u.pct, 0) / doneList.length).toFixed(1) + '%'
        : '0.0%';
      const now = new Date();
      const thaiYear = now.getFullYear() + 543;
      const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      certObj = {
        certId: `CERT-TWP-M3-${thaiYear}-${Math.floor(1000 + Math.random() * 9000)}`,
        studentName: studentProfile.name || 'นักเรียน Get INVOLVED! ม.3',
        school: studentProfile.school || 'โรงเรียนในโครงการ',
        gradeClass: studentProfile.gradeClass || 'ม.3',
        email: studentProfile.email || '',
        averageScore: avgScore,
        issueDate: `${now.getDate()} ${months[now.getMonth()]} ${thaiYear}`
      };
    }
  }
  currentCertificate = certObj;

  const statusObj = getStudentUnitStatus();
  const completedUnits = [statusObj.unit5, statusObj.unit6, statusObj.unit7, statusObj.unit8].filter(u => u.done).length;
  const revealInfo = getProgressiveRevealedName(certObj.studentName, completedUnits, 4);

  const questPctBadge = document.getElementById('certQuestPctBadge');
  const questProgressBar = document.getElementById('certQuestProgressBar');
  if (questPctBadge) questPctBadge.innerText = `ปลดล็อกแล้ว ${revealInfo.pct}% (${completedUnits}/4 บท)`;
  if (questProgressBar) questProgressBar.style.width = `${revealInfo.pct}%`;

  [5, 6, 7, 8].forEach(num => {
    const chip = document.getElementById(`questChipUnit${num}`);
    if (!chip) return;
    const isDone = statusObj[`unit${num}`].done;
    chip.className = isDone
      ? 'p-2 rounded-xl border border-amber-300 bg-amber-50/80 text-amber-950 font-bold flex items-center justify-between shadow-2xs'
      : 'p-2 rounded-xl border border-slate-200 bg-white text-slate-500 flex items-center justify-between';
    chip.innerHTML = isDone
      ? `<span>Unit ${num}</span><span class="text-xs bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded-md">✓ 25%</span>`
      : `<span>Unit ${num}</span><span class="font-bold text-xs text-slate-400">🔒 รอทำ</span>`;
  });

  const serialEl = document.getElementById('certDisplaySerial');
  if (serialEl) serialEl.innerText = revealInfo.isComplete ? (certObj.certId || '-') : 'IN PROGRESS (รอครบ 4 บท)';

  const nameDisplayEl = document.getElementById('certDisplayName');
  if (nameDisplayEl) {
    nameDisplayEl.innerHTML = revealInfo.isComplete
      ? `<span class="text-slate-900 font-bold">${escapeHtml(revealInfo.full)}</span>`
      : `<span class="text-slate-900 font-bold">${escapeHtml(revealInfo.revealed)}</span><span class="text-amber-500 font-code ml-1">${escapeHtml(revealInfo.masked)}</span> <span class="text-xs text-amber-700 font-bold">(${revealInfo.pct}%)</span>`;
  }

  const avgEl = document.getElementById('certDisplayAvg');
  const dateEl = document.getElementById('certDisplayDate');
  if (avgEl) avgEl.innerText = certObj.averageScore || '-';
  if (dateEl) dateEl.innerText = certObj.issueDate || '-';

  const dlBtn = document.getElementById('btnDownloadCert');
  const actionNotice = document.getElementById('certDownloadLockNotice');
  if (dlBtn) {
    if (revealInfo.isComplete) {
      dlBtn.disabled = false;
      dlBtn.className = 'min-h-[44px] px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold tactile-btn shadow-md rounded-xl transition flex items-center gap-1.5 cursor-pointer';
      dlBtn.innerHTML = '<span>📥</span><span>ดาวน์โหลดภาพเกียรติบัตร (PNG)</span>';
      if (actionNotice) actionNotice.classList.add('hidden');
    } else {
      dlBtn.disabled = true;
      dlBtn.className = 'min-h-[44px] px-4 py-2.5 bg-slate-200 text-slate-500 font-bold rounded-xl transition flex items-center gap-1.5 cursor-not-allowed';
      dlBtn.innerHTML = `<span>🔒</span><span>ดาวน์โหลดเมื่อครบ 4 บท (เหลือ ${4 - completedUnits} บท)</span>`;
      if (actionNotice) {
        actionNotice.classList.remove('hidden');
        actionNotice.innerHTML = `💡 ทำแบบฝึกหัดอีก <strong>${4 - completedUnits} บท</strong> เพื่อปลดล็อกชื่อฉบับสมบูรณ์และดาวน์โหลดเกียรติบัตร`;
      }
    }
  }

  modal.classList.remove('hidden');
  setTimeout(() => { generateCertificateCanvas(certObj); }, 50);
}

function closeCertificateModal() {
  const modal = document.getElementById('certificateModal');
  if (modal) modal.classList.add('hidden');
}

function downloadCertificateImage() {
  const canvas = document.getElementById('certificateCanvas');
  if (!canvas) return;
  const certName = (currentCertificate && currentCertificate.studentName)
    ? currentCertificate.studentName.replace(/\s+/g, '_')
    : 'Student';
  const link = document.createElement('a');
  link.download = `TWP_GetInvolved_M3_Certificate_${certName}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('ดาวน์โหลดเกียรติบัตร ม.3 (PNG คมชัดสูง) เรียบร้อยแล้ว', 'success');
}

async function sendCertificateEmailViaGas() {
  const email = (currentCertificate && currentCertificate.email) ? currentCertificate.email : studentProfile.email;
  if (!email) {
    showToast('กรุณาเข้าสู่ระบบด้วยอีเมลก่อนส่งเกียรติบัตรทางอีเมล', 'warning');
    return;
  }

  const btn = document.getElementById('btnSendCertEmail');
  if (btn) { btn.disabled = true; btn.innerText = 'กำลังส่งอีเมล...'; }

  try {
    const data = await callGasPost('sendCertificateEmail', {
      email: email,
      studentToken: getStudentToken(),
      token: getTeacherToken()
    });
    if (data && (data.ok || data.status === 'success')) {
      showToast(`ส่งเกียรติบัตรไปยัง ${email} สำเร็จเรียบร้อย!`, 'success');
    } else {
      throw new Error((data && data.message) || 'ส่งอีเมลไม่สำเร็จ');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาดในการส่งอีเมล: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span>✉️ ส่งเข้าอีเมล</span>';
    }
  }
}
