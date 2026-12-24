'use strict';
/* Smart-Logi demo: language, sample data and the business rules of the customer portal.
   The rules are rebuilt from the Smart-Logi source: portal roles (packages/shared-types/portal-roles.ts), the shipment
   state machine (modules/shipments/domain/shipment-status.ts), the document cross-check rule set 1.8.0
   (apps/api cross-check/domain/rules.ts), document review states (web-core/document-review.ts), and the customs
   declaration lifecycle (customs-declaration.service.ts, required-fields.ts, auto-populate.util.ts).
   Portal labels come from the portal's own dictionaries (i18n.js, generated from packages/i18n + apps/portal/lib/i18n).
   Every company, person, tax code, document and amount here is synthetic. State lives in localStorage only. */

/* ---------- language (vi | en) ----------
   ?lang= wins (the portfolio passes its locale), then the visitor's last choice. Switching reloads the page,
   because the sample data is built in the active language when the page starts. */
const LANG_KEY = 'smart-logi-demo-lang';
const LANG = (() => {
  let l = new URLSearchParams(location.search).get('lang');
  try { l = l || localStorage.getItem(LANG_KEY); if (l) localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked: default language */ }
  return l === 'en' ? 'en' : 'vi';
})();
document.documentElement.lang = LANG;
const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, x) => (x in vars ? vars[x] : m)) : s);
/* k(): a label from the real portal dictionaries (i18n.js). */
function k(key, vars) {
  const e = DICT[key];
  if (!e) { console.warn('Smart-Logi demo: unknown key', key); return key; }
  return fill(e[LANG === 'en' ? 1 : 0], vars);
}
/* t(): demo-only text (guide panel, sample content). Vietnamese is the source; EN holds the English. */
const EN = {};
const MISSING = new Set();
function t(s, vars) {
  let out = s;
  if (LANG === 'en') {
    if (Object.hasOwn(EN, s)) out = EN[s];
    else if (/[À-ỹđĐ]/.test(s) && !MISSING.has(s)) { MISSING.add(s); console.warn('Smart-Logi demo: missing English for', s); }
  }
  return fill(out, vars);
}
const L = (vi, en) => (LANG === 'en' ? en : vi);
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* the URL still carries it */ }
  // Same message type as the other portfolio demos, so DemoEmbed keeps the picked language.
  if (window.parent !== window) window.parent.postMessage({ type: 'icare-lang', lang: l }, location.origin);
  const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u.href);
}
const langSwitch = (cls = '') => `<div class="lang-switch ${cls}" role="group" aria-label="${k('header.language')}">${['vi', 'en'].map(l => `<button type="button" data-lang="${l}" aria-pressed="${LANG === l}" lang="${l}" title="${l === 'en' ? 'English' : 'Tiếng Việt'}">${l.toUpperCase()}</button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang); });
function tStatic(root = document) {
  root.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.textContent.trim()); });
  root.querySelectorAll('[data-t-aria]').forEach(el => el.setAttribute('aria-label', t(el.getAttribute('aria-label'))));
  if (root === document) document.title = t(document.title);
}
addEventListener('storage', e => { if (e.key === LANG_KEY && e.newValue && e.newValue !== LANG) setLang(e.newValue); });

Object.assign(EN, {
  'Công ty TNHH Giao nhận Sao Biển': 'Sao Bien Forwarding Co., Ltd.',
  'Nhân viên': 'Operator', 'Người duyệt': 'Approver', 'Quản trị công ty': 'Company admin', 'Chỉ xem': 'Viewer',
  'Mã lô dài 3–40 ký tự, chỉ gồm chữ, số và - _ / .': 'Use 3–40 letters, digits or - _ / . for the shipment code.',
  'Nhập tên lô hàng.': 'Enter a shipment name.', 'Tên lô hàng tối đa 120 ký tự.': 'The name can be at most 120 characters.',
  'Chọn hoặc tạo khách hàng.': 'Choose or create a client.', 'Khách hàng mới cần mã số thuế 3–20 ký tự.': 'A new client needs a tax code of 3–20 characters.',
  'Chọn nước xuất khẩu.': 'Choose the country of export.', 'Chọn nước nhập khẩu.': 'Choose the country of import.',
  'Việt Nam phải là nước xuất hoặc nước nhập, đúng một phía.': 'Vietnam must be the country of export or of import, on exactly one side.',
  'ETA không được trước ETD.': 'ETA cannot be before ETD.',
});

/* ---------- small utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (n, base = new Date()) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
const fromKey = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => dkey(new Date());
const dayDiff = s => Math.round((fromKey(s) - fromKey(today())) / 864e5);
const fmtDate = s => { if (!s) return ''; const d = fromKey(s); return LANG === 'en' ? `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const fmtTime = ts => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDateTime = ts => `${fmtDate(dkey(new Date(ts)))} ${fmtTime(ts)}`;
const LOCALE = LANG === 'en' ? 'en-US' : 'vi-VN';
const nf = (n, dec = 0) => (n == null || n === '' || Number.isNaN(Number(n)) ? '' : Number(n).toLocaleString(LOCALE, { minimumFractionDigits: dec, maximumFractionDigits: dec }));
// Printed documents keep their own number style, whatever the UI language.
const printedNum = (n, dec = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fold = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const uid = p => p + Math.random().toString(36).slice(2, 8);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
const decimalsOf = n => { const s = String(n); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };
const round = (n, d = 0) => { const f = 10 ** d; return Math.round((n + Number.EPSILON) * f) / f; };
const initials = name => String(name).trim().split(/\s+/).slice(-2).map(w => w[0]).join('').toUpperCase();
/* Reads a number the way the cross-check does: with both separators the last one is the decimal point; a single
   dot or comma followed by exactly three digits (18.500) separates thousands. */
