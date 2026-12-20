/**
 * =========================================================================
 * config.js — SSOT Configuration, Shared State, Security & GAS API Client
 * Get INVOLVED! M.3 Online Exercise & E-Certificate (ENT-TWP)
 * =========================================================================
 */

const APP_VERSION = 'v2.1.2';
const APP_UPDATED = '2026-12-20';
const ENTITY_ID = 'ENT-TWP';

const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwm5K9PobQzfGFJsvggWntkd1gXC0ndm9_IDDixw7-9eYi4EH8SVj6riKuaFkxp3DZd_Q/exec';
const FETCH_TIMEOUT_MS = 30000;

// LocalStorage Keys (Non-secret client preferences & offline drafts only)
const LS_STUDENT_PROFILE = 'twp_m3_student_profile_v5';
const LS_GAS_URL = 'twp_m3_gas_url_v5';
const LS_SUBMISSIONS = 'twp_m3_submissions_v5';
const LS_CERTS = 'twp_m3_certs_v5';
const LS_SAVED_ANSWERS = 'twp_m3_current_answers_v5';
const LS_OFFLINE_QUEUE = 'twp_m3_offline_queue_v5';

// SessionStorage Keys (Ephemeral auth tokens cleared when tab closes)
const SS_TEACHER_TOKEN = 'twp_m3_teacher_token';
const SS_STUDENT_TOKEN = 'twp_m3_student_token';

// Global Shared App State
let currentUnitKey = 'unit5';
let studentProfile = {
  studentId: '',
  name: '',
  school: '',
  gradeClass: '',
  studentNo: '',
  email: '',
  isLoggedIn: false
};
let userAnswers = {};
let googleAppsScriptUrl = DEFAULT_GAS_URL;
let submissionsCache = [];
let studentsDbCache = [];
let loginLogsCache = [];
let certificatesCache = [];
let currentCertificate = null;
let stagedImportStudents = [];
let activeFeedbackSubmissionId = null;

// =========================================================================
// SECURITY HELPERS (XSS Sanitization & Numeric SemVer Compare)
// =========================================================================

