'use strict';
/* ICare demo — shared data and business rules for the three demo screens:
   patient/doctor/admin app (index.html), voice booking kiosk (kiosk/) and QR check-in device (checkin/).
   Everything is simulated in the browser and kept in localStorage, so the screens stay in sync across tabs. */

/* ---------- language (vi | en) ----------
   Vietnamese is the source text; t() looks it up in EN when the page runs in English.
   ?lang= wins (the portfolio passes its locale), then the visitor's last choice. Switching reloads the page,
   because names and sample data are built in the active language when a page starts. */
const LANG_KEY = 'icare-demo-lang';
const LANG = (() => {
  let l = new URLSearchParams(location.search).get('lang');
  try { l = l || localStorage.getItem(LANG_KEY); if (l) localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked: default language */ }
  return l === 'en' ? 'en' : 'vi';
})();
document.documentElement.lang = LANG;
const SPEECH_LANG = LANG === 'en' ? 'en-US' : 'vi-VN';
const EN = {}; // Vietnamese source text -> English. Each page adds its own strings with Object.assign(EN, {...}).
function t(s, vars) {
  const out = LANG === 'en' && Object.hasOwn(EN, s) ? EN[s] : s;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : out;
}
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* the URL still carries it */ }
  if (window.parent !== window) window.parent.postMessage({ type: 'icare-lang', lang: l }, location.origin);
  const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u.href);
}
/* VI | EN switch markup; any element with data-lang switches language on click. */
const langSwitch = (cls = '') => `<div class="lang-switch ${cls}" role="group" aria-label="${LANG === 'en' ? 'Language' : 'Ngôn ngữ'}">${['vi', 'en'].map(l => `<button type="button" data-lang="${l}" aria-pressed="${LANG === l}" lang="${l}" title="${l === 'en' ? 'English' : 'Tiếng Việt'}">${l.toUpperCase()}</button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang); });
/* Static markup: [data-t] gets its text translated, [data-t-aria] / [data-t-ph] their aria-label / placeholder.
   Put data-t on leaf elements only: their content is replaced with plain text. */
function tStatic(root = document) {
  root.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.textContent.trim()); });
  root.querySelectorAll('[data-t-aria]').forEach(el => el.setAttribute('aria-label', t(el.getAttribute('aria-label'))));
  root.querySelectorAll('[data-t-ph]').forEach(el => el.setAttribute('placeholder', t(el.getAttribute('placeholder'))));
  if (root === document) document.title = t(document.title);
}
// Another tab switched language: follow it, so the screens never mix languages.
addEventListener('storage', e => { if (e.key === LANG_KEY && e.newValue && e.newValue !== LANG) setLang(e.newValue); });