function parseNum(v) {
  if (typeof v === 'number') return v;
  let s = String(v ?? '').trim().replace(/\s|[A-Za-z]/g, '');
  if (!s) return null;
  const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
  if (lc >= 0 && ld >= 0) { const dec = lc > ld ? ',' : '.', th = dec === ',' ? '.' : ','; s = s.split(th).join('').replace(dec, '.'); }
  else if (lc >= 0 || ld >= 0) {
    const sep = lc >= 0 ? ',' : '.', parts = s.split(sep);
    s = parts.length > 2 || parts[parts.length - 1].length === 3 ? parts.join('') : parts.join('.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/* ---------- icons: lucide paths, the icon set the portal uses ---------- */
const I = (() => {
  const s = b => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
  return {
    package: s('<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12M3.3 7 12 12l8.7-5M7.5 4.27l9 5.15"/>'),
    book: s('<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
    search: s('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    sparkles: s('<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4M22 5h-4M4 17v2M5 18H3"/>'),
    messages: s('<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>'),
    chart: s('<path d="M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3"/>'),
    settings: s('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
    menu: s('<path d="M4 12h16M4 6h16M4 18h16"/>'),
    bell: s('<path d="M10.27 21a2 2 0 0 0 3.46 0M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>'),
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    moon: s('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
    monitor: s('<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    languages: s('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10m2-4h6"/>'),
    user: s('<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>'),
    logout: s('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    plus: s('<path d="M5 12h14M12 5v14"/>'),
    filter: s('<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>'),
    listFilter: s('<path d="M3 6h18M7 12h10M10 18h4"/>'),
    download: s('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
    upload: s('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
    chevD: s('<path d="m6 9 6 6 6-6"/>'),
    chevR: s('<path d="m9 18 6-6-6-6"/>'),
    chevL: s('<path d="m15 18-6-6 6-6"/>'),
    more: s('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'),
    arrowL: s('<path d="m12 19-7-7 7-7M19 12H5"/>'),
    arrowR: s('<path d="M5 12h14m-7-7 7 7-7 7"/>'),
    arrowUp: s('<path d="m5 12 7-7 7 7M12 19V5"/>'),
    arrowDown: s('<path d="M12 5v14m7-7-7 7-7-7"/>'),
    check: s('<path d="M20 6 9 17l-5-5"/>'),
    checkCheck: s('<path d="M18 6 7 17l-5-5m20-2-7.5 7.5L13 16"/>'),
    checkCircle: s('<path d="M21.8 10A10 10 0 1 1 17 3.34"/><path d="m9 11 3 3L22 4"/>'),
    circleDashed: s('<path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0m3.6 1.48a10 10 0 0 1 2.7 2.7m1.48 3.6a9.93 9.93 0 0 1 0 3.8m-1.48 3.6a10 10 0 0 1-2.7 2.7m-3.6 1.48a9.93 9.93 0 0 1-3.8 0m-3.6-1.48a10 10 0 0 1-2.7-2.7m-1.48-3.6a9.93 9.93 0 0 1 0-3.8m1.48-3.6a10 10 0 0 1 2.7-2.7"/>'),
    xCircle: s('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6m0-6 6 6"/>'),
    alert: s('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4m0 4h.01"/>'),
    info: s('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/>'),
    x: s('<path d="M18 6 6 18M6 6l12 12"/>'),
    eye: s('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: s('<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20M14.12 14.12a3 3 0 1 1-4.24-4.24"/>'),
    trash: s('<path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6m4-6v6"/>'),
    filePlus: s('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M9 15h6m-3-3v6"/>'),
    fileCheck: s('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4m-11 7 2 2 4-4"/>'),
    fileText: s('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8m8 4H8m8 4H8"/>'),
    landmark: s('<path d="M10 18v-7m4.6-8.8a1 1 0 0 0-1.2 0L2.5 7.2A1 1 0 0 0 3.1 9h17.8a1 1 0 0 0 .6-1.8zM14 18v-7m4 7v-7M3 22h18M6 18v-7"/>'),
    history: s('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5m4-1v5l4 2"/>'),
    shieldCheck: s('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'),
    shieldAlert: s('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM12 8v4m0 4h.01"/>'),
    folderOpen: s('<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>'),
    pencil: s('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4"/>'),
    undo: s('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    rotate: s('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    refresh: s('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5m5 4a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'),
    clock: s('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    send: s('<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11zm7.31-19.55L10.94 13.06"/>'),
    bot: s('<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2m16 0h2m-7-1v2m-6-2v2"/>'),
    lightbulb: s('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6m-5 4h4"/>'),
    layoutList: s('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><path d="M14 4h7m-7 5h7m-7 6h7m-7 5h7"/>'),
    folderTree: s('<path d="M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Zm0 11a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1ZM3 5a2 2 0 0 0 2 2h3m-5-4v13a2 2 0 0 0 2 2h3"/>'),
    copy: s('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
    scanSearch: s('<path d="M3 7V5a2 2 0 0 1 2-2h2m10 0h2a2 2 0 0 1 2 2v2m0 10v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>'),
    messageCircle: s('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
    layers: s('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>'),
    minus: s('<path d="M5 12h14"/>'),
    arrowLR: s('<path d="m16 3 4 4-4 4m4-4H4m4 14-4-4 4-4m-4 4h16"/>'),
    userCheck: s('<path d="m16 11 2 2 4-4M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'),
    shieldOff: s('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
    ban: s('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'),
    fileUp: s('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4m-8 4v6m-3-3 3-3 3 3"/>'),
    packageSearch: s('<path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14M7.5 4.27l9 5.15M3.29 7 12 12l8.71-5M12 22V12"/><circle cx="18.5" cy="15.5" r="2.5"/><path d="M20.27 17.27 22 19"/>'),
    help: s('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3m.08 4h.01"/>'),
    lock: s('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
  };
})();

/* ---------- reference data ---------- */
const COUNTRIES = {
  VN: L('Việt Nam', 'Vietnam'), CN: L('Trung Quốc', 'China'), KR: L('Hàn Quốc', 'South Korea'), JP: L('Nhật Bản', 'Japan'),
  DE: L('Đức', 'Germany'), NL: L('Hà Lan', 'Netherlands'), US: L('Hoa Kỳ', 'United States'), SG: 'Singapore',
};
// i18n-prefix: shipmentStatus. documentType. declarationStatus. transportMode. taxPaymentStatus. declarationType. shipmentDirection.
const STATUS_TONE = { DRAFT: 'neutral', IN_PROGRESS: 'info', SUBMITTED: 'warning', COMPLETED: 'success', CANCELLED: 'danger' };
const statusLabel = s => k('shipmentStatus.' + s);
const NEXT_STATUS = { DRAFT: ['IN_PROGRESS', 'CANCELLED'], IN_PROGRESS: ['SUBMITTED', 'CANCELLED'], SUBMITTED: ['COMPLETED'], COMPLETED: [], CANCELLED: [] };
const REQUIRED_TYPES = ['INVOICE', 'PACKING_LIST', 'BILL_OF_LADING'];
const docTypeLabel = tp => k('documentType.' + tp);

/* Header fields the AI reads per document type (apps/api documents/ai/document-schemas.ts). Labels: documentField.* */
const DOC_FIELDS = {
  INVOICE: [['invoiceNumber'], ['invoiceDate'], ['seller'], ['sellerCountry'], ['buyer'], ['buyerCountry'], ['totalAmount', 'num'], ['currency'], ['incoterm']],
  PACKING_LIST: [['packingListNumber'], ['totalPackages', 'num'], ['totalGrossWeightKg', 'num'], ['totalNetWeightKg', 'num'], ['totalVolumeCbm', 'num']],
  BILL_OF_LADING: [['blNumber'], ['vessel'], ['voyageNumber'], ['portOfLoading'], ['portOfDischarge'], ['shipper'], ['consignee'], ['containerDescription'], ['totalPackages', 'num'], ['totalGrossWeightKg', 'num'], ['totalVolumeCbm', 'num']],
};
// i18n-prefix: documentField.
const fieldLabel = f => k('documentField.' + f);
const isNumField = (type, f) => (DOC_FIELDS[type].find(x => x[0] === f) || [])[1] === 'num';

/* ---------- roles and permissions (packages/shared-types portal-roles.ts) ---------- */
const PERMS = ['shipment.read', 'shipment.create', 'shipment.manage', 'document.upload', 'document.verify', 'customs.manage', 'customs.approve', 'goods_catalog.read', 'goods_catalog.manage', 'members.manage'];
const ROLE_PERMS = {
  COMPANY_ADMIN: PERMS,
  OPERATOR: ['shipment.read', 'shipment.create', 'shipment.manage', 'document.upload', 'customs.manage', 'goods_catalog.read', 'goods_catalog.manage'],
  APPROVER: ['shipment.read', 'document.verify', 'customs.manage', 'customs.approve', 'goods_catalog.read'],
  VIEWER: ['shipment.read', 'goods_catalog.read'],
};
const ROLE_NAMES = { OPERATOR: t('Nhân viên'), APPROVER: t('Người duyệt'), COMPANY_ADMIN: t('Quản trị công ty'), VIEWER: t('Chỉ xem') };
// The portfolio owner signs in as the operator; everyone else is invented.
const USERS = {
  OPERATOR: { name: 'Nguyễn Thị Yến Nhi', role: 'OPERATOR' },
  APPROVER: { name: 'Trần Quốc Bảo', role: 'APPROVER' },
  COMPANY_ADMIN: { name: 'Phạm Minh Châu', role: 'COMPANY_ADMIN' },
  OP2: { name: 'Ngô Thanh Tâm', role: 'OPERATOR' },
  VIEWER: { name: 'Đỗ Gia Huy', role: 'VIEWER' },
};
const TENANT = t('Công ty TNHH Giao nhận Sao Biển');
const userName = u => (USERS[u] ? USERS[u].name : '');
function can(perm, role = S.role) { return ROLE_PERMS[USERS[role]?.role || role].includes(perm); }

/* ---------- synthetic shipment documents ---------- */
// A profile prints three consistent documents; `plant` lists what the AI misreads on the main sample.
function buildDocs(p) {
  const items = p.items.map((it, i) => ({ lineNo: i + 1, itemCode: it.code, description: it.desc, quantity: it.qty, unit: it.unit, unitPrice: it.price, amount: round(it.qty * it.price, 2) }));
  const plItems = p.items.map((it, i) => ({ lineNo: i + 1, itemCode: it.code, description: it.plDesc || it.desc, packages: it.pkgs, quantity: it.qty, unit: it.unit, netWeightKg: it.nw, grossWeightKg: it.gw }));
  const sum = (arr, f) => round(arr.reduce((a, x) => a + x[f], 0), 2);
  const gross = sum(plItems, 'grossWeightKg'), pkgs = sum(plItems, 'packages');
  return {
    INVOICE: { file: `${p.invNo}.pdf`, fields: { invoiceNumber: p.invNo, invoiceDate: p.invDate, seller: p.seller, sellerCountry: p.sellerCountry, buyer: p.buyer, buyerCountry: p.buyerCountry, totalAmount: sum(items, 'amount'), currency: 'USD', incoterm: p.incoterm }, items, addr: p.addr },
    PACKING_LIST: { file: `${p.plNo}.pdf`, fields: { packingListNumber: p.plNo, totalPackages: pkgs, totalGrossWeightKg: gross, totalNetWeightKg: sum(plItems, 'netWeightKg'), totalVolumeCbm: p.cbm }, items: plItems, seller: p.seller, buyer: p.buyer },
    BILL_OF_LADING: { file: `${p.blNo}.pdf`, fields: { blNumber: p.blNo, vessel: p.vessel, voyageNumber: p.voy, portOfLoading: p.pol, portOfDischarge: p.pod, shipper: p.shipper || p.seller, consignee: p.consignee || p.buyer, containerDescription: p.cont, totalPackages: p.blPkgs ?? pkgs, totalGrossWeightKg: p.blGross ?? gross, totalVolumeCbm: p.cbm }, containers: p.containers || [] },
  };
}
function aiReading(type, printedDoc, plant = {}) {
  const out = {};
  for (const [f] of DOC_FIELDS[type]) out[f] = { v: plant[f] ? plant[f].v : printedDoc.fields[f] };
  return out;
}
function newDoc(shipId, type, prof, status = 'EXTRACTED', extra = {}) {
  const pd = prof.docs[type];
  return {
    id: uid('d'), shipmentId: shipId, type, file: pd.file, uploadedAt: Date.now() - 864e5 * 2, status, model: 'Claude Haiku 4.5',
    printed: pd, ai: status === 'EXTRACTED' ? aiReading(type, pd, prof.plant?.[type]) : null,
    items: status === 'EXTRACTED' ? pd.items || null : null, corr: {}, verified: null, ...extra,
  };
}
/* A manual correction wins over the AI reading. */
const val = (doc, f) => (doc.corr[f] ? doc.corr[f].v : doc.ai?.[f]?.v);
const fingerprint = doc => hash(JSON.stringify(DOC_FIELDS[doc.type].map(([f]) => val(doc, f))) + JSON.stringify(doc.items || []));
// The checked mark holds only for the content it was given on.
const verifyState = doc => (!doc.verified ? 'none' : doc.verified.fp === fingerprint(doc) ? 'ok' : 'stale');

/* ---------- shipment form validation ---------- */
const CODE_RE = /^[A-Za-z0-9](?:[A-Za-z0-9\-_/.]{1,38}[A-Za-z0-9])$/;
const TAX_RE = /^[A-Za-z0-9\-.]{3,20}$/;
function validateShipment(f, shipments) {
  const e = {};
  const code = (f.code || '').trim();
  if (code && !CODE_RE.test(code)) e.code = k('shipmentsWork.create.codeInvalid');
  else if (code && shipments.some(s => s.code.toLowerCase() === code.toLowerCase())) e.code = k('shipmentsWork.create.codeTaken');
  if (!(f.name || '').trim()) e.name = t('Nhập tên lô hàng.');
  else if (f.name.trim().length > 120) e.name = t('Tên lô hàng tối đa 120 ký tự.');
  if (!f.clientId && !(f.clientName || '').trim()) e.client = t('Chọn hoặc tạo khách hàng.');
  if (!f.clientId && (f.clientName || '').trim() && !TAX_RE.test((f.clientTax || '').trim())) e.clientTax = t('Khách hàng mới cần mã số thuế 3–20 ký tự.');
  if (!f.origin) e.origin = t('Chọn nước xuất khẩu.');
  if (!f.dest) e.dest = t('Chọn nước nhập khẩu.');
  if (f.origin && f.dest && (f.origin === 'VN') === (f.dest === 'VN')) e.dest = t('Việt Nam phải là nước xuất hoặc nước nhập, đúng một phía.');
  if (f.etd && f.eta && f.eta < f.etd) e.eta = t('ETA không được trước ETD.');
  return e;
}
function genCode(shipments, year = new Date().getFullYear()) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const c = `SL-${year}-` + Array.from({ length: 6 }, () => A[Math.floor(Math.random() * A.length)]).join('');
    if (!shipments.some(s => s.code === c)) return c;
  }
}

/* ---------- cross-check: rule set 1.8.0 (apps/api cross-check/domain/rules.ts) ---------- */
const RULE_SET_VERSION = '1.8.0';
const LEGAL_WORDS = new Set(['CO', 'LTD', 'LIMITED', 'COMPANY', 'CORP', 'CORPORATION', 'INC', 'JSC', 'PTE', 'GMBH', 'BV', 'KK', 'LLC', 'PLC', 'CONG', 'TY', 'TNHH', 'CP', 'CTY']);
const partyWords = s => fold(s).toUpperCase().replace(/\./g, '').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').filter(w => w && !LEGAL_WORDS.has(w));
/* Same party when the names agree once case, accents, punctuation and the legal form are set aside, or when one name
   opens the other (party-name.ts). Abbreviations are not expanded: write names in full. */
function sameParty(a, b) {
  const x = partyWords(a), y = partyWords(b);
  if (!x.length || !y.length) return true;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.every((w, i) => l[i] === w);
}
const KG_UNITS = new Set(['KG', 'KGS', 'KGM', 'KILOGRAM', 'KILOGRAMS']);
// Goods names: case, accents, spacing, punctuation and OCR's I/L/1 and O/0 confusions do not matter (goods.ts).
const foldGoods = s => fold(s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
function namesAgree(a, b) {
  if (foldGoods(a) && foldGoods(a) === foldGoods(b)) return true;
  const words = s => fold(s).toUpperCase().split(/[^A-Z0-9]+/).filter(w => w && !/\d/.test(w));
  const [x, y] = [words(a), words(b)];
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.length >= 2 && s.every(w => l.includes(w));
}

function crossCheck(docs) {
  const out = [];
  const read = type => docs.filter(d => d.type === type && d.status === 'EXTRACTED');
  const ev = (doc, field, value) => ({ docId: doc.id, type: doc.type, field, value: String(value) });
  const add = (code, severity, params, evidence, extraKey = '') => {
    const docIds = [...new Set(evidence.map(x => x.docId))];
    out.push({ code, severity, params, docIds, evidence, key: code + '|' + hash(JSON.stringify(evidence) + extraKey) });
  };
  const invs = read('INVOICE'), pls = read('PACKING_LIST'), bls = read('BILL_OF_LADING');
  // Parties: every reading is compared with the first one; one finding lists every distinct name.
  const parties = (code, readings) => {
    const named = readings.filter(r => String(r.value || '').trim());
    if (named.length < 2 || named.every(r => sameParty(named[0].value, r.value))) return;
    add(code, 'ERROR', { values: [...new Set(named.map(r => r.value))].join(' · ') }, named);
  };
  parties('SELLER_PARTY_MISMATCH', [...invs.map(d => ev(d, 'seller', val(d, 'seller'))), ...bls.map(d => ev(d, 'shipper', val(d, 'shipper')))]);
  parties('BUYER_PARTY_MISMATCH', [...invs.map(d => ev(d, 'buyer', val(d, 'buyer'))), ...bls.map(d => ev(d, 'consignee', val(d, 'consignee')))]);
  for (const pl of pls) {
    const net = parseNum(val(pl, 'totalNetWeightKg')), gross = parseNum(val(pl, 'totalGrossWeightKg'));
    if (net != null && gross != null && net > gross) add('NET_WEIGHT_EXCEEDS_GROSS', 'ERROR', { net: nf(net, 2), gross: nf(gross, 2) }, [ev(pl, 'totalNetWeightKg', net), ev(pl, 'totalGrossWeightKg', gross)]);
    // Only when every goods line counts in a weight unit (5%).
    const src = [...invs, pl].find(d => d.items?.length && d.items.every(i => KG_UNITS.has(String(i.unit).toUpperCase())));
    if (net != null && src) {
      const qty = src.items.reduce((a, i) => a + i.quantity, 0);
      if (qty > 0 && Math.abs(net - qty) * 100 > qty * 5) add('NET_WEIGHT_DIFFERS_FROM_QUANTITY', 'WARNING', { net: nf(net, 2), quantity: nf(qty, 2), tolerance: '5%' }, [ev(pl, 'totalNetWeightKg', net), ev(src, 'quantity', qty)]);
    }
  }
  // Packing list totals against the bill of lading's, when every document of both types is read and prints the figure.
  const totals = (field, code, agree, params = {}) => {
    const all = type => docs.filter(d => d.type === type);
    if (!all('PACKING_LIST').length || !all('BILL_OF_LADING').length) return;
    if ([...all('PACKING_LIST'), ...all('BILL_OF_LADING')].some(d => d.status !== 'EXTRACTED' || parseNum(val(d, field)) == null || parseNum(val(d, field)) <= 0)) return;
    const sum = list => list.reduce((a, d) => a + parseNum(val(d, field)), 0);
    const p = sum(pls), b = sum(bls);
    if (agree(p, b)) return;
    add(code, 'WARNING', { packing: nf(p, decimalsOf(p) ? 2 : 0), bill: nf(b, decimalsOf(b) ? 2 : 0), ...params }, [...pls, ...bls].map(d => ev(d, field, val(d, field))));
  };
  const within = pct => (p, b) => Math.abs(p - b) * 100 <= b * pct;
  totals('totalGrossWeightKg', 'GROSS_WEIGHT_MISMATCH', within(2), { tolerance: '2%' });
  totals('totalPackages', 'PACKAGE_COUNT_MISMATCH', (p, b) => p === b);
  totals('totalVolumeCbm', 'VOLUME_MISMATCH', within(5), { tolerance: '5%' });
  // Goods named on the packing list must match some invoice line.
  for (const pl of pls) for (const inv of invs) {
    const names = (pl.items || []).map(i => i.description).filter(n => n && !(inv.items || []).some(x => namesAgree(n, x.description)));
    if (names.length) add('GOODS_NAME_MISMATCH', 'WARNING', { documentType: docTypeLabel('PACKING_LIST'), otherType: docTypeLabel('INVOICE'), names: names.join('; ') }, [ev(pl, 'description', names.join('; ')), ev(inv, 'description', (inv.items || []).map(i => i.description).join('; '))]);
  }
  // The printed total against quantity × unit price, rounded to the decimals the total prints.
  for (const inv of invs) {
    const printedTotal = parseNum(val(inv, 'totalAmount'));
    if (printedTotal == null || !inv.items?.length) continue;
    const unpriced = inv.items.filter(i => i.unitPrice == null).map(i => i.lineNo);
    if (unpriced.length) { add('INFORMATION_MISSING', 'WARNING', { documentType: docTypeLabel('INVOICE'), field: fieldLabel('unitPrice'), lines: unpriced.join(', ') }, [ev(inv, 'unitPrice', unpriced.join(', '))]); continue; }
    const dec = decimalsOf(printedTotal);
    const computed = round(inv.items.reduce((a, i) => a + i.quantity * i.unitPrice, 0), dec);
    const amounts = round(inv.items.reduce((a, i) => a + (i.amount ?? 0), 0), dec);
    if (computed !== printedTotal && amounts !== printedTotal) add('TOTAL_AMOUNT_MISMATCH', 'WARNING', { computed: nf(computed, 2), printed: nf(printedTotal, 2) }, [ev(inv, 'totalAmount', printedTotal)]);
  }
  for (const tp of REQUIRED_TYPES) if (!docs.some(d => d.type === tp)) out.push({ code: 'REQUIRED_DOCUMENT_MISSING', severity: 'WARNING', params: { documentType: docTypeLabel(tp) }, docIds: [], evidence: [], key: 'REQUIRED_DOCUMENT_MISSING|' + tp });
  for (const d of docs.filter(x => x.status === 'FAILED')) add('DOCUMENT_NOT_EXTRACTED', 'INFO', { documentType: docTypeLabel(d.type), status: k('review.state.error') }, [ev(d, 'status', d.status)]);
  const order = { ERROR: 0, WARNING: 1, INFO: 2 };
  return out.sort((a, b) => order[a.severity] - order[b.severity]);
}
/* crossCheckReadiness (web-core): a document still being read blocks it; it needs two read documents. */
function checkBlocker(ship) {
  const docs = docsOf(ship);
  if (docs.some(d => d.status === 'PROCESSING')) return k('review.crossCheckWaitsForReading');
  if (docs.filter(d => d.status === 'EXTRACTED').length < 2) return k('review.crossCheckNeedsTwo');
  return '';
}
const findingsOf = ship => (ship.check ? ship.check.findings : []);
const resolutionOf = (ship, f) => ship.resolutions[f.key] || null;
const isOpenFinding = (ship, f) => f.severity !== 'INFO' && !resolutionOf(ship, f);
/* Review state of one document (document-review.ts). */
function docState(ship, doc) {
  if (doc.status === 'PROCESSING') return 'reading';
  if (doc.status === 'FAILED') return 'error';
  return findingsOf(ship).some(f => f.docIds.includes(doc.id) && isOpenFinding(ship, f)) ? 'attention' : 'valid';
}
function resolveFinding(ship, key, state, note, role = S.role) {
  if (!can('shipment.manage', role)) return { err: 'forbidden' };
  if (state === 'DISMISSED' && !String(note || '').trim()) return { err: 'note' };
  if (state === 'OPEN') delete ship.resolutions[key];
  else ship.resolutions[key] = { state, note: String(note || '').trim(), by: role, at: Date.now() };
  return { ok: true };
}

/* ---------- customs declaration: 7 sections + goods ---------- */
const SECTIONS = ['declarationInfo', 'importer', 'exporter', 'logistics', 'invoice', 'valuation', 'tax'];
// Field definitions: [key, kind]. Labels come from customsWork.form.*; LABEL_KEY maps the stored name to its label.
const DECL_FIELDS = {
  declarationInfo: [['declarationType', 'select:declarationType.:IMPORT,EXPORT'], ['declarationNumber'], ['declarationDate', 'date'], ['customsOffice'], ['customsProcedureCode'], ['transportMode', 'select:transportMode.:SEA,AIR,ROAD,RAIL'], ['currency'], ['exchangeRate', 'num'], ['notes', 'wide']],
  importer: [['companyName', 'wide'], ['taxCode'], ['country'], ['address', 'wide'], ['contactPerson'], ['contactPhone']],
  exporter: [['companyName', 'wide'], ['taxCode'], ['country'], ['address', 'wide'], ['contactPerson'], ['contactPhone']],
  logistics: [['vesselOrFlightName'], ['billOfLadingNumber'], ['containerNumbers', 'wide'], ['containerCount', 'num'], ['portOfLoading'], ['portOfDischarge'], ['estimatedArrivalDate', 'date'], ['warehouseCode'], ['packageCount', 'num'], ['packageType'], ['grossWeightKg', 'num'], ['netWeightKg', 'num'], ['volumeCbm', 'num']],
  invoice: [['invoiceNumber'], ['invoiceDate'], ['invoiceValue', 'num'], ['currency'], ['incoterm', 'select::EXW,FCA,FOB,CFR,CIF,CPT,CIP,DAP,DDP'], ['sellerName', 'wide'], ['buyerName', 'wide']],
  valuation: [['valuationMethod'], ['customsValue', 'num'], ['freightFee', 'num'], ['insuranceFee', 'num'], ['otherFees', 'num'], ['totalTaxableValue', 'num']],
  tax: [['totalImportDuty', 'num'], ['totalVat', 'num'], ['totalSpecialConsumptionTax', 'num'], ['totalEnvironmentalTax', 'num'], ['totalTaxAmount', 'num'], ['taxPaymentStatus', 'select:taxPaymentStatus.:UNPAID,PAID,EXEMPTED']],
};
const BONDED_FIELDS = [['deliveryPlaceCode'], ['bondedDepartureDate', 'date'], ['bondedDestination'], ['bondedArrivalDate', 'date']];
const fieldsOf = (sec, isExport) => (sec === 'logistics' && isExport ? [...DECL_FIELDS.logistics, ...BONDED_FIELDS] : DECL_FIELDS[sec]);
const LABEL_KEY = {
  customsProcedureCode: 'procedureCode', vesselOrFlightName: 'vesselName', containerNumbers: 'containerNumber', estimatedArrivalDate: 'estimatedArrival',
  sellerName: 'seller', buyerName: 'buyer', freightFee: 'freightCost', insuranceFee: 'insuranceCost', otherFees: 'otherCost', totalTaxableValue: 'totalCustomsValue',
  totalImportDuty: 'importDuty', totalVat: 'vat', totalSpecialConsumptionTax: 'exciseTax', totalEnvironmentalTax: 'environmentTax', totalTaxAmount: 'totalTax', contactPhone: 'phone',
};
// i18n-prefix: customsWork.form. section.
const declLabel = f => k('customsWork.form.' + (LABEL_KEY[f] || f));
const BUYER_PAYS_FREIGHT = ['EXW', 'FCA', 'FOB'];
/* required-fields.ts */
function requiredOf(sec, isExport, incoterm) {
  const vnParty = ['companyName', 'taxCode', 'address'], foreign = ['companyName', 'address', 'country'];
  switch (sec) {
    case 'declarationInfo': return ['declarationType', 'customsOffice', 'customsProcedureCode', 'transportMode', 'currency', 'exchangeRate'];
    case 'importer': return isExport ? foreign : vnParty;
    case 'exporter': return isExport ? vnParty : foreign;
    case 'logistics': return ['vesselOrFlightName', ...(isExport ? [] : ['billOfLadingNumber']), 'portOfLoading', 'portOfDischarge', ...(isExport ? [] : ['estimatedArrivalDate']), 'warehouseCode', 'packageCount', 'packageType', 'grossWeightKg', ...(isExport ? ['deliveryPlaceCode', 'bondedDepartureDate', 'bondedDestination', 'bondedArrivalDate'] : [])];
    case 'invoice': return ['invoiceNumber', 'invoiceDate', 'invoiceValue', 'currency', 'incoterm'];
    case 'valuation': return isExport ? ['customsValue'] : ['valuationMethod', 'customsValue', ...(BUYER_PAYS_FREIGHT.includes(incoterm) ? ['freightFee'] : [])];
    case 'tax': return isExport ? ['totalTaxAmount'] : ['totalImportDuty', 'totalVat', 'totalTaxAmount', 'taxPaymentStatus'];
  }
  return [];
}
const isExportShip = ship => ship.origin === 'VN';
const blankValue = v => v == null || (typeof v === 'string' && v.trim() === '');
const missingOf = (decl, ship, sec) => requiredOf(sec, isExportShip(ship), decl.sections.invoice.incoterm).filter(f => blankValue(decl.sections[sec][f]));
const confirmedCount = decl => SECTIONS.filter(s => decl.confirmed[s]).length;
const hasFullHsCode = c => /^(\d{8}|\d{10})$/.test(String(c ?? '').replace(/[\s.]/g, ''));
const goodsNotReady = decl => (!decl.goods.length ? ['—'] : decl.goods.filter(g => !hasFullHsCode(g.hsCode)).map(g => g.lineNo));
const needsReconfirm = decl => confirmedCount(decl) === SECTIONS.length && decl.status === 'GENERATED';

/* ---------- sample tariff (a few real nomenclature lines; rates illustrative, demo only) ---------- */
const HS_TREE = [
  { id: 's16', level: 'SECTION', code: 'XVI', vi: 'Máy và thiết bị cơ khí; thiết bị điện; các bộ phận của chúng', en: 'Machinery and mechanical appliances; electrical equipment; parts thereof' },
  { id: 'c85', parent: 's16', level: 'CHAPTER', code: '85', vi: 'Máy điện và thiết bị điện và các bộ phận của chúng', en: 'Electrical machinery and equipment and parts thereof' },
  { id: 'h8509', parent: 'c85', level: 'HEADING', code: '8509', vi: 'Thiết bị cơ điện gia dụng có động cơ điện gắn liền', en: 'Electro-mechanical domestic appliances, with self-contained electric motor' },
  { id: '85094000', parent: 'h8509', level: 'COMMODITY', code: '8509.40.00', vi: 'Máy nghiền và trộn thức ăn; máy ép quả hoặc rau', en: 'Food grinders and mixers; fruit or vegetable juice extractors', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '20', 'NK TT': '30', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', EVFTA: '3', RCEPT: '5' }, kw: ['xay', 'sinh to', 'ep trai cay', 'may ep', 'blender', 'juicer', 'mixer', 'grinder'] },
  { id: '85099090', parent: 'h8509', level: 'COMMODITY', code: '8509.90.90', vi: 'Bộ phận của thiết bị cơ điện gia dụng, loại khác', en: 'Parts of domestic electro-mechanical appliances, other', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '10', 'NK TT': '15', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', EVFTA: '0', RCEPT: '3' }, kw: ['coi xay', 'jar', 'spare', 'bo phan', 'linh kien', 'phu tung', 'parts'] },
  { id: 'h8516', parent: 'c85', level: 'HEADING', code: '8516', vi: 'Dụng cụ điện đun nước nóng tức thời hoặc đun và chứa nước nóng; dụng cụ nhiệt điện gia dụng khác', en: 'Electric instantaneous or storage water heaters; other electro-thermic domestic appliances' },
  { id: '85166010', parent: 'h8516', level: 'COMMODITY', code: '8516.60.10', vi: 'Nồi nấu cơm', en: 'Rice cookers', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '25', 'NK TT': '37.5', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', AJCEP: '0', VJEPA: '0' }, kw: ['noi com', 'rice cooker'] },
  { id: '85167100', parent: 'h8516', level: 'COMMODITY', code: '8516.71.00', vi: 'Dụng cụ pha chè hoặc cà phê', en: 'Coffee or tea makers', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '25', 'NK TT': '37.5', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', EVFTA: '5' }, kw: ['pha ca phe', 'pha tra', 'coffee maker', 'tea maker'] },
  { id: 's11', level: 'SECTION', code: 'XI', vi: 'Nguyên liệu dệt và các sản phẩm dệt', en: 'Textiles and textile articles' },
  { id: 'c61', parent: 's11', level: 'CHAPTER', code: '61', vi: 'Quần áo và hàng may mặc phụ trợ, dệt kim hoặc móc', en: 'Articles of apparel and clothing accessories, knitted or crocheted' },
  { id: 'h6109', parent: 'c61', level: 'HEADING', code: '6109', vi: 'Áo phông, áo ba lỗ và các loại áo lót khác, dệt kim hoặc móc', en: 'T-shirts, singlets and other vests, knitted or crocheted' },
  { id: '61091010', parent: 'h6109', level: 'COMMODITY', code: '6109.10.10', vi: 'Áo phông từ bông, cho nam hoặc trẻ em trai', en: 'T-shirts of cotton, for men or boys', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '20', 'NK TT': '30', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', EVFTA: '0', CPTPP: '0' }, kw: ['ao thun', 'ao phong', 't shirt', 'tshirt'] },
  { id: 's20', level: 'SECTION', code: 'XX', vi: 'Các mặt hàng khác', en: 'Miscellaneous manufactured articles' },
  { id: 'c95', parent: 's20', level: 'CHAPTER', code: '95', vi: 'Đồ chơi, thiết bị trò chơi và dụng cụ thể thao', en: 'Toys, games and sports requisites' },
  { id: '95030099', parent: 'c95', level: 'COMMODITY', code: '9503.00.99', vi: 'Đồ chơi loại khác', en: 'Other toys', unit: 'chiếc/unit', rates: { 'NK ưu đãi': '20', 'NK TT': '30', VAT: '10' }, fta: { ACFTA: '0', ATIGA: '0', AKFTA: '0' }, policy: L('Kiểm tra chất lượng đồ chơi trẻ em theo quy chuẩn kỹ thuật quốc gia (dữ liệu mẫu).', 'Quality inspection of children’s toys under the national technical regulation (sample data).'), kw: ['do choi', 'toy', 'xep hinh', 'building block'] },
  { id: 's2', level: 'SECTION', code: 'II', vi: 'Các sản phẩm thực vật', en: 'Vegetable products' },
  { id: 'c09', parent: 's2', level: 'CHAPTER', code: '09', vi: 'Cà phê, chè, chè Paragoay và các loại gia vị', en: 'Coffee, tea, maté and spices' },
  { id: '09011110', parent: 'c09', level: 'COMMODITY', code: '0901.11.10', vi: 'Cà phê chưa rang, chưa khử chất caffeine, loại Arabica', en: 'Coffee, not roasted, not decaffeinated, Arabica', unit: 'kg', rates: { 'NK ưu đãi': '15', 'NK TT': '22.5', VAT: '5' }, fta: { ACFTA: '0', ATIGA: '0', EVFTA: '0' }, kw: ['ca phe nhan', 'arabica', 'green coffee', 'coffee bean'] },
];
const HS_LINES = HS_TREE.filter(x => x.level === 'COMMODITY');
const hsTitle = x => (LANG === 'en' ? x.en : x.vi);
// The tariff prints Vietnamese column codes and units; English mode shows English ones.
const rateCode = key => (LANG === 'en' ? { 'NK ưu đãi': 'MFN', 'NK TT': 'GEN' }[key] || key : key);
const hsUnit = x => { const u = (x.unit || '').split('/'); return u[LANG === 'en' && u.length > 1 ? 1 : 0]; };
const GENERIC = new Set(['may', 'hang', 'hoa', 'do', 'thiet', 'bi', 'san', 'pham', 'loai', 'cai', 'chiec', 'machine', 'goods', 'item', 'items', 'product', 'products', 'equipment', 'thing', 'things', 'other', 'dien', 'tu', 'electric', 'electronic', 'electronics', 'ma', 'hs', 'code', 'cho', 'for', 'the', 'a', 'an', 'of', 'nao', 'gi', 'what', 'which']);
/* Suggests codes from the tariff only and asks again instead of guessing when the description is too general.
   High confidence only when exactly one line matches. */
function suggestHs(text) {
  const f = ' ' + fold(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const words = f.trim().split(' ').filter(w => w.length > 1 && !GENERIC.has(w) && !/^\d/.test(w));
  if (!words.length) return { ask: true, results: [] };
  const results = HS_LINES.map(line => ({ line, score: line.kw.filter(x => f.includes(' ' + x + ' ') || f.includes(' ' + x)).length }))
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  return { ask: false, results: results.map((x, i) => ({ ...x.line, high: results.length === 1 && i === 0 })) };
}

/* ---------- state ---------- */
const SL_KEY = 'smart-logi-demo-v2:' + LANG;
let S;
const FOCUS = 'sh-0436';
const shipById = id => S.shipments.find(s => s.id === id);
const docsOf = ship => S.docs.filter(d => d.shipmentId === ship.id);
const docById = id => S.docs.find(d => d.id === id);
const clientById = id => S.clients.find(c => c.id === id);
// kind: created | updated | assigned | status_changed | document_uploaded | document_deleted, plus portal-only detail text.
function log(ship, role, kind, detail = '') { S.activity.unshift({ sid: ship.id, t: Date.now(), by: role, kind, detail }); }

function seed() {
  const D = n => dkey(addDays(n));
  const clients = [
    { id: 'c1', name: L('Công ty TNHH Gia dụng Lam Khê', 'Lam Khe Housewares Co., Ltd.'), en: 'LAM KHE HOUSEWARES CO., LTD', tax: '0319990001', address: L('12 Đường Mẫu, P. Tân Định, TP. Hồ Chí Minh', '12 Sample Street, Tan Dinh Ward, Ho Chi Minh City') },
    { id: 'c2', name: L('Công ty TNHH May Hòa Vang', 'Hoa Vang Garment Co., Ltd.'), en: 'HOA VANG GARMENT CO., LTD', tax: '0319990002', address: L('45 Đường Số 7, KCN Mẫu, Bình Dương', '45 Road No. 7, Sample Industrial Park, Binh Duong') },
    { id: 'c3', name: L('Công ty CP Cơ khí Tân Định', 'Tan Dinh Mechanical JSC'), en: 'TAN DINH MECHANICAL JSC', tax: '0319990003', address: L('8 Đường Mẫu 2, Thủ Đức, TP. Hồ Chí Minh', '8 Sample Road 2, Thu Duc, Ho Chi Minh City') },
    { id: 'c4', name: L('Công ty TNHH Nội thất Sơn Trà', 'Son Tra Furniture Co., Ltd.'), en: 'SON TRA FURNITURE CO., LTD', tax: '0319990004', address: L('3 Đường Ven Biển Mẫu, Đà Nẵng', '3 Sample Coast Road, Da Nang') },
    { id: 'c5', name: L('Công ty TNHH Nông sản Đồi Thông', 'Doi Thong Agro Co., Ltd.'), en: 'DOI THONG AGRO CO., LTD', tax: '0319990005', address: L('21 Đường Đồi Mẫu, Đắk Lắk', '21 Sample Hill Road, Dak Lak') },
    { id: 'c6', name: L('Công ty TNHH Đồ chơi Mây Hồng', 'May Hong Toys Co., Ltd.'), en: 'MAY HONG TOYS CO., LTD', tax: '0319990006', address: L('9 Đường Mẫu 3, Hà Nội', '9 Sample Road 3, Hanoi') },
  ];
  /* Main sample: household blenders from China. OCR misreads the packing list's gross weight (4,685.00 printed, 4,085
     read), which puts the net weight above the gross; once the bill of lading arrives its 4,685 kg disagrees with the
     misread too. The bill of lading names a different consignee than the invoice buyer. */
  const focus = {
    invNo: 'BF-INV-26-0917', plNo: 'BF-PL-26-0917', blNo: 'SLDM2611087', invDate: D(-13), incoterm: 'FOB', cbm: 38.6,
    seller: 'BRIGHTFIELD HOME APPLIANCE MANUFACTURING CO., LTD', sellerCountry: 'CHINA', buyer: 'LAM KHE HOUSEWARES CO., LTD', buyerCountry: 'VIETNAM',
    shipper: 'BRIGHTFIELD HOME APPLIANCE MANUFACTURING COMPANY LIMITED', consignee: 'LAM KHE HOME APPLIANCE CO., LTD',
    vessel: 'PACIFIC DEMO', voy: '2611S', pol: 'NINGBO, CHINA', pod: 'CAT LAI, HO CHI MINH CITY', cont: "2 x 40'HC", containers: ['DEMU4410582', 'DEMU4410613'],
    addr: { seller: 'No. 88 Sample Industrial Road, Ningbo, China', buyer: '12 Sample Street, Tan Dinh Ward, Ho Chi Minh City, Vietnam' },
    items: [
      { code: 'BL-600', desc: 'ELECTRIC BLENDER 600W, 1.5L GLASS JAR', plDesc: 'ELECTRIC BLENDER 600W 1.5L GLASS JAR', qty: 1200, unit: 'PCS', price: 14.5, pkgs: 230, nw: 2530, gw: 2875 },
      { code: 'JC-350', desc: 'SLOW JUICER 350W', qty: 400, unit: 'PCS', price: 18.2, pkgs: 100, nw: 1440, gw: 1600 },
      { code: 'SP-15', desc: 'SPARE BLENDER JAR 1.5L, PLASTIC', plDesc: 'SPARE BLENDER JAR 1.5L PLASTIC', qty: 500, unit: 'PCS', price: 2.3, pkgs: 25, nw: 190, gw: 210 },
    ],
  };
  const other = (o, items) => buildDocs({ sellerCountry: o.export ? 'VIETNAM' : o.sc, buyerCountry: o.export ? o.bc : 'VIETNAM', cont: "1 x 40'HC", containers: ['DEMU5520147'], addr: { seller: 'Sample address', buyer: 'Sample address' }, ...o, items });
  const P = {
    f: { docs: buildDocs(focus), plant: { PACKING_LIST: { totalGrossWeightKg: { v: 4085 } } } },
    tee: { docs: other({ export: true, bc: 'GERMANY', invNo: 'HV-EX-26-112', plNo: 'HV-PL-26-112', blNo: 'SLDM2611042', invDate: D(-6), incoterm: 'FOB', cbm: 41.2, seller: 'HOA VANG GARMENT CO., LTD', buyer: 'NORDHAVEN TEXTIL GMBH', vessel: 'NORTHERN SAMPLE', voy: '118W', pol: 'CAT LAI, HO CHI MINH CITY', pod: 'HAMBURG, GERMANY' }, [{ code: 'TS-180', desc: "MEN'S COTTON T-SHIRT, 180GSM", qty: 6000, unit: 'PCS', price: 3.4, pkgs: 250, nw: 1080, gw: 1230 }]) },
    mech: { docs: other({ export: true, bc: 'NETHERLANDS', invNo: 'TD-EX-26-077', plNo: 'TD-PL-26-077', blNo: 'SLDM2610998', invDate: D(-20), incoterm: 'CIF', cbm: 12.5, seller: 'TAN DINH MECHANICAL JSC', buyer: 'KESTREL MACHINERY B.V.', vessel: 'MERIDIAN DEMO', voy: '045W', pol: 'CAT LAI, HO CHI MINH CITY', pod: 'ROTTERDAM, NETHERLANDS' }, [{ code: 'BRK-20', desc: 'STEEL MOUNTING BRACKET 20MM', qty: 8000, unit: 'PCS', price: 1.15, pkgs: 80, nw: 3200, gw: 3420 }]) },
    rice: { docs: other({ sc: 'JAPAN', invNo: 'MZ-INV-26-031', plNo: 'MZ-PL-26-031', blNo: 'SLDM2611003', invDate: D(-16), incoterm: 'CIF', cbm: 22.4, seller: 'MIZUKAGE DENKI K.K.', buyer: 'LAM KHE HOUSEWARES CO., LTD', vessel: 'EASTERN SAMPLE', voy: '207S', pol: 'YOKOHAMA, JAPAN', pod: 'CAT LAI, HO CHI MINH CITY' }, [{ code: 'RC-18', desc: 'ELECTRIC RICE COOKER 1.8L', qty: 900, unit: 'PCS', price: 21.6, pkgs: 150, nw: 2700, gw: 3150 }]) },
  };
  const ships = [
    { id: FOCUS, code: 'SL-2026-0436', name: L('Máy xay sinh tố gia dụng', 'Household blenders'), clientId: 'c1', origin: 'CN', dest: 'VN', mode: 'SEA', etd: D(-10), eta: D(4), bl: 'SLDM2611087', status: 'IN_PROGRESS', assignee: 'OPERATOR', creator: 'OPERATOR', createdAt: D(-14), prof: 'f', docs: ['INVOICE', 'PACKING_LIST'] },
    { id: 'sh-0433', code: 'SL-2026-0433', name: L('Nồi cơm điện', 'Electric rice cookers'), clientId: 'c1', origin: 'JP', dest: 'VN', mode: 'SEA', etd: D(-12), eta: D(-2), bl: 'SLDM2611003', status: 'IN_PROGRESS', assignee: 'OP2', creator: 'OP2', createdAt: D(-17), prof: 'rice', docs: ['INVOICE', 'PACKING_LIST'] },
    { id: 'sh-0431', code: 'SL-2026-0431', name: L('Áo thun cotton xuất khẩu', 'Cotton T-shirts for export'), clientId: 'c2', origin: 'VN', dest: 'DE', mode: 'SEA', etd: D(-2), eta: D(26), bl: 'SLDM2611042', status: 'IN_PROGRESS', assignee: 'OP2', creator: 'OPERATOR', createdAt: D(-8), prof: 'tee', docs: ['INVOICE', 'PACKING_LIST', 'BILL_OF_LADING'], verified: ['INVOICE', 'PACKING_LIST'], decl: 4 },
    { id: 'sh-0428', code: 'SL-2026-0428', name: L('Ke gá thép', 'Steel brackets'), clientId: 'c3', origin: 'VN', dest: 'NL', mode: 'SEA', etd: D(-15), eta: D(6), bl: 'SLDM2610998', status: 'SUBMITTED', assignee: 'OPERATOR', creator: 'OPERATOR', createdAt: D(-22), prof: 'mech', docs: ['INVOICE', 'PACKING_LIST', 'BILL_OF_LADING'], verified: ['INVOICE', 'PACKING_LIST', 'BILL_OF_LADING'], decl: 'exported' },
    { id: 'sh-0440', code: 'SL-2026-0440', name: L('Đồ chơi xếp hình bằng nhựa', 'Plastic building toys'), clientId: 'c6', origin: 'KR', dest: 'VN', mode: 'SEA', etd: D(3), eta: D(12), bl: '', status: 'DRAFT', assignee: null, creator: 'COMPANY_ADMIN', createdAt: D(-1), docs: [] },
    { id: 'sh-0425', code: 'SL-2026-0425', name: L('Bàn ghế gỗ', 'Wooden tables and chairs'), clientId: 'c4', origin: 'VN', dest: 'US', mode: 'SEA', etd: D(-40), eta: D(-9), bl: 'SLDM2609871', status: 'COMPLETED', assignee: 'OP2', creator: 'OP2', createdAt: D(-48), docs: [] },
    { id: 'sh-0419', code: 'SL-2026-0419', name: L('Cà phê nhân Arabica', 'Arabica green coffee'), clientId: 'c5', origin: 'VN', dest: 'SG', mode: 'SEA', etd: D(-30), eta: D(-25), bl: 'SLDM2609512', status: 'COMPLETED', assignee: 'OPERATOR', creator: 'OPERATOR', createdAt: D(-35), docs: [] },
  ];
  S = {
    v: 2, seedDay: today(), role: S?.role || 'OPERATOR', clients, profiles: P, shipments: [], docs: [], activity: [], done: {}, notifRead: false,
    catalog: [
      { id: 'g1', name: 'SPARE BLENDER JAR 1.5L, PLASTIC', hsCode: '8509.90.90', origin: 'CN', unit1: 'PCE', unit2: '', itemCode: 'SP-15', seen: 3, lastUsed: D(-40), source: 'DECLARATION' },
      { id: 'g2', name: 'ELECTRIC RICE COOKER 1.8L', hsCode: '8516.60.10', origin: 'JP', unit1: 'PCE', unit2: '', itemCode: 'RC-18', seen: 5, lastUsed: D(-21), source: 'DECLARATION' },
      { id: 'g3', name: "MEN'S COTTON T-SHIRT, 180GSM", hsCode: '6109.10.10', origin: 'VN', unit1: 'PCE', unit2: 'KGM', itemCode: 'TS-180', seen: 7, lastUsed: D(-9), source: 'DECLARATION' },
      { id: 'g4', name: 'STEEL MOUNTING BRACKET 20MM', hsCode: '7326.90.99', origin: 'VN', unit1: 'PCE', unit2: '', itemCode: 'BRK-20', seen: 4, lastUsed: D(-18), source: 'DECLARATION', edited: true },
      { id: 'g5', name: 'ARABICA GREEN COFFEE BEANS, GRADE 1', hsCode: '0901.11.10', origin: 'VN', unit1: 'KGM', unit2: '', itemCode: 'CF-A1', seen: 2, lastUsed: D(-30), source: 'IMPORT' },
      { id: 'g6', name: 'PLASTIC BUILDING BLOCK SET, 500 PCS', hsCode: '9503.00.99', origin: 'KR', unit1: 'SET', unit2: '', itemCode: 'BB-500', seen: 1, lastUsed: D(-60), source: 'IMPORT' },
      { id: 'g7', name: 'SOLID WOOD DINING CHAIR', hsCode: '9401.61.00', origin: 'VN', unit1: 'PCE', unit2: '', itemCode: 'WC-02', seen: 6, lastUsed: D(-47), source: 'DECLARATION' },
    ],
  };
  const old = Date.now() - 864e5 * 3;
  for (const x of ships) {
    const { docs, verified = [], decl, prof, ...ship } = x;
    Object.assign(ship, { profile: prof || null, resolutions: {}, check: null, decl: null });
    S.shipments.push(ship);
    for (const tp of docs) {
      const d = newDoc(ship.id, tp, P[prof]);
      if (verified.includes(tp)) d.verified = { fp: fingerprint(d), by: 'APPROVER', at: old };
      S.docs.push(d);
    }
    const created = fromKey(ship.createdAt).getTime() + 9.5 * 36e5;
    S.activity.push({ sid: ship.id, t: created, by: ship.creator, kind: 'created' });
    if (ship.assignee) S.activity.push({ sid: ship.id, t: created + 6e5, by: ship.creator, kind: 'assigned', detail: userName(ship.assignee) });
    docsOf(ship).forEach((d, i) => S.activity.push({ sid: ship.id, t: created + 36e5 * (2 + i), by: ship.creator, kind: 'document_uploaded', detail: d.file }));
    if (ship.status !== 'DRAFT') S.activity.push({ sid: ship.id, t: created + 36e5 * 6, by: ship.creator, kind: 'status_changed', detail: `${statusLabel('DRAFT')} → ${statusLabel('IN_PROGRESS')}` });
    if (docsOf(ship).length > 1) ship.check = { at: old, findings: crossCheck(docsOf(ship)) };
    if (decl) {
      generateDecl(ship, 'OPERATOR', true);
      const sec = ship.decl.sections, c = clientById(ship.clientId), exp = isExportShip(ship), inv = sec.invoice;
      Object.assign(sec.declarationInfo, { customsOffice: L('Chi cục Hải quan cửa khẩu cảng Sài Gòn khu vực I', 'Saigon Port Area I Customs Branch'), customsProcedureCode: exp ? 'B11' : 'A11', currency: inv.currency, exchangeRate: 25400 });
      Object.assign(sec[exp ? 'exporter' : 'importer'], { companyName: c.name, taxCode: c.tax, address: c.address, country: COUNTRIES.VN });
      Object.assign(sec[exp ? 'importer' : 'exporter'], { companyName: exp ? inv.buyerName : inv.sellerName, address: L('Địa chỉ mẫu, ', 'Sample address, ') + COUNTRIES[exp ? ship.dest : ship.origin], country: COUNTRIES[exp ? ship.dest : ship.origin] });
      Object.assign(sec.logistics, { warehouseCode: '02CIS01', packageType: 'CT', deliveryPlaceCode: ship.dest + 'ZZZ', bondedDepartureDate: ship.etd, bondedDestination: '02CIS01', bondedArrivalDate: ship.etd });
      Object.assign(sec.valuation, { customsValue: inv.invoiceValue });
      Object.assign(sec.tax, { totalTaxAmount: 0 });
      ship.decl.goods.forEach(g => { const c2 = S.catalog.find(x => x.itemCode === g.itemCode); if (c2) { g.hsCode = c2.hsCode; g.origin = c2.origin; } });
      const n = decl === 'exported' ? 7 : decl;
      SECTIONS.slice(0, n).forEach(s => { ship.decl.confirmed[s] = { by: 'APPROVER', at: old }; });
      if (n === 7) { ship.decl.status = decl === 'exported' ? 'EXPORTED' : 'CONFIRMED'; ship.decl.version = 2; ship.decl.versions.push({ n: 2, at: old, by: 'APPROVER', why: 'confirmed' }); }
    }
  }
  S.activity.sort((a, b) => b.t - a.t);
  return S;
}
function slLoad() {
  try { const s = JSON.parse(localStorage.getItem(SL_KEY)); if (s && s.v === 2 && s.seedDay === today()) return s; } catch { /* corrupt or blocked storage: reseed */ }
  return null;
}
function save() { if (save.off) return; try { localStorage.setItem(SL_KEY, JSON.stringify(S)); } catch { /* private mode: the demo still works in memory */ } }
S = slLoad();
if (!S) { seed(); save(); }
function resetDemo() { const role = S.role; S = null; seed(); S.role = role; save(); }
function onSync(cb) { addEventListener('storage', e => { if (e.key === SL_KEY) { const s = slLoad(); if (s) { S = s; cb(); } } }); }
function markDone(id) { if (S.done[id]) return; S.done[id] = Date.now(); save(); window.onDone?.(id); }

/* ---------- actions with their rules (the UI calls these; so does the self-test) ---------- */
function changeStatus(ship, to, role = S.role) {
  if (!can('shipment.manage', role)) return { err: 'forbidden' };
  if (!NEXT_STATUS[ship.status].includes(to)) return { err: 'transition' };
  const from = ship.status;
  ship.status = to;
  log(ship, role, 'status_changed', `${statusLabel(from)} → ${statusLabel(to)}`);
  return { ok: true };
}
function createShipment(f, role = S.role) {
  if (!can('shipment.create', role)) return { err: 'forbidden' };
  const errors = validateShipment(f, S.shipments);
  if (Object.keys(errors).length) return { errors };
  let clientId = f.clientId;
  if (!clientId) {
    const ex = S.clients.find(c => fold(c.name).toLowerCase() === fold(f.clientName.trim()).toLowerCase());
    clientId = ex ? ex.id : uid('c');
    if (!ex) S.clients.push({ id: clientId, name: f.clientName.trim(), en: fold(f.clientName.trim()).toUpperCase(), tax: f.clientTax.trim(), address: '' });
  }
  const ship = {
    id: uid('sh'), code: (f.code || '').trim() || genCode(S.shipments), name: f.name.trim(), clientId, origin: f.origin, dest: f.dest, mode: f.mode || 'SEA',
    etd: f.etd || '', eta: f.eta || '', bl: (f.bl || '').trim(), note: (f.note || '').trim(), status: 'DRAFT', assignee: f.assignee || null, creator: role, createdAt: today(),
    profile: null, resolutions: {}, check: null, decl: null,
  };
  S.shipments.unshift(ship);
  log(ship, role, 'created');
  return { ok: true, ship };
}
// Sample files a visitor can upload: the main sample's own documents, or generic ones for a new shipment.
function sampleProfile(ship) {
  if (ship.profile) return S.profiles[ship.profile];
  const c = clientById(ship.clientId), exp = isExportShip(ship);
  return { docs: buildDocs({ invNo: `INV-${ship.code}`, plNo: `PL-${ship.code}`, blNo: `BL-${ship.code}`, invDate: today(), incoterm: 'FOB', cbm: 18.2, seller: exp ? c.en : 'SAMPLE SUPPLIER CO., LTD', sellerCountry: exp ? 'VIETNAM' : 'SAMPLE COUNTRY', buyer: exp ? 'SAMPLE BUYER CO., LTD' : c.en, buyerCountry: exp ? 'SAMPLE COUNTRY' : 'VIETNAM', vessel: 'SAMPLE VESSEL', voy: '001N', pol: exp ? 'CAT LAI, HO CHI MINH CITY' : 'SAMPLE PORT', pod: exp ? 'SAMPLE PORT' : 'CAT LAI, HO CHI MINH CITY', cont: "1 x 20'GP", containers: ['DEMU0000001'], addr: { seller: 'Sample address', buyer: 'Sample address' }, items: [{ code: 'GD-01', desc: 'SAMPLE GOODS', qty: 1000, unit: 'PCS', price: 4.5, pkgs: 50, nw: 900, gw: 1000 }] }) };
}
function uploadDoc(ship, type, role = S.role) {
  if (!can('document.upload', role)) return { err: 'forbidden' };
  if (!['DRAFT', 'IN_PROGRESS'].includes(ship.status)) return { err: 'closed' };
  if (docsOf(ship).some(d => d.type === type)) return { err: 'exists' };
  const prof = sampleProfile(ship);
  const d = newDoc(ship.id, type, prof, 'PROCESSING', { uploadedAt: Date.now() });
  S.docs.push(d);
  log(ship, role, 'document_uploaded', d.file);
  return { ok: true, doc: d, prof };
}
// Reading finished: the shipment is checked again when it already had a check.
function finishReading(doc, prof) {
  doc.status = 'EXTRACTED';
  doc.ai = aiReading(doc.type, doc.printed, prof.plant?.[doc.type]);
  doc.items = doc.printed.items || null;
  const ship = shipById(doc.shipmentId);
  if (ship.check && !checkBlocker(ship)) ship.check = { at: Date.now(), findings: crossCheck(docsOf(ship)) };
}
function recheck(ship) { if (!checkBlocker(ship)) ship.check = { at: Date.now(), findings: crossCheck(docsOf(ship)) }; }
function correctField(doc, f, raw, role = S.role) {
  if (!can('document.upload', role)) return { err: 'forbidden' };
  const v = isNumField(doc.type, f) ? parseNum(raw) : String(raw ?? '').trim();
  if (v == null || v === '') return { err: 'invalid' };
  if (v === doc.ai[f].v) delete doc.corr[f];
  else doc.corr[f] = { v, by: role, at: Date.now() };
  recheck(shipById(doc.shipmentId));
  return { ok: true };
}
function undoField(doc, f, role = S.role) {
  if (!can('document.upload', role)) return { err: 'forbidden' };
  delete doc.corr[f];
  recheck(shipById(doc.shipmentId));
  return { ok: true };
}
function verifyDoc(doc, role = S.role) {
  if (!can('document.verify', role)) return { err: 'forbidden' };
  if (doc.status !== 'EXTRACTED') return { err: 'not_read' };
  doc.verified = { fp: fingerprint(doc), by: role, at: Date.now() };
  return { ok: true };
}
function withdrawVerify(doc, role = S.role) {
  if (!can('document.verify', role)) return { err: 'forbidden' };
  doc.verified = null;
  return { ok: true };
}
function runCheck(ship, role = S.role) {
  if (!can('shipment.manage', role)) return { err: 'forbidden' };
  const b = checkBlocker(ship);
  if (b) return { err: 'blocked', msg: b };
  ship.check = { at: Date.now(), findings: crossCheck(docsOf(ship)) };
  return { ok: true };
}

/* Generate / regenerate from the read documents (auto-populate.util.ts): fills empty fields only, never touches a
   confirmed section. Regenerating saves a new version and puts the declaration back to Generated. */
function generateDecl(ship, role = S.role, quiet = false) {
  if (!can('customs.manage', role)) return { err: 'forbidden' };
  const docs = docsOf(ship).filter(d => d.status === 'EXTRACTED');
  const inv = docs.find(d => d.type === 'INVOICE'), pl = docs.find(d => d.type === 'PACKING_LIST'), bl = docs.find(d => d.type === 'BILL_OF_LADING');
  const isExport = isExportShip(ship), first = !ship.decl;
  const blank = () => Object.fromEntries(SECTIONS.map(s => [s, Object.fromEntries(fieldsOf(s, isExport).map(([f]) => [f, '']))]));
  const decl = ship.decl || { status: 'GENERATED', version: 0, sections: blank(), src: {}, confirmed: {}, goods: [], versions: [] };
  const put = (sec, f, v, src) => { if (v === undefined || v === null || v === '' || decl.confirmed[sec] || !blankValue(decl.sections[sec][f])) return; decl.sections[sec][f] = v; if (src) decl.src[sec + '.' + f] = src; };
  put('declarationInfo', 'declarationType', isExport ? 'EXPORT' : 'IMPORT');
  put('declarationInfo', 'transportMode', ship.mode);
  if (inv) {
    const src = { doc: inv.id };
    put('invoice', 'invoiceNumber', val(inv, 'invoiceNumber'), src); put('invoice', 'invoiceDate', val(inv, 'invoiceDate'), src);
    put('invoice', 'invoiceValue', parseNum(val(inv, 'totalAmount')), src); put('invoice', 'currency', val(inv, 'currency'), src);
    put('invoice', 'incoterm', val(inv, 'incoterm'), src); put('invoice', 'sellerName', val(inv, 'seller'), src); put('invoice', 'buyerName', val(inv, 'buyer'), src);
    if (!decl.goods.length && inv.items) decl.goods = inv.items.map((i, n) => {
      // The company's goods catalog fills empty cells on an exact normalised name match, never a near one.
      const cat = S.catalog.find(x => foldGoods(x.name) === foldGoods(i.description));
      return { id: uid('g'), lineNo: n + 1, itemCode: i.itemCode, description: i.description, quantity: i.quantity, unit: i.unit, unitPrice: i.unitPrice, hsCode: cat ? cat.hsCode : '', origin: cat ? cat.origin : '', catalog: cat ? ['hsCode', 'origin'] : [] };
    });
  }
  if (bl) {
    const src = { doc: bl.id };
    put('logistics', 'billOfLadingNumber', val(bl, 'blNumber'), src); put('logistics', 'vesselOrFlightName', val(bl, 'vessel'), src);
    put('logistics', 'portOfLoading', val(bl, 'portOfLoading'), src); put('logistics', 'portOfDischarge', val(bl, 'portOfDischarge'), src);
    const conts = bl.printed.containers || [];
    if (conts.length) { put('logistics', 'containerNumbers', conts.join(', '), src); put('logistics', 'containerCount', conts.length, src); }
  }
  if (pl) {
    const src = { doc: pl.id };
    put('logistics', 'packageCount', parseNum(val(pl, 'totalPackages')), src); put('logistics', 'grossWeightKg', parseNum(val(pl, 'totalGrossWeightKg')), src);
    put('logistics', 'netWeightKg', parseNum(val(pl, 'totalNetWeightKg')), src); put('logistics', 'volumeCbm', parseNum(val(pl, 'totalVolumeCbm')), src);
  }
  if (!isExport) put('logistics', 'estimatedArrivalDate', ship.eta);
  decl.version += 1;
  decl.versions.push({ n: decl.version, at: Date.now(), by: role, why: first ? 'generated' : 'regenerated' });
  if (!first) decl.status = 'GENERATED';
  ship.decl = decl;
  if (!quiet) log(ship, role, 'updated', first ? k('customsWork.generatedToast') : k('customsWork.regenerate'));
  return { ok: true };
}
// Editing a section takes its confirmation away; the declaration drops back to Generated.
function editDecl(ship, sec, f, raw, role = S.role) {
  if (!can('customs.manage', role)) return { err: 'forbidden' };
  const kind = (fieldsOf(sec, isExportShip(ship)).find(x => x[0] === f) || [])[1] || 'text';
  const v = kind === 'num' ? (String(raw).trim() === '' ? '' : parseNum(raw)) : String(raw ?? '').trim();
  if (v === null) return { err: 'invalid' };
  const d = ship.decl;
  if (d.sections[sec][f] === v) return { ok: true, same: true };
  d.sections[sec][f] = v;
  delete d.src[sec + '.' + f];
  delete d.confirmed[sec];
  if (d.status !== 'GENERATED') d.status = 'GENERATED';
  return { ok: true };
}
const GOODS_KEYS = ['itemCode', 'hsCode', 'description', 'origin', 'quantity', 'unit', 'unitPrice'];
// Adds (id null) or edits a goods line. Any goods change reopens a confirmed or exported declaration.
function saveGoodsLine(ship, id, patch, role = S.role) {
  if (!can('customs.manage', role)) return { err: 'forbidden' };
  const d = ship.decl, next = {};
  for (const f of GOODS_KEYS) if (f in patch) {
    const num = ['quantity', 'unitPrice'].includes(f);
    const v = num ? (String(patch[f]).trim() === '' ? null : parseNum(patch[f])) : String(patch[f] ?? '').trim();
    if (num && (v === null || v < 0)) return { err: 'invalid', field: f };
    next[f] = v;
  }
  if (!id && !next.description) return { err: 'invalid', field: 'description' };
  let g = id && d.goods.find(x => x.id === id);
  if (g) {
    const changed = Object.keys(next).filter(f => g[f] !== next[f]);
    if (!changed.length) return { ok: true, same: true };
    changed.forEach(f => { g[f] = next[f]; });
    g.catalog = (g.catalog || []).filter(f => !changed.includes(f)); // an edited cell is no longer "from catalog"
  } else {
    g = { id: uid('g'), lineNo: d.goods.length + 1, itemCode: '', hsCode: '', description: '', origin: '', quantity: 0, unit: '', unitPrice: 0, catalog: [], ...next };
    d.goods.push(g);
  }
  if (d.status === 'CONFIRMED' || d.status === 'EXPORTED') d.status = 'GENERATED';
  return { ok: true, line: g };
}
// Confirming the section that completes 7/7 checks the goods first, then saves a new version.
function confirmSection(ship, sec, role = S.role) {
  if (!can('customs.approve', role)) return { err: 'forbidden' };
  const d = ship.decl;
  if (d.confirmed[sec]) return { ok: true, same: true };
  const completes = SECTIONS.every(s => s === sec || d.confirmed[s]);
  if (completes && d.status !== 'CONFIRMED') {
    const bad = goodsNotReady(d);
    if (bad.length) return { err: 'goods', lines: bad.join(', ') };
  }
  d.confirmed[sec] = { by: role, at: Date.now() };
  if (completes && d.status !== 'CONFIRMED') { d.status = 'CONFIRMED'; d.version += 1; d.versions.push({ n: d.version, at: Date.now(), by: role, why: 'confirmed' }); }
  return { ok: true };
}
function unconfirmSection(ship, sec, role = S.role) {
  if (!can('customs.approve', role)) return { err: 'forbidden' };
  const d = ship.decl;
  delete d.confirmed[sec];
  if (d.status === 'CONFIRMED') d.status = 'GENERATED';
  return { ok: true };
}
// "Confirm declaration" after a change: needs every section confirmed and the goods ready.
function reconfirmDecl(ship, role = S.role) {
  if (!can('customs.approve', role)) return { err: 'forbidden' };
  const d = ship.decl;
  if (confirmedCount(d) !== SECTIONS.length) return { err: 'sections' };
  const bad = goodsNotReady(d);
  if (bad.length) return { err: 'goods', lines: bad.join(', ') };
  d.status = 'CONFIRMED'; d.version += 1; d.versions.push({ n: d.version, at: Date.now(), by: role, why: 'confirmed' });
  return { ok: true };
}
function exportDecl(ship, role = S.role) {
  if (!can('customs.manage', role)) return { err: 'forbidden' };
  const d = ship.decl;
  const noConf = !confirmedCount(d), noGoods = !d.goods.length;
  if (noConf || noGoods) return { err: noConf && noGoods ? 'both' : noConf ? 'no_confirmed' : 'no_goods' };
  d.status = 'EXPORTED';
  return { ok: true };
}

/* ---------- self-test: open the demo with #selftest ---------- */
function slSelfTest() {
  const keep = S; save.off = true; S = null; seed();
  const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); };
  const codes = sh => crossCheck(docsOf(sh)).map(x => x.code);
  try {
    // roles (portal-roles.ts)
    ok(can('customs.approve', 'APPROVER') && can('customs.approve', 'COMPANY_ADMIN') && !can('customs.approve', 'OPERATOR'), 'only approver/admin confirm');
    ok(!can('document.verify', 'OPERATOR') && can('document.verify', 'APPROVER'), 'operator cannot verify documents');
    ok(!can('document.upload', 'APPROVER') && !can('shipment.manage', 'APPROVER') && !can('shipment.create', 'APPROVER'), 'approver cannot upload, manage or create');
    ok(PERMS.every(p => can(p, 'COMPANY_ADMIN')) && ROLE_PERMS.VIEWER.length === 2 && can('goods_catalog.manage', 'OPERATOR'), 'admin all, viewer read only');
    // shipment state machine (shipment-status.ts)
    const f = shipById(FOCUS);
    ok(changeStatus(f, 'COMPLETED', 'OPERATOR').err === 'transition', 'In progress cannot jump to Completed');
    ok(changeStatus(f, 'SUBMITTED', 'APPROVER').err === 'forbidden', 'approver cannot change status');
    ok(changeStatus(f, 'SUBMITTED', 'OPERATOR').ok && changeStatus(f, 'COMPLETED', 'OPERATOR').ok, 'In progress → Submitted → Completed');
    ok(changeStatus(f, 'CANCELLED', 'OPERATOR').err === 'transition', 'Completed is final');
    f.status = 'IN_PROGRESS';
    // shipment form
    const base = { name: 'Test', clientId: 'c1', origin: 'CN', dest: 'VN' };
    ok(!Object.keys(validateShipment(base, S.shipments)).length, 'valid form passes');
    ok(validateShipment({ ...base, origin: 'VN' }, S.shipments).dest && validateShipment({ ...base, dest: 'JP' }, S.shipments).dest, 'Vietnam on exactly one side');
    ok(validateShipment({ ...base, etd: '2026-12-10', eta: '2026-12-09' }, S.shipments).eta, 'ETA before ETD rejected');
    ok(validateShipment({ ...base, code: 'ab' }, S.shipments).code && validateShipment({ ...base, code: '-SL26' }, S.shipments).code && !validateShipment({ ...base, code: 'SL/26.A' }, S.shipments).code, 'code format');
    ok(validateShipment({ ...base, code: 'sl-2026-0436' }, S.shipments).code, 'duplicate code (case-insensitive)');
    ok(validateShipment({ ...base, clientId: '', clientName: 'New Co', clientTax: '' }, S.shipments).clientTax, 'new client needs a tax code');
    ok(/^SL-\d{4}-[A-Z0-9]{6}$/.test(genCode(S.shipments)), 'generated code format');
    ok(parseNum('18.500') === 18500 && parseNum('4,65') === 4.65 && parseNum('1.234,50') === 1234.5 && parseNum('4,685.00') === 4685, 'number reading');
    // cross-check before the bill of lading (rules.ts 1.8.0)
    ok(checkBlocker(f) === '', 'two read documents unlock the check');
    let all = crossCheck(docsOf(f));
    ok(all.filter(x => x.code === 'REQUIRED_DOCUMENT_MISSING').length === 1 && all.find(x => x.code === 'REQUIRED_DOCUMENT_MISSING').severity === 'WARNING', 'one finding per missing type, a warning');
    ok(all.find(x => x.code === 'NET_WEIGHT_EXCEEDS_GROSS')?.severity === 'ERROR', 'misread gross weight: net above gross is an error');
    ok(!all.some(x => x.code === 'GOODS_QUANTITY_MISMATCH' || x.code === 'GOODS_NAME_MISMATCH' || x.code === 'TOTAL_AMOUNT_MISMATCH'), 'no quantity rule between invoice and packing list; names fold; total adds up');
    ok(namesAgree('ELECTRIC BLENDER 600W, 1.5L GLASS JAR', 'Electric blender 600W 1.5L glass jar') && namesAgree('SLOW JUICER', 'SLOW JUICER 350W BLACK') && !namesAgree('SLOW JUICER', 'RICE COOKER'), 'goods names');
    // upload and read the bill of lading
    ok(uploadDoc(f, 'BILL_OF_LADING', 'APPROVER').err === 'forbidden', 'approver cannot upload');
    const up = uploadDoc(f, 'BILL_OF_LADING', 'OPERATOR');
    ok(up.ok && checkBlocker(f) !== '' && docState(f, up.doc) === 'reading', 'a document being read locks the check');
    finishReading(up.doc, up.prof);
    all = crossCheck(docsOf(f)); const c1 = all.map(x => x.code);
    ok(c1.includes('BUYER_PARTY_MISMATCH') && !c1.includes('SELLER_PARTY_MISMATCH') && !c1.includes('REQUIRED_DOCUMENT_MISSING'), 'buyer differs; seller same despite CO., LTD / COMPANY LIMITED');
    ok(all.find(x => x.code === 'BUYER_PARTY_MISMATCH').severity === 'ERROR' && all.find(x => x.code === 'BUYER_PARTY_MISMATCH').docIds.length === 2, 'party finding is an error naming both documents');
    ok(all.find(x => x.code === 'GROSS_WEIGHT_MISMATCH')?.severity === 'WARNING' && !c1.includes('PACKAGE_COUNT_MISMATCH') && !c1.includes('VOLUME_MISMATCH'), 'packing list gross against the bill (2%)');
    ok(sameParty('ACME TRADING CO., LTD', 'Acme Trading Company Limited') && sameParty('ACME TRADING', 'ACME TRADING VIETNAM') && !sameParty('Acme Trading', 'Acme Tradin') && !sameParty('ACME MFG', 'ACME MANUFACTURING'), 'party names; abbreviations are not expanded');
    // a misread corrected by hand clears both weight findings; the AI value stays for undo
    const pl = docsOf(f).find(d => d.type === 'PACKING_LIST');
    ok(pl.ai.totalGrossWeightKg.v === 4085 && pl.printed.fields.totalGrossWeightKg === 4685, 'sample misread: AI read 4,085 where 4,685 is printed');
    ok(correctField(pl, 'totalGrossWeightKg', '4,685.00', 'APPROVER').err === 'forbidden', 'approver cannot correct values');
    ok(correctField(pl, 'totalGrossWeightKg', '4,685.00', 'OPERATOR').ok && val(pl, 'totalGrossWeightKg') === 4685 && pl.ai.totalGrossWeightKg.v === 4085, 'correction kept apart from the AI value');
    ok(!codes(f).includes('NET_WEIGHT_EXCEEDS_GROSS') && !codes(f).includes('GROSS_WEIGHT_MISMATCH'), 'corrected weight clears both findings');
    // findings: dismiss needs a note; a changed value reopens; info findings are never open
    runCheck(f, 'OPERATOR');
    const buyer = f.check.findings.find(x => x.code === 'BUYER_PARTY_MISMATCH');
    ok(docState(f, docsOf(f).find(d => d.type === 'INVOICE')) === 'attention', 'open finding puts its documents in Needs review');
    ok(resolveFinding(f, buyer.key, 'DISMISSED', '  ', 'OPERATOR').err === 'note', 'dismiss without a reason refused');
    ok(resolveFinding(f, buyer.key, 'HANDLED', '', 'APPROVER').err === 'forbidden', 'approver cannot settle findings');
    ok(resolveFinding(f, buyer.key, 'DISMISSED', 'Consignee is the importer trading name', 'OPERATOR').ok && docState(f, docsOf(f).find(d => d.type === 'INVOICE')) === 'valid', 'dismissed with a reason');
    const bl = docsOf(f).find(d => d.type === 'BILL_OF_LADING');
    correctField(bl, 'consignee', 'LAM KHE HOUSEWARE TRADING CO., LTD', 'OPERATOR');
    ok(!resolutionOf(f, f.check.findings.find(x => x.code === 'BUYER_PARTY_MISMATCH')), 'a new value reopens the finding');
    undoField(bl, 'consignee', 'OPERATOR');
    ok(isOpenFinding(f, { severity: 'INFO', key: 'x' }) === false, 'information findings are never open');
    // the checked mark follows the content
    ok(verifyDoc(pl, 'OPERATOR').err === 'forbidden', 'operator cannot verify');
    ok(verifyDoc(pl, 'APPROVER').ok && verifyState(pl) === 'ok', 'checked');
    correctField(pl, 'totalPackages', '356', 'OPERATOR');
    ok(verifyState(pl) === 'stale', 'content changed after checking needs a new check');
    undoField(pl, 'totalPackages', 'OPERATOR');
    // declaration (customs-declaration.service.ts)
    ok(generateDecl(f, 'VIEWER').err === 'forbidden', 'viewer cannot generate');
    ok(generateDecl(f, 'OPERATOR').ok && f.decl.status === 'GENERATED' && f.decl.version === 1 && f.decl.goods.length === 3, 'generated from documents, version 1');
    const L4 = f.decl.sections.logistics;
    ok(f.decl.src['invoice.invoiceNumber'] && L4.grossWeightKg === 4685 && L4.vesselOrFlightName === 'PACIFIC DEMO' && L4.containerCount === 2 && L4.netWeightKg === 4160, 'auto-populated: corrected weight, vessel only, containers, net weight');
    ok(f.decl.goods[2].hsCode === '8509.90.90' && f.decl.goods[2].catalog.includes('hsCode') && !f.decl.goods[0].catalog.length, 'goods catalog fills the HS code on an exact name match');
    ok(!f.decl.sections.importer.companyName && blankValue(f.decl.sections.tax.totalImportDuty), 'parties and taxes are not filled for you');
    ok(requiredOf('valuation', false, 'FOB').includes('freightFee') && !requiredOf('valuation', false, 'CIF').includes('freightFee'), 'freight required under FOB only');
    ok(requiredOf('logistics', true).includes('bondedArrivalDate') && !requiredOf('logistics', true).includes('billOfLadingNumber'), 'export logistics: bonded transport, no B/L');
    ok(suggestHs('máy xay sinh tố 600W').results[0].code === '8509.40.00' && suggestHs('máy xay sinh tố 600W').results[0].high, 'HS suggestion, high confidence on one line');
    ok(suggestHs('Máy').ask && suggestHs('hàng hóa').ask && suggestHs('electronics').ask && suggestHs('nồi cơm điện 1,8 lít').results[0].code === '8516.60.10', 'too general: asks again');
    ok(saveGoodsLine(f, f.decl.goods[2].id, { hsCode: '85099090' }, 'OPERATOR').ok && !f.decl.goods[2].catalog.includes('hsCode') && f.decl.goods[2].catalog.includes('origin'), 'edited cell loses the catalog label, others keep it');
    ok(saveGoodsLine(f, null, { description: 'X', quantity: '-1' }, 'OPERATOR').err === 'invalid', 'negative quantity refused');
    ok(confirmSection(f, 'invoice', 'OPERATOR').err === 'forbidden', 'operator cannot confirm');
    ok(exportDecl(f, 'OPERATOR').err === 'no_confirmed', 'export needs a confirmed section');
    SECTIONS.slice(0, 6).forEach(s => confirmSection(f, s, 'APPROVER'));
    ok(confirmSection(f, 'tax', 'APPROVER').err === 'goods' && !f.decl.confirmed.tax, 'full confirmation needs 8- or 10-digit HS codes on every line');
    ok(hasFullHsCode('8509.40.00') && hasFullHsCode('8509400000') && !hasFullHsCode('8509'), 'HS code length');
    saveGoodsLine(f, f.decl.goods[0].id, { hsCode: '8509.40.00' }, 'APPROVER'); saveGoodsLine(f, f.decl.goods[1].id, { hsCode: '8509.40.00' }, 'APPROVER');
    ok(confirmSection(f, 'tax', 'APPROVER').ok && f.decl.status === 'CONFIRMED' && f.decl.version === 2, '7/7 confirmed, new version');
    editDecl(f, 'invoice', 'invoiceNumber', 'BF-INV-26-0917A', 'APPROVER');
    ok(!f.decl.confirmed.invoice && f.decl.status === 'GENERATED' && f.decl.confirmed.importer, 'edit drops only that section; back to Generated');
    ok(confirmSection(f, 'invoice', 'APPROVER').ok && f.decl.status === 'CONFIRMED' && f.decl.version === 3, 'confirming the last open section again saves a version');
    saveGoodsLine(f, f.decl.goods[0].id, { quantity: '1150' }, 'OPERATOR');
    ok(f.decl.status === 'GENERATED' && needsReconfirm(f.decl), 'goods change after confirmation: confirm the declaration again');
    ok(reconfirmDecl(f, 'OPERATOR').err === 'forbidden' && reconfirmDecl(f, 'APPROVER').ok && f.decl.status === 'CONFIRMED' && f.decl.version === 4, 'reconfirmed, new version');
    ok(generateDecl(f, 'OPERATOR').ok && f.decl.version === 5 && f.decl.status === 'GENERATED' && confirmedCount(f.decl) === 7, 'regenerate keeps confirmed sections, new version, back to Generated');
    ok(unconfirmSection(f, 'tax', 'APPROVER').ok && confirmedCount(f.decl) === 6, 'unconfirm a section');
    ok(exportDecl(f, 'OPERATOR').ok && f.decl.status === 'EXPORTED', 'export with one confirmed section');
    const empty = { ...f, id: 'x', decl: { ...f.decl, goods: [], confirmed: {} } };
    ok(exportDecl(empty, 'OPERATOR').err === 'both', 'export needs a confirmed section and a goods line');
    console.log('%cSmart-Logi selftest: all checks passed', 'color:#067647;font-weight:bold');
    return true;
  } finally { S = keep; save.off = false; }
}
if (location.hash === '#selftest') addEventListener('load', slSelfTest);