function escapeHtml(val) {
  return String(val === null || val === undefined ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function compareSemver(remoteVer, localVer) {
  const parse = (v) => String(v || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const r = parse(remoteVer);
  const l = parse(localVer);
  for (let i = 0; i < 3; i++) {
    if ((r[i] || 0) > (l[i] || 0)) return 1;
    if ((r[i] || 0) < (l[i] || 0)) return -1;
  }
  return 0;
}

function getTeacherToken() {
  return sessionStorage.getItem(SS_TEACHER_TOKEN) || '';
}

function setTeacherToken(token) {
  if (token) sessionStorage.setItem(SS_TEACHER_TOKEN, token);
  else sessionStorage.removeItem(SS_TEACHER_TOKEN);
}

function getStudentToken() {
  return sessionStorage.getItem(SS_STUDENT_TOKEN) || '';
}

function setStudentToken(token) {
  if (token) sessionStorage.setItem(SS_STUDENT_TOKEN, token);
  else sessionStorage.removeItem(SS_STUDENT_TOKEN);
}

// =========================================================================
// GAS FETCH GATEWAY (CORS-Safe, 30s Timeout, HTML Redirect Guard)
// =========================================================================

async function callGasPost(action, bodyObj = {}) {
  if (!googleAppsScriptUrl) {
    throw Object.assign(new Error('ยังไม่ได้ตั้งค่า Google Apps Script URL'), { code: 'ERR_NO_GAS_URL' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const payload = Object.assign({ action: action, entityId: ENTITY_ID }, bodyObj);
    const res = await fetch(googleAppsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const text = await res.text();
    if (text.includes('accounts.google.com') || text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      throw Object.assign(
        new Error('ไม่สามารถเข้าถึง Google Apps Script ได้ (กรุณาตั้งค่า Deploy > Who has access: Anyone)'),
        { code: 'ERR_GAS_ACCESS_DENIED' }
      );
    }

    const data = JSON.parse(text);
    if (data && data.meta && data.meta.appVersion) {
      checkSoftVersionRefresh(data.meta.appVersion);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('หมดเวลาเชื่อมต่อเซิร์ฟเวอร์ (ERR_TIMEOUT) กรุณาลองใหม่อีกครั้ง'), { code: 'ERR_TIMEOUT' });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function callGasGet(action) {
  if (!googleAppsScriptUrl) {
    throw Object.assign(new Error('ยังไม่ได้ตั้งค่า Google Apps Script URL'), { code: 'ERR_NO_GAS_URL' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const sep = googleAppsScriptUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${googleAppsScriptUrl}${sep}action=${encodeURIComponent(action)}`, {
      method: 'GET',
      signal: controller.signal
    });
    const text = await res.text();
    if (text.includes('accounts.google.com') || text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      throw Object.assign(
        new Error('สิทธิ์เข้าถึง GAS ถูกจำกัด (ERR_GAS_ACCESS_DENIED)'),
        { code: 'ERR_GAS_ACCESS_DENIED' }
      );
    }
    const data = JSON.parse(text);
    if (data && data.meta && data.meta.appVersion) {
      checkSoftVersionRefresh(data.meta.appVersion);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('หมดเวลาเชื่อมต่อ (ERR_TIMEOUT)'), { code: 'ERR_TIMEOUT' });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function checkSoftVersionRefresh(remoteVersion) {
  if (compareSemver(remoteVersion, APP_VERSION) > 0) {
    const banner = document.getElementById('versionRefreshBanner');
    const label = document.getElementById('versionRefreshLabel');
    if (label) label.innerText = `มีอัปเดตเวอร์ชันใหม่ (${remoteVersion})`;
    if (banner) banner.classList.remove('hidden');
  }
}

// =========================================================================
// UI FEEDBACK HELPERS (Toast & Inline Form Errors)
// =========================================================================

let toastTimeout = null;
const formErrorTimers = {};

function showToast(message, type = 'info', duration = 4500) {
  const toast = document.getElementById('toastContainer');
  const iconEl = document.getElementById('toastIcon');
  const msgEl = document.getElementById('toastMessage');
  if (!toast || !msgEl) return;

  if (toastTimeout) clearTimeout(toastTimeout);
  msgEl.innerText = message;

  const palette = {
    success: { bg: 'bg-emerald-700 text-white border-emerald-500', icon: '✅' },
    error: { bg: 'bg-rose-700 text-white border-rose-500', icon: '⚠️' },
    warning: { bg: 'bg-amber-600 text-white border-amber-400', icon: '💡' },
    info: { bg: 'bg-slate-900 text-white border-slate-700', icon: '🔔' }
  };
  const cfg = palette[type] || palette.info;
  if (iconEl) iconEl.innerText = cfg.icon;
  toast.className = `fixed bottom-5 right-5 z-[100] max-w-sm px-4 py-3 rounded-2xl border shadow-xl flex items-center gap-2.5 text-sm font-semibold transition-all ${cfg.bg}`;
  toast.classList.remove('hidden');

  toastTimeout = setTimeout(hideToast, duration);
}

function hideToast() {
  const toast = document.getElementById('toastContainer');
  if (toast) toast.classList.add('hidden');
}

function showFormError(elementId, message, duration = 5000) {
  const box = document.getElementById(elementId);
  if (!box) {
    showToast(message, 'error');
    return;
  }
  box.innerHTML = `<span class="text-base leading-none mt-0.5 flex-shrink-0">⚠️</span><span class="leading-snug">${escapeHtml(message)}</span>`;
  box.classList.remove('hidden');
  if (formErrorTimers[elementId]) clearTimeout(formErrorTimers[elementId]);
  if (duration > 0) {
    formErrorTimers[elementId] = setTimeout(() => box.classList.add('hidden'), duration);
  }
}

function hideFormError(elementId) {
  const box = document.getElementById(elementId);
  if (box) box.classList.add('hidden');
  if (formErrorTimers[elementId]) clearTimeout(formErrorTimers[elementId]);
}

function showPinError(msg = 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง', duration = 5000) {
  showFormError('pinErrorMessage', msg, duration);
}

function hidePinError() {
  hideFormError('pinErrorMessage');
}

function openPdpaModal() {
  document.getElementById('pdpaModal')?.classList.remove('hidden');
}

function closePdpaModal() {
  document.getElementById('pdpaModal')?.classList.add('hidden');
}