Object.assign(EN, {
  // dates & time
  'Hôm nay': 'Today', 'Ngày mai': 'Tomorrow', 'hôm nay': 'today', 'ngày mai': 'tomorrow', 'ngày {d}': 'on {d}',
  'Vừa xong': 'Just now', '{n} phút trước': '{n} min ago', '{n} giờ trước': '{n} h ago', '{n} ngày trước': '{n} days ago',
  // reference data
  'Tim mạch': 'Cardiology', 'Nội tổng quát': 'General medicine', 'Nhi khoa': 'Pediatrics', 'Da liễu': 'Dermatology', 'Răng hàm mặt': 'Dentistry', 'Mắt': 'Ophthalmology',
  'Phòng {r} · Tầng {f}': 'Room {r} · Floor {f}', 'BV ICare Central': 'ICare Central Hospital', 'Phòng khám ICare Quận 3': 'ICare District 3 Clinic',
  'Chuyên điều trị tăng huyết áp, rối loạn nhịp tim và bệnh mạch vành ở người cao tuổi.': 'Treats high blood pressure, heart rhythm disorders and coronary disease in older adults.',
  'Khám và tư vấn dinh dưỡng, tiêm chủng, bệnh hô hấp ở trẻ em.': 'Child check-ups, nutrition, vaccinations and respiratory illness.',
  'Khám tổng quát, quản lý bệnh mạn tính: tiểu đường, huyết áp, mỡ máu.': 'General check-ups and chronic care: diabetes, blood pressure, cholesterol.',
  'Điều trị viêm da, dị ứng, mụn và chăm sóc da người lớn tuổi.': 'Dermatitis, allergies, acne and skin care for older adults.',
  'Nha khoa tổng quát, phục hình răng và răng giả cho người cao tuổi.': 'General dentistry, restorations and dentures for older adults.',
  'Khám mắt, đục thủy tinh thể, tăng nhãn áp.': 'Eye exams, cataracts and glaucoma.',
  'Siêu âm tim, theo dõi Holter huyết áp và điện tim.': 'Echocardiography, Holter blood pressure and ECG monitoring.',
  'Khám nội tổng quát, cảm cúm, tiêu hóa.': 'General medicine, flu and digestive problems.',
  'Đã đặt': 'Booked', 'Đã check-in': 'Checked in', 'Đang khám': 'In exam', 'Hoàn thành': 'Completed', 'Đã hủy': 'Cancelled',
  'Bệnh nhân': 'Patient', 'Bác sĩ': 'Doctor', 'Admin': 'Admin', 'Kiosk QR': 'QR kiosk', 'Nam': 'Male', 'Nữ': 'Female',
  // sample data
  'Mệt, tức ngực nhẹ khi leo cầu thang': 'Tired, mild chest tightness on stairs', 'Đau đầu, chóng mặt buổi sáng': 'Morning headache and dizziness',
  'Ngứa da vùng tay': 'Itchy skin on the arms', 'Tái khám huyết áp': 'Blood pressure follow-up', 'Tái khám mỡ máu, đo lại huyết áp': 'Cholesterol follow-up, recheck blood pressure',
  'Tái khám sau đặt stent': 'Follow-up after stent placement', 'Hồi hộp, khó thở về đêm': 'Palpitations, short of breath at night', 'Đau ngực trái âm ỉ': 'Dull pain in the left chest',
  'Kiểm tra sức khỏe định kỳ': 'Routine health check', 'Huyết áp cao, nhức đầu': 'High blood pressure, headache', 'Nổi mẩn đỏ sau khi dùng thuốc': 'Red rash after taking medicine',
  'Đau răng hàm': 'Molar toothache', 'Ho kéo dài': 'Persistent cough',
  'Rung nhĩ kịch phát': 'Paroxysmal atrial fibrillation', 'Tăng huyết áp độ 1': 'Stage 1 hypertension', 'Rối loạn lipid máu': 'Dyslipidemia',
  'Theo dõi Holter 24h. Tránh cà phê, rượu bia.': '24-hour Holter monitoring. Avoid coffee and alcohol.',
  'Giảm muối, đi bộ 30 phút mỗi ngày. Đo huyết áp tại nhà sáng và tối.': 'Less salt, walk 30 minutes a day. Check blood pressure at home morning and evening.',
  'LDL 4.1 mmol/L. Hạn chế mỡ động vật, tái khám sau 1 tháng.': 'LDL 4.1 mmol/L. Limit animal fat, follow up in 1 month.',
  '1 viên buổi sáng': '1 tablet in the morning', '1 viên buổi tối': '1 tablet in the evening', '1 viên': '1 tablet',
  'Sau ăn sáng': 'After breakfast', 'Sau ăn trưa': 'After lunch', 'Trước khi ngủ': 'Before bed',
  'Nhắc lịch khám hôm nay': 'Visit reminder for today', '{doc} lúc {time}, {room}. Nhớ check-in bằng mã QR khi đến.': '{doc} at {time}, {room}. Remember to check in with your QR code when you arrive.',
  'Hồ sơ đã cập nhật': 'Record updated', '{doc} đã thêm chẩn đoán và đơn thuốc.': '{doc} added a diagnosis and a prescription.',
  'Quản trị viên': 'Administrator', 'Kiosk check-in Cổng A': 'Check-in kiosk · Gate A', 'Kiosk đặt lịch Sảnh A': 'Booking kiosk · Lobby A',
  'Y tá {name}': 'Nurse {name}', 'Đăng nhập ca khám sáng': 'Signed in for the morning shift', ' — thủ công': ' — manual',
  // rules & notifications
  'Bác sĩ hiện tạm ngưng nhận lịch. Vui lòng chọn bác sĩ khác.': 'This doctor is not taking bookings right now. Please choose another doctor.',
  'Vui lòng chọn ngày và giờ khám.': 'Please choose a date and time.',
  'Bạn đã có lịch với {doc} lúc {time} {day}. Hai lịch khám phải cách nhau ít nhất {gap} phút.': 'You already have an appointment with {doc} at {time} {day}. Appointments must be at least {gap} minutes apart.',
  'Khung giờ này đã qua. Vui lòng chọn giờ khác.': 'This time has passed. Please choose another time.',
  'Khung giờ này vừa có người đặt. Vui lòng chọn giờ khác.': 'Someone just booked this time. Please choose another time.',
  'Đổi lịch {code} sang {date} {time}': 'Rescheduled {code} to {date} {time}', 'Đã đổi lịch hẹn': 'Appointment rescheduled',
  'trợ lý giọng nói': 'voice assistant', 'kiosk tại bệnh viện': 'hospital kiosk', 'Đặt lịch {code} với {doc} ({where})': 'Booked {code} with {doc} ({where})',
  'Đặt lịch thành công': 'Appointment booked', '{doc} · {day} lúc {time} · {room}. Mã {code}.': '{doc} · {day} at {time} · {room}. Code {code}.',
  'Hủy lịch {code}': 'Cancelled {code}', 'Đã hủy lịch hẹn': 'Appointment cancelled', '{doc} · {day} lúc {time}.': '{doc} · {day} at {time}.',
  'Chờ khoảng {m} phút ({n} người trước)': 'About {m} min wait ({n} ahead)', 'Sắp tới lượt — vui lòng chờ gọi tên': "You're next. Please wait to be called",
  'Check-in thành công': 'Checked in', 'Số thứ tự {q} · {room}. {wait}.': 'Queue number {q} · {room}. {wait}.',
  'Mã QR check-in': 'Check-in QR code',
});

// Each language keeps its own sample data, so a page never shows records written in the other language.
const IC_KEY = 'icare-demo-v2:' + LANG;
const IC_BASE = document.currentScript.src.replace(/[^/]*$/, '');
const IMG = IC_BASE + 'img/';

/* ---------- small utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (n, base = new Date()) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => dkey(new Date());
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const WD = LANG === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const WD_LONG = LANG === 'en' ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ddmm = k => { const d = fromKey(k); return LANG === 'en' ? `${d.getDate()} ${MON[d.getMonth()]}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
const fmtDay = k => `${WD[fromKey(k).getDay()]}, ${ddmm(k)}`;
const fmtFull = k => { const d = fromKey(k); return `${WD_LONG[d.getDay()]}, ${ddmm(k)}${LANG === 'en' ? ' ' : '/'}${d.getFullYear()}`; };
const relDay = k => k === today() ? t('Hôm nay') : k === dkey(addDays(1)) ? t('Ngày mai') : fmtDay(k);
const onDay = k => k === today() ? t('hôm nay') : k === dkey(addDays(1)) ? t('ngày mai') : t('ngày {d}', { d: ddmm(k) });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const money = n => LANG === 'en' ? n.toLocaleString('en-US') + ' VND' : n.toLocaleString('vi-VN') + 'đ';
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const initials = n => { const w = n.replace(/^(BS|GS|PGS|TS|Dr)\.\s*/i, '').trim().split(/\s+/); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const uid = p => p + Math.random().toString(36).slice(2, 8);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const byWhen = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
function timeAgo(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return t('Vừa xong');
  if (s < 3600) return t('{n} phút trước', { n: Math.floor(s / 60) });
  if (s < 86400) return t('{n} giờ trước', { n: Math.floor(s / 3600) });
  return t('{n} ngày trước', { n: Math.floor(s / 86400) });
}
const clockText = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

/* ---------- icons (Lucide-style, inline SVG) ---------- */
const I = (() => {
  const s = b => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
  return {
    home: s('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>'),
    calendar: s('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    bell: s('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    user: s('<circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>'),
    users: s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    mic: s('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>'),
    search: s('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    chevL: s('<path d="m15 18-6-6 6-6"/>'),
    chevR: s('<path d="m9 18 6-6-6-6"/>'),
    chevD: s('<path d="m6 9 6 6 6-6"/>'),
    clock: s('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    check: s('<path d="M20 6 9 17l-5-5"/>'),
    x: s('<path d="M18 6 6 18M6 6l12 12"/>'),
    qr: s('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    pill: s('<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>'),
    file: s('<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
    star: '<svg class="i star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>',
    pin: s('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
    chart: s('<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>'),
    sliders: s('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'),
    send: s('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'),
    alert: s('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
    shield: s('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    shieldOk: s('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    refresh: s('<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>'),
    volume: s('<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
    volumeOff: s('<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>'),
    heart: s('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
    steth: s('<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>'),
    smile: s('<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>'),
    sparkle: s('<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>'),
    tooth: s('<path d="M7 3C5 3 3.5 4.6 3.5 7c0 2 .8 3.4 1.3 5 .6 2 .7 4 1.2 6 .3 1.3 1 3 2 3s1.3-1.5 1.6-3c.3-1.3.6-3 2.4-3s2.1 1.7 2.4 3c.3 1.5.6 3 1.6 3s1.7-1.7 2-3c.5-2 .6-4 1.2-6 .5-1.6 1.3-3 1.3-5 0-2.4-1.5-4-3.5-4-1.8 0-2.7 1-5 1S8.8 3 7 3Z"/>'),
    eye: s('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    phone: s('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    card: s('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>'),
    hash: s('<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>'),
    printer: s('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
    lock: s('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    logout: s('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    wifi: s('<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>'),
    wifiOff: s('<path d="m2 2 20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2.3-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 5.1M12 20h.01"/>'),
    help: s('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
    globe: s('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    arrowR: s('<path d="M5 12h14M12 5l7 7-7 7"/>'),
    back: s('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
    del: s('<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6M12 9l6 6"/>'),
    camera: s('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'),
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    cloudSun: s('<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 12.65a4 4 0 0 0-5.93-4.2"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>'),
    sos: s('<path d="M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
  };
})();

/* ---------- reference data ---------- */
const SPECS = [
  { id: 'cardio', name: t('Tim mạch'), icon: 'heart', tint: '#FEE2E2', color: '#DC2626' },
  { id: 'general', name: t('Nội tổng quát'), icon: 'steth', tint: '#DBEAFE', color: '#1D4ED8' },
  { id: 'pedia', name: t('Nhi khoa'), icon: 'smile', tint: '#FEF3C7', color: '#B45309' },
  { id: 'derma', name: t('Da liễu'), icon: 'sparkle', tint: '#F3E8FF', color: '#7C3AED' },
  { id: 'dental', name: t('Răng hàm mặt'), icon: 'tooth', tint: '#DCFCE7', color: '#15803D' },
  { id: 'eye', name: t('Mắt'), icon: 'eye', tint: '#E0F2FE', color: '#0369A1' },
];
const DR = LANG === 'en' ? 'Dr. ' : 'BS. ';
const DOCTORS = [
  { id: 'd1', name: DR + 'Trần Minh Khoa', spec: 'cardio', exp: 12, rating: 4.9, reviews: 214, fee: 300000, img: 'doctor2.webp', hospital: t('BV ICare Central'), room: t('Phòng {r} · Tầng {f}', { r: '204', f: 2 }), about: t('Chuyên điều trị tăng huyết áp, rối loạn nhịp tim và bệnh mạch vành ở người cao tuổi.') },
  { id: 'd2', name: DR + 'Lê Thu Hà', spec: 'pedia', exp: 9, rating: 4.8, reviews: 186, fee: 250000, img: 'doctor1.webp', hospital: t('BV ICare Central'), room: t('Phòng {r} · Tầng {f}', { r: '105', f: 1 }), about: t('Khám và tư vấn dinh dưỡng, tiêm chủng, bệnh hô hấp ở trẻ em.') },
  { id: 'd3', name: DR + 'Phạm Thu Trang', spec: 'general', exp: 15, rating: 4.7, reviews: 302, fee: 200000, img: 'doctor3.webp', hospital: t('Phòng khám ICare Quận 3'), room: t('Phòng {r} · Tầng {f}', { r: '12', f: 1 }), about: t('Khám tổng quát, quản lý bệnh mạn tính: tiểu đường, huyết áp, mỡ máu.') },
  { id: 'd4', name: DR + 'Võ Ngọc Lan', spec: 'derma', exp: 7, rating: 4.6, reviews: 98, fee: 250000, img: null, hospital: t('Phòng khám ICare Quận 3'), room: t('Phòng {r} · Tầng {f}', { r: '08', f: 1 }), about: t('Điều trị viêm da, dị ứng, mụn và chăm sóc da người lớn tuổi.') },
  { id: 'd5', name: DR + 'Đặng Hữu Phúc', spec: 'dental', exp: 10, rating: 4.8, reviews: 141, fee: 200000, img: null, hospital: t('BV ICare Central'), room: t('Phòng {r} · Tầng {f}', { r: '310', f: 3 }), about: t('Nha khoa tổng quát, phục hình răng và răng giả cho người cao tuổi.') },
  { id: 'd6', name: DR + 'Hoàng Mai Anh', spec: 'eye', exp: 8, rating: 4.7, reviews: 120, fee: 220000, img: null, hospital: t('BV ICare Central'), room: t('Phòng {r} · Tầng {f}', { r: '215', f: 2 }), about: t('Khám mắt, đục thủy tinh thể, tăng nhãn áp.') },
  { id: 'd7', name: DR + 'Nguyễn Thị Hồng', spec: 'cardio', exp: 6, rating: 4.6, reviews: 77, fee: 250000, img: null, hospital: t('Phòng khám ICare Quận 3'), room: t('Phòng {r} · Tầng {f}', { r: '05', f: 1 }), about: t('Siêu âm tim, theo dõi Holter huyết áp và điện tim.') },
  { id: 'd8', name: DR + 'Lý Gia Huy', spec: 'general', exp: 5, rating: 4.5, reviews: 64, fee: 180000, img: null, hospital: t('BV ICare Central'), room: t('Phòng {r} · Tầng {f}', { r: '101', f: 1 }), about: t('Khám nội tổng quát, cảm cúm, tiêu hóa.') },
];
const STATUS = {
  booked: [t('Đã đặt'), 'b-blue'],
  checked_in: [t('Đã check-in'), 'b-green'],
  in_exam: [t('Đang khám'), 'b-violet'],
  completed: [t('Hoàn thành'), 'b-gray'],
  cancelled: [t('Đã hủy'), 'b-red'],
};
const ROLE_NAMES = { patient: t('Bệnh nhân'), doctor: t('Bác sĩ'), admin: t('Admin'), scanner: t('Kiosk QR') };
const EARLY_CHECKIN_MIN = 60; // QR check-in opens 60 minutes before the appointment
const MIN_GAP_MIN = 30;       // one patient cannot hold two appointments closer than this
const LATE_MIN = 15;

const docById = id => DOCTORS.find(d => d.id === id);
const specById = id => SPECS.find(s => s.id === id);
const patient = id => S.patients[id] || { name: t('Bệnh nhân'), age: 0 };
const flags = id => S.docFlags[id] || (S.docFlags[id] = { active: true, available: true });
const bookable = id => flags(id).active && flags(id).available;
function avatar(d, cls = 'av') {
  if (d.img) return `<img class="${cls}" src="${IMG + d.img}" alt="">`;
  const sp = specById(d.spec);
  return `<span class="${cls}" style="background:${sp.tint};color:${sp.color}">${initials(d.name)}</span>`;
}
const pAvatar = (p, cls = 'av') => `<span class="${cls}">${initials(p.name)}</span>`;

/* ---------- state ---------- */
function icSeed() {
  const T = today(), k = n => dkey(addDays(n)), now = Date.now(), H = 3600e3;
  // p1's same-day visit sits on the next free half hour, so the check-in flow works at any hour.
  const queueTimes = ['08:00', '08:30', '09:00', '10:30', '14:00'];
  const free = daySlots(30).filter(t => !queueTimes.includes(t));
  const p1Time = free.find(t => toMin(t) >= nowMin() + 20) || free[free.length - 1];
  return {
    v: 2, seedDay: T, seq: 2700,
    patients: {
      p1: { name: 'Nguyễn Văn An', age: 68, gender: t('Nam'), phone: '0901234567', cccd: '079057001234', bhyt: '4797912345', blood: 'O+', allergy: 'Penicillin' },
      p2: { name: 'Trần Thị Bích', age: 72, gender: t('Nữ'), phone: '0912000222', cccd: '079054002222', bhyt: '4797900222' },
      p3: { name: 'Lê Văn Cường', age: 45, gender: t('Nam'), phone: '0913000333', cccd: '079081003333', bhyt: '4797900333' },
      p4: { name: 'Phạm Thu Dung', age: 30, gender: t('Nữ'), phone: '0914000444', cccd: '079096004444', bhyt: '' },
      p5: { name: 'Ngô Minh Hải', age: 55, gender: t('Nam'), phone: '0915000555', cccd: '079071005555', bhyt: '4797900555' },
      p6: { name: 'Hoàng Văn Em', age: 81, gender: t('Nam'), phone: '0916000666', cccd: '079045006666', bhyt: '4797900666' },
      p7: { name: 'Đỗ Thị Mai', age: 36, gender: t('Nữ'), phone: '0917000777', cccd: '079090007777', bhyt: '4797900777' },
    },
    appts: [
      { id: 'a1', code: 'IC-2381', patientId: 'p1', doctorId: 'd1', date: k(-12), time: '09:00', status: 'completed', symptoms: t('Mệt, tức ngực nhẹ khi leo cầu thang'), recordId: 'r2', via: 'app' },
      { id: 'a2', code: 'IC-2207', patientId: 'p1', doctorId: 'd3', date: k(-40), time: '08:30', status: 'completed', symptoms: t('Đau đầu, chóng mặt buổi sáng'), recordId: 'r1', via: 'app' },
      { id: 'a3', code: 'IC-2455', patientId: 'p1', doctorId: 'd4', date: k(-5), time: '14:00', status: 'cancelled', symptoms: t('Ngứa da vùng tay'), via: 'app' },
      { id: 'a4', code: 'IC-2519', patientId: 'p1', doctorId: 'd3', date: k(2), time: '09:30', status: 'booked', symptoms: t('Tái khám huyết áp'), via: 'app' },
      { id: 'a5', code: 'IC-2606', patientId: 'p1', doctorId: 'd1', date: T, time: p1Time, status: 'booked', symptoms: t('Tái khám mỡ máu, đo lại huyết áp'), via: 'app' },
      { id: 'q0', code: 'IC-2601', patientId: 'p5', doctorId: 'd1', date: T, time: '08:00', status: 'completed', symptoms: t('Tái khám sau đặt stent'), via: 'app', queueNo: 1 },
      { id: 'q1', code: 'IC-2602', patientId: 'p2', doctorId: 'd1', date: T, time: '08:30', status: 'checked_in', queueNo: 2, symptoms: t('Hồi hộp, khó thở về đêm'), via: 'kiosk', checkedAt: now - 0.6 * H, checkinVia: 'qr' },
      { id: 'q2', code: 'IC-2603', patientId: 'p3', doctorId: 'd1', date: T, time: '09:00', status: 'checked_in', queueNo: 3, symptoms: t('Đau ngực trái âm ỉ'), via: 'app', checkedAt: now - 0.4 * H, checkinVia: 'manual' },
      { id: 'q3', code: 'IC-2604', patientId: 'p4', doctorId: 'd1', date: T, time: '10:30', status: 'booked', symptoms: t('Kiểm tra sức khỏe định kỳ'), via: 'app' },
      { id: 'q4', code: 'IC-2605', patientId: 'p6', doctorId: 'd1', date: T, time: '14:00', status: 'booked', symptoms: t('Huyết áp cao, nhức đầu'), via: 'kiosk' },
      { id: 'q5', code: 'IC-2607', patientId: 'p7', doctorId: 'd4', date: T, time: '10:00', status: 'checked_in', queueNo: 1, symptoms: t('Nổi mẩn đỏ sau khi dùng thuốc'), via: 'app', checkedAt: now - 0.3 * H, checkinVia: 'qr' },
      { id: 'q6', code: 'IC-2598', patientId: 'p4', doctorId: 'd5', date: T, time: '15:00', status: 'cancelled', symptoms: t('Đau răng hàm'), via: 'app' },
      { id: 'q7', code: 'IC-2580', patientId: 'p6', doctorId: 'd3', date: k(-1), time: '09:00', status: 'booked', symptoms: t('Ho kéo dài'), via: 'kiosk' },
    ],
    records: [
      { id: 'r0', patientId: 'p2', doctorId: 'd1', date: k(-30), diagnosis: t('Rung nhĩ kịch phát'), vitals: { bp: '150/90', hr: '112' }, notes: t('Theo dõi Holter 24h. Tránh cà phê, rượu bia.'), rx: [{ name: 'Bisoprolol 2.5mg', dose: t('1 viên buổi sáng'), days: 30 }] },
      { id: 'r1', patientId: 'p1', doctorId: 'd3', date: k(-40), diagnosis: t('Tăng huyết áp độ 1'), vitals: { bp: '148/92', hr: '82' }, notes: t('Giảm muối, đi bộ 30 phút mỗi ngày. Đo huyết áp tại nhà sáng và tối.'), rx: [{ name: 'Amlodipine 5mg', dose: t('1 viên buổi sáng'), days: 30 }] },
      { id: 'r2', patientId: 'p1', doctorId: 'd1', date: k(-12), diagnosis: t('Rối loạn lipid máu'), vitals: { bp: '136/86', hr: '76' }, notes: t('LDL 4.1 mmol/L. Hạn chế mỡ động vật, tái khám sau 1 tháng.'), rx: [{ name: 'Atorvastatin 20mg', dose: t('1 viên buổi tối'), days: 30 }] },
    ],
    meds: [
      { id: 'm1', name: 'Amlodipine 5mg', dose: t('1 viên'), note: t('Sau ăn sáng'), times: ['07:00'], color: '#2563EB' },
      { id: 'm2', name: 'Vitamin D3 1000IU', dose: t('1 viên'), note: t('Sau ăn trưa'), times: ['12:00'], color: '#D97706' },
      { id: 'm3', name: 'Atorvastatin 20mg', dose: t('1 viên'), note: t('Trước khi ngủ'), times: ['21:00'], color: '#7C3AED' },
    ],
    taken: {},
    notifs: [
      { id: 'n1', t: now - 2 * H, icon: 'calendar', title: t('Nhắc lịch khám hôm nay'), body: t('{doc} lúc {time}, {room}. Nhớ check-in bằng mã QR khi đến.', { doc: DOCTORS[0].name, time: p1Time, room: DOCTORS[0].room.split(' · ')[0] }), read: false },
      { id: 'n2', t: now - 12 * 24 * H, icon: 'file', title: t('Hồ sơ đã cập nhật'), body: t('{doc} đã thêm chẩn đoán và đơn thuốc.', { doc: DOCTORS[0].name }), read: true },
    ],
    users: [
      { id: 'p1', name: 'Nguyễn Văn An', role: 'patient', active: true },
      ...DOCTORS.map(d => ({ id: d.id, name: d.name, role: 'doctor', active: true })),
      { id: 'p2', name: 'Trần Thị Bích', role: 'patient', active: true },
      { id: 'p3', name: 'Lê Văn Cường', role: 'patient', active: true },
      { id: 'p7', name: 'Đỗ Thị Mai', role: 'patient', active: true },
      { id: 'u1', name: t('Quản trị viên'), role: 'admin', active: true },
      { id: 'u2', name: t('Kiosk check-in Cổng A'), role: 'scanner', active: true },
    ],
    staff: [
      { id: 's1', name: t('Y tá {name}', { name: 'Nguyễn Mai' }), code: 'ID-0421', shift: '07:00 – 15:00', pin: '1234' },
      { id: 's2', name: t('Y tá {name}', { name: 'Lê Thị Hoa' }), code: 'ID-0388', shift: '15:00 – 23:00', pin: '2580' },
    ],
    audit: [
      { t: now - 0.3 * H, actor: t('Kiosk check-in Cổng A'), text: 'Check-in IC-2607 (Đỗ Thị Mai)' },
      { t: now - 0.4 * H, actor: t('Y tá {name}', { name: 'Nguyễn Mai' }), text: 'Check-in IC-2603 (Lê Văn Cường)' + t(' — thủ công') },
      { t: now - 0.6 * H, actor: t('Kiosk check-in Cổng A'), text: 'Check-in IC-2602 (Trần Thị Bích)' },
      { t: now - 3 * H, actor: DOCTORS[0].name, text: t('Đăng nhập ca khám sáng') },
    ],
    settings: { interval: 30 },
    done: {},
    docFlags: {},
  };
}
function icLoad() {
  try { const s = JSON.parse(localStorage.getItem(IC_KEY)); if (s && s.v === 2 && s.seedDay === today()) return s; } catch { /* corrupt or blocked storage: reseed */ }
  return null;
}
let S = icLoad();
function save() { if (save.off) return; try { localStorage.setItem(IC_KEY, JSON.stringify(S)); } catch { /* private mode: demo still works in memory */ } }
if (!S) { S = icSeed(); save(); }
function resetDemo() { S = icSeed(); save(); }
function onSync(cb) { addEventListener('storage', e => { if (e.key === IC_KEY) { const s = icLoad(); if (s) { S = s; cb(); } } }); }
function audit(actor, text) { S.audit.unshift({ t: Date.now(), actor, text }); S.audit.length = Math.min(S.audit.length, 60); }
function notify(title, body, icon = 'bell') { const n = { id: uid('n'), t: Date.now(), title, body, icon, read: false }; S.notifs.unshift(n); window.onNotify?.(n); }
function markDone(id) { if (S.done[id]) return; S.done[id] = Date.now(); save(); window.onDone?.(id); }

/* ---------- scheduling rules ---------- */
function daySlots(interval) {
  interval = interval || (typeof S !== 'undefined' && S?.settings?.interval) || 30;
  const out = [];
  for (const [s, e] of [[480, 690], [810, 1020]]) for (let m = s; m + interval <= e; m += interval) out.push(hhmm(m));
  return out;
}
// Bookings made by other (simulated) patients, deterministic per doctor/day/time.
const otherTaken = (docId, date, time) => hash(docId + date + time) % 100 < 30;
const live = a => a.status !== 'cancelled';
function conflictAppt(pid, date, time, ignoreId) {
  return S.appts.find(a => a.patientId === pid && a.date === date && live(a) && a.id !== ignoreId && Math.abs(toMin(a.time) - toMin(time)) < MIN_GAP_MIN);
}
function slotState(docId, date, time, ignoreId = null, pid = 'p1') {
  if (date < today() || (date === today() && toMin(time) <= nowMin())) return 'past';
  const c = pid && conflictAppt(pid, date, time, ignoreId);
  if (c) return c.doctorId === docId && c.time === time ? 'mine' : 'conflict';
  if (S.appts.some(a => a.doctorId === docId && a.date === date && a.time === time && live(a) && a.id !== ignoreId) || otherTaken(docId, date, time)) return 'taken';
  return 'free';
}
const freeCount = (docId, date, pid = 'p1') => daySlots().filter(t => slotState(docId, date, t, null, pid) === 'free').length;
function nextFree(docId, pid = 'p1') {
  for (let i = 0; i < 14; i++) { const date = dkey(addDays(i)); const t = daySlots().find(x => slotState(docId, date, x, null, pid) === 'free'); if (t) return { date, time: t }; }
  return null;
}
const dayLoad = (docId, date) => daySlots().filter(t => otherTaken(docId, date, t) || S.appts.some(a => a.doctorId === docId && a.date === date && a.time === t && live(a))).length;
const upcomingOf = pid => S.appts.filter(a => a.patientId === pid && ['booked', 'checked_in', 'in_exam'].includes(a.status) && a.date >= today()).sort(byWhen);

/* Book or reschedule. Returns {appt} or {error}. Re-validates the slot, so a stale screen cannot double-book. */
function book({ patientId = 'p1', doctorId, date, time, symptoms = '', rescheduleId = null, via = 'app' }) {
  const d = docById(doctorId);
  if (!d || !bookable(doctorId)) return { error: t('Bác sĩ hiện tạm ngưng nhận lịch. Vui lòng chọn bác sĩ khác.') };
  if (!date || !time) return { error: t('Vui lòng chọn ngày và giờ khám.') };
  const st = slotState(doctorId, date, time, rescheduleId, patientId);
  if (st === 'conflict' || st === 'mine') {
    const c = conflictAppt(patientId, date, time, rescheduleId);
    return { error: t('Bạn đã có lịch với {doc} lúc {time} {day}. Hai lịch khám phải cách nhau ít nhất {gap} phút.', { doc: docById(c.doctorId).name, time: c.time, day: onDay(c.date), gap: MIN_GAP_MIN }), conflict: true };
  }
  if (st === 'past') return { error: t('Khung giờ này đã qua. Vui lòng chọn giờ khác.') };
  if (st !== 'free') return { error: t('Khung giờ này vừa có người đặt. Vui lòng chọn giờ khác.') };
  const who = patient(patientId).name;
  let a;
  if (rescheduleId) {
    a = S.appts.find(x => x.id === rescheduleId);
    const old = `${relDay(a.date)} ${a.time}`;
    Object.assign(a, { doctorId, date, time, status: 'booked' });
    delete a.queueNo; delete a.checkedAt;
    audit(who, t('Đổi lịch {code} sang {date} {time}', { code: a.code, date: ddmm(date), time }));
    if (patientId === 'p1') notify(t('Đã đổi lịch hẹn'), `${d.name}: ${old} → ${relDay(date)} ${time}.`, 'calendar');
  } else {
    a = { id: uid('a'), code: 'IC-' + S.seq++, patientId, doctorId, date, time, status: 'booked', symptoms: symptoms.trim(), via };
    S.appts.push(a);
    const where = { app: 'app', voice: t('trợ lý giọng nói'), kiosk: t('kiosk tại bệnh viện') }[via] || via;
    audit(via === 'kiosk' ? t('Kiosk đặt lịch Sảnh A') : who, t('Đặt lịch {code} với {doc} ({where})', { code: a.code, doc: d.name, where }));
    if (patientId === 'p1') notify(t('Đặt lịch thành công'), t('{doc} · {day} lúc {time} · {room}. Mã {code}.', { doc: d.name, day: relDay(date), time, room: d.room, code: a.code }), 'calendar');
  }
  save();
  return { appt: a };
}
function cancelAppt(a, actor = patient(a.patientId).name) {
  a.status = 'cancelled'; delete a.queueNo;
  audit(actor, t('Hủy lịch {code}', { code: a.code }));
  if (a.patientId === 'p1') notify(t('Đã hủy lịch hẹn'), t('{doc} · {day} lúc {time}.', { doc: docById(a.doctorId).name, day: relDay(a.date), time: a.time }), 'x');
  save();
}

/* ---------- queue & check-in ---------- */
const queueLetter = a => String.fromCharCode(65 + SPECS.findIndex(s => s.id === docById(a.doctorId).spec));
const queueLabel = a => a.queueNo ? `${queueLetter(a)}·${pad(a.queueNo)}` : '—';
const isPriority = a => patient(a.patientId).age >= 65;
// Elderly patients go first, then check-in order (same rule as the clinic queue spec).
const queueSort = (x, y) => (isPriority(y) - isPriority(x)) || (x.queueNo || 99) - (y.queueNo || 99);
const waitingQueue = (docId, date = today()) => S.appts.filter(a => a.doctorId === docId && a.date === date && a.status === 'checked_in').sort(queueSort);
function waitInfo(a) {
  const q = waitingQueue(a.doctorId, a.date);
  const pos = Math.max(0, q.findIndex(x => x.id === a.id));
  const busy = S.appts.some(x => x.doctorId === a.doctorId && x.date === a.date && x.status === 'in_exam');
  return { ahead: pos, mins: pos * 12 + (busy ? 8 : 0) };
}
const waitText = a => { const w = waitInfo(a); return w.mins ? t('Chờ khoảng {m} phút ({n} người trước)', { m: w.mins, n: w.ahead }) : t('Sắp tới lượt — vui lòng chờ gọi tên'); };

/* Check-in rules: only on the appointment day, QR opens EARLY_CHECKIN_MIN before; staff (manual) may override early.
   Returns {ok, appt} or {err: invalid|cancelled|already|expired|wrong_day|early, appt}. */
function checkIn(a, { manual = false, actor = t('Kiosk check-in Cổng A') } = {}) {
  if (!a) return { err: 'invalid' };
  if (a.status === 'cancelled') return { err: 'cancelled', appt: a };
  if (['checked_in', 'in_exam', 'completed'].includes(a.status)) return { err: 'already', appt: a };
  const T = today();
  if (a.date < T) return { err: 'expired', appt: a };
  if (a.date > T) return { err: 'wrong_day', appt: a };
  const diff = toMin(a.time) - nowMin();
  if (!manual && diff > EARLY_CHECKIN_MIN) return { err: 'early', appt: a, diff };
  const nums = S.appts.filter(x => x.doctorId === a.doctorId && x.date === a.date && x.queueNo).map(x => x.queueNo);
  Object.assign(a, { status: 'checked_in', queueNo: Math.max(0, ...nums) + 1, checkedAt: Date.now(), checkinVia: manual ? 'manual' : 'qr', late: diff < -LATE_MIN });
  audit(actor, `Check-in ${a.code} (${patient(a.patientId).name})${manual ? t(' — thủ công') : ''}`);
  if (a.patientId === 'p1') notify(t('Check-in thành công'), t('Số thứ tự {q} · {room}. {wait}.', { q: queueLabel(a), room: docById(a.doctorId).room, wait: waitText(a) }), 'qr');
  save();
  return { ok: true, appt: a };
}
const findByCode = code => S.appts.find(a => a.code.toUpperCase() === String(code).trim().toUpperCase());

/* ---------- voice / free-text understanding ---------- */
// Keywords in Vietnamese and English; checked in order, so the more specific specialties come first.
const SPEC_KW = [
  ['cardio', ['tim mạch', ' tim ', 'huyết áp', 'tức ngực', 'đau ngực', 'hồi hộp', 'khó thở', 'cardio', 'heart', 'blood pressure', 'chest', 'palpitation', 'short of breath']],
  ['dental', ['răng', 'nha khoa', 'nướu', 'lợi', 'dentist', 'dental', 'tooth', 'teeth', ' gum']],
  ['eye', ['mắt', 'nhìn mờ', 'cận thị', ' eye', 'vision', 'blurry', 'ophthalm']],
  ['derma', ['da liễu', ' da ', 'ngứa', 'mụn', 'nổi mẩn', 'dermatolog', ' skin', 'itch', 'rash', 'acne']],
  ['pedia', ['nhi khoa', ' nhi ', 'trẻ em', 'con tôi', 'cháu tôi', 'em bé', 'pediatric', 'paediatric', ' child', ' kid', 'baby', 'my son', 'my daughter']],
  ['general', ['nội tổng quát', 'tổng quát', ' nội ', 'sốt', ' ho ', 'cảm cúm', 'đau bụng', 'đau đầu', 'chóng mặt', 'mệt', 'general', 'fever', 'cough', ' flu', 'stomach', 'headache', 'dizzy', 'tired']],
];
const EN_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
function parseUtter(raw, base = new Date()) {
  const t = ' ' + raw.toLowerCase().normalize('NFC').replace(/[.,!?;“”"]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const r = { intent: null, spec: null, date: null, time: null, part: null };
  if (/hủy|huỷ|cancel/.test(t)) r.intent = 'cancel';
  else if ((/ xem |kiểm tra|tra cứu|lịch hẹn của|khi nào/.test(t) && !/đặt/.test(t)) || (/ (show|view|list) | check my | see my | my appointment|when is/.test(t) && !/ book|see a doctor|visit|check-?up/.test(t))) r.intent = 'list';
  else if (/đặt|khám|hẹn|gặp bác sĩ|đau|sốt| ho |mệt|ngứa| bị | book|appointment|see a doctor|visit|check-?up|pain|fever|cough|sick|itch|rash/.test(t)) r.intent = 'book';
  for (const [id, kws] of SPEC_KW) if (kws.some(k => t.includes(k))) { r.spec = id; break; }
  if (!r.intent && r.spec) r.intent = 'book'; // naming a specialty ("Dentist on Saturday") means booking
  const dayK = n => dkey(addDays(n, base));
  const weekday = wd => dayK((wd - base.getDay() + 7) % 7 || 7);
  if (/hôm nay| nay | today /.test(t)) r.date = dayK(0);
  else if (/ngày mốt|ngày kia| mốt |day after tomorrow/.test(t)) r.date = dayK(2);
  else if (/ mai | tomorrow /.test(t)) r.date = dayK(1);
  else {
    const m = t.match(/thứ (hai|ba|tư|năm|sáu|bảy|[2-7])|chủ nhật/);
    const en = EN_DAYS.findIndex(d => t.includes(d));
    if (m) {
      const map = { hai: 1, ba: 2, 'tư': 3, 'năm': 4, 'sáu': 5, 'bảy': 6 };
      r.date = weekday(m[0] === 'chủ nhật' ? 0 : (map[m[1]] ?? (+m[1] - 1)));
    } else if (en >= 0) r.date = weekday(en);
    else {
      const m2 = t.match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
      if (m2) { const d = new Date(base.getFullYear(), +m2[2] - 1, +m2[1]); if (dkey(d) < dkey(base)) d.setFullYear(d.getFullYear() + 1); r.date = dkey(d); }
    }
  }
  if (/sáng|morning/.test(t)) r.part = 'am'; else if (/chiều|tối|afternoon|evening|tonight/.test(t)) r.part = 'pm';
  const iv = S.settings.interval;
  const setTime = (h, m) => { if (h < 24 && m < 60) r.time = hhmm(h * 60 + Math.floor(m / iv) * iv); };
  const tm = t.match(/(\d{1,2})\s*(?:giờ|h(?=\d|\s)|:)\s*(\d{1,2})?(\s*rưỡi)?/);
  // English: "9am", "2:30 pm", "at 9", "half past 9"
  const ap = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m|p\.m)\b/) || t.match(/ at (\d{1,2})(?::(\d{2}))?(?!\s*\/)\b/);
  const half = t.match(/half past (\d{1,2})/);
  if (ap && !tm?.[0].includes('giờ')) {
    let h = +ap[1]; const m = +ap[2] || 0, pm = /^p/.test(ap[3] || '');
    if (pm && h < 12) h += 12; else if (/^a/.test(ap[3] || '') && h === 12) h = 0;
    else if (!ap[3] && (r.part === 'pm' && h < 12 || !r.part && h >= 1 && h <= 5)) h += 12;
    setTime(h, m);
  } else if (half) {
    let h = +half[1]; if (r.part === 'pm' && h < 12 || !r.part && h >= 1 && h <= 5) h += 12;
    setTime(h, 30);
  } else if (tm) {
    let h = +tm[1]; const m = tm[3] ? 30 : (+tm[2] || 0);
    if (r.part === 'pm' && h < 12) h += 12; else if (!r.part && h >= 1 && h <= 5) h += 12;
    setTime(h, m);
  }
  return r;
}
/* Best free slots for {spec, date?, time?, part?}: preferred day first, then the next 6 days. */
function findSlots(ctx, pid = 'p1', limit = 1) {
  const docs = DOCTORS.filter(d => (!ctx.spec || d.spec === ctx.spec) && bookable(d.id));
  const start = ctx.date && ctx.date >= today() ? ctx.date : today();
  for (let i = 0; i < 7; i++) {
    const date = dkey(addDays(i, fromKey(start)));
    const found = [];
    for (const d of docs) for (const t of daySlots()) {
      if (ctx.part === 'am' && toMin(t) >= 720) continue;
      if (ctx.part === 'pm' && toMin(t) < 720) continue;
      if (slotState(d.id, date, t, null, pid) !== 'free') continue;
      const score = (ctx.time ? Math.abs(toMin(t) - toMin(ctx.time)) : toMin(t)) * 10 - d.rating;
      found.push({ doctorId: d.id, date, time: t, score, exact: !!ctx.time && t === ctx.time });
    }
    if (found.length) {
      found.sort((a, b) => a.score - b.score);
      const seen = new Set(); // one suggestion per time, best-rated doctor
      return found.filter(f => !seen.has(f.time) && seen.add(f.time)).slice(0, limit);
    }
  }
  return [];
}

/* ---------- TTS / STT ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function speak(text, on = true) {
  if (!on || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = SPEECH_LANG; u.rate = 0.95;
  const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(LANG));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/* ---------- visual QR (decorative: encodes nothing, deterministic per seed) ---------- */
function qrSvg(seed, label = t('Mã QR check-in')) {
  const N = 25; let s = hash(seed); let d = '';
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const f = [[0, 0], [N - 7, 0], [0, N - 7]].find(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
    let on;
    if (f) { const dx = x - f[0], dy = y - f[1]; on = dx >= 0 && dy >= 0 && dx <= 6 && dy <= 6 && (Math.max(Math.abs(dx - 3), Math.abs(dy - 3)) !== 2); }
    else on = rnd() < 0.5;
    if (on) d += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg class="qr-svg" viewBox="-1 -1 ${N + 2} ${N + 2}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><path d="${d}" fill="#0F172A"/></svg>`;
}

/* ---------- toast ---------- */
function toastIn(root, title, body = '', icon = 'bell', tone = '') {
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast ' + tone;
  el.innerHTML = `<span class="ic">${I[icon] || I.bell}</span><div><b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ''}</div>`;
  root.appendChild(el);
  while (root.children.length > 2) root.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3800);
}

/* ---------- self-test: open any demo page with #selftest ---------- */
function icSelfTest() {
  const keep = S; save.off = true; S = icSeed();
  const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); };
  try {
    const d2 = dkey(addDays(2));
    ok(slotState('d1', d2, '09:30') === 'conflict', 'same time, other doctor = conflict');
    ok(slotState('d1', d2, '09:00') !== 'conflict', '30 min apart is allowed');
    ok(slotState('d3', d2, '09:30') === 'mine', 'own appointment');
    ok(book({ doctorId: 'd1', date: d2, time: '09:30' }).conflict, 'book() blocks conflicts');
    ok(slotState('d1', dkey(addDays(-1)), '09:00') === 'past', 'past day');
    const p = parseUtter('Đặt lịch khám tim mạch sáng mai');
    ok(p.intent === 'book' && p.spec === 'cardio' && p.part === 'am' && p.date === dkey(addDays(1)), 'parse book');
    const q = parseUtter('Khám răng thứ bảy lúc 9 giờ rưỡi');
    ok(q.spec === 'dental' && q.time === '09:30' && fromKey(q.date).getDay() === 6, 'parse weekday + time');
    ok(parseUtter('2 giờ chiều mai').time === '14:00', 'parse pm');
    ok(parseUtter('thứ 2 hôm nay').time === null, 'thứ 2 is not a time');
    ok(parseUtter('Hủy lịch hẹn sắp tới').intent === 'cancel', 'parse cancel');
    ok(parseUtter('Xem lịch hẹn của tôi').intent === 'list', 'parse list');
    const e = parseUtter('Book a cardiology visit tomorrow morning');
    ok(e.intent === 'book' && e.spec === 'cardio' && e.part === 'am' && e.date === dkey(addDays(1)), 'parse English booking');
    const e2 = parseUtter('Dentist on Saturday at 9:30');
    ok(e2.spec === 'dental' && e2.time === '09:30' && fromKey(e2.date).getDay() === 6, 'parse English weekday + time');
    ok(parseUtter('2pm tomorrow').time === '14:00', 'parse English pm');
    ok(parseUtter('Cancel my next appointment').intent === 'cancel', 'parse English cancel');
    ok(parseUtter('Show my appointments').intent === 'list', 'parse English list');
    ok(parseUtter('a good time for my eye check').spec === 'eye', '"time" does not mean cardiology');
    ok(parseUtter('I want to see a doctor for my skin rash').intent === 'book', '"see a doctor" is a booking');
    ok(parseUtter('Eye check tomorrow at 10:00').intent === 'book', '"eye check" is a booking');
    ok(parseUtter('Dentist on Saturday at 9:30').intent === 'book', 'a specialty alone means booking');
    ok(parseUtter('Check my appointments').intent === 'list', 'parse English check my');
    ok(checkIn(findByCode('IC-2580')).err === 'expired', 'yesterday = expired');
    ok(checkIn(findByCode('IC-2519')).err === 'wrong_day', 'future day refused');
    ok(checkIn(findByCode('IC-2598')).err === 'cancelled', 'cancelled refused');
    ok(checkIn(findByCode('IC-2602')).err === 'already', 'already checked in');
    const a = { ...findByCode('IC-2604'), id: 'tmp', code: 'IC-TMP', time: hhmm(Math.min(nowMin() + 120, 1439)) };
    S.appts.push(a);
    if (nowMin() + 120 < 1440) ok(checkIn(a).err === 'early', '2h early refused for QR');
    ok(checkIn(a, { manual: true }).ok, 'staff may override early');
    ok(findSlots({ spec: 'cardio' }).length === 1, 'findSlots returns a slot');
    console.log('%cICare selftest: all checks passed', 'color:#16A34A;font-weight:bold');
  } finally { S = keep; save.off = false; }
}
if (location.hash === '#selftest') addEventListener('load', icSelfTest);
