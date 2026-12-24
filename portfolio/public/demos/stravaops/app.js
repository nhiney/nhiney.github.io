'use strict';
/* StravaOps demo — the public site (strava-ops.vercel.app), strava.com with the StravaOps Sync extension card,
   and the /operations admin console. Layout and copy follow the real app: public copy comes from copy.js
   (dictionaries.ts); strings the real components hard-code stay as they are (Vietnamese on the public pages,
   English in the admin console). Data and the scoring engine live in shared.js. */

Object.assign(EN, {
  // page shell + guide panel (demo-only)
  'StravaOps — Demo tương tác bảng xếp hạng CLB': 'StravaOps — Interactive club leaderboard demo',
  'Bản demo tương tác của StravaOps: bảng xếp hạng tuần, chấm ĐẠT/TRƯỢT theo luật cấu hình được, extension đồng bộ Strava, tường phạt và trang vận hành.': 'Interactive StravaOps demo: weekly leaderboard, PASS/FAIL scoring from configurable rules, the Strava sync extension, the penalty wall and the operations console.',
  'Kịch bản demo': 'Demo scenarios', 'Cửa sổ trình duyệt mô phỏng': 'Simulated browser window', 'Tab trình duyệt': 'Browser tabs',
  'Case study StravaOps': 'StravaOps case study', 'Bản dựng lại tương tác · Next.js & Chrome extension': 'Interactive rebuild · Next.js & Chrome extension',
  'Giao diện và chữ theo đúng app thật; người, CLB và số liệu là dữ liệu mẫu, chỉ lưu trên trình duyệt này.': 'Layout and copy follow the real app; people, club and numbers are sample data, stored only in this browser.',
  'Xem dưới vai trò': 'View as', 'Vai trò': 'Role', 'Khách': 'Guest', 'Thành viên': 'Member', 'Quản trị': 'Admin',
  'Xem trang công khai như khách chưa kết nối Strava. Có thể vẫy chào để thả cảm xúc.': 'Browsing the public site as a visitor without Strava. You can wave hello to react.',
  'Đã kết nối Strava với tên Nguyễn Thị Yến Nhi, thành viên Morning Pace Club.': 'Connected to Strava as Nguyễn Thị Yến Nhi, a Morning Pace Club member.',
  'Trang /operations, đăng nhập bằng ADMIN_TOKEN (token mẫu).': 'The /operations console, signed in with an ADMIN_TOKEN (sample token).',
  '{n}/{total} đã thử': '{n}/{total} tried', ' (đã thử)': ' (tried)', 'Đặt lại dữ liệu': 'Reset data', 'Đóng': 'Close',
  'Hướng dẫn, {n}/{total} kịch bản đã thử': 'Guide, {n}/{total} scenarios tried', 'Chạm vào một kịch bản để đi thẳng tới màn hình đó.': 'Tap a scenario to jump straight to that screen.',
  'Hoàn thành: {label}': 'Done: {label}', '{n}/{total} kịch bản đã thử': '{n}/{total} scenarios tried',
  'Đã đặt lại dữ liệu demo': 'Demo data reset', 'Mọi thao tác trước đó đã được xóa.': 'Everything you did before was cleared.',
  'Liên kết ngoài bị tắt trong demo': 'External links are off in the demo',
  // scenarios
  'Xem trang chủ tuần này': 'See this week on the home page', 'Top 3, telemetry và nhóm đang đuổi hạng 4–10': 'Top 3, telemetry and the chase for ranks 4–10',
  'Xem bảng xếp hạng, lùi về tuần trước': 'Open the leaderboard, go back a week', 'Tuần đang chạy hiện vòng LIVE, tuần đã chốt hiện ĐẠT/TRƯỢT': 'The running week shows a LIVE ring, closed weeks show PASS/FAIL',
  'Lọc tuần trên trang vận động viên': 'Filter weeks on an athlete page', 'Tất cả / ĐẠT / TRƯỢT, bấm một tuần để xem hoạt động': 'All / PASS / FAIL, pick a week to see its activities',
  'Đọc luật chơi': 'Read the rules', 'Bộ luật đang áp dụng: 4 ngày active, mỗi ngày từ 30 phút': 'Active rule set: 4 active days, 30+ minutes each',
  'Xem tường phạt và mở QR': 'Open the penalty wall and a QR', 'Khoản đang chờ, quỹ đã thu và chờ thu': 'Pending items, collected and outstanding pool',
  'Xem tích luỹ cả đội': 'See team-wide progress', 'Bấm tab đổi chỉ số, bấm tên để ẩn/hiện đường': 'Switch the metric tab, click a name to hide or show a line',
  'Vẫy chào và thả cảm xúc': 'Wave hello and react', 'Khách nhập tên và số điện thoại một lần, sau đó thả cảm xúc': 'A visitor enters a name and phone once, then reacts',
  'Kết nối Strava bằng OAuth': 'Connect Strava with OAuth', 'Từ trang /connect, cấp quyền đọc rồi về trang cảm ơn': 'From /connect, grant read access, land on the thank-you page',
  'Bấm "Sync ngay" trên trang cá nhân': 'Press "Sync ngay" on your own page', 'Hoạt động mới từ Strava đủ ngày thứ 4 thì tuần thành ĐẠT': 'A new Strava activity adds the 4th active day and the week passes',
  'Đồng bộ bằng Chrome extension': 'Sync with the Chrome extension', 'Thẻ StravaOps Sync trên strava.com, phím tắt Cmd/Ctrl + Shift + O': 'The StravaOps Sync card on strava.com, shortcut Cmd/Ctrl + Shift + O',
  'Recompute tuần vừa kết thúc': 'Recompute the week that just ended', 'Tuần TRƯỢT sinh khoản phạt, chạy lại không tạo trùng': 'FAIL weeks open a penalty, a re-run creates no duplicates',
  'Đánh dấu đã đóng phạt': 'Mark a penalty paid', 'Mark paid, Cancel hoặc Revert; khoản đã đóng ẩn khỏi tường phạt': 'Mark paid, Cancel or Revert; paid items leave the public wall',
  'Phát hành bộ luật mới': 'Publish a new rule set', 'Sửa JSON rồi Publish; khoản phạt cũ giữ bản luật cũ': 'Edit the JSON and publish; old penalties keep their snapshot',
  'Tạo API key cho extension': 'Create an API key for the extension', 'Key chỉ hiện một lần, sau đó chỉ còn tiền tố': 'The key is shown once, then only its prefix remains',
  'Tạo báo cáo tuần': 'Generate the weekly report', 'Bài đăng tổng kết tuần, sao chép một chạm': 'The weekly summary post, copied in one tap',
  // seasonal badge (app/_lib/seasonal/themes.ts, December)
  'Tháng 12 · Về đích': 'December · Final stride',
});

/* ---------- UI state (not persisted) ---------- */
const ROLES = [['guest', t('Khách')], ['member', t('Thành viên')], ['admin', t('Quản trị')]];
const ROLE_DESC = { guest: t('Xem trang công khai như khách chưa kết nối Strava. Có thể vẫy chào để thả cảm xúc.'), member: t('Đã kết nối Strava với tên Nguyễn Thị Yến Nhi, thành viên Morning Pace Club.'), admin: t('Trang /operations, đăng nhập bằng ADMIN_TOKEN (token mẫu).') };
const TASKS = [
  { id: 'home', role: 'guest', label: t('Xem trang chủ tuần này'), note: t('Top 3, telemetry và nhóm đang đuổi hạng 4–10') },
  { id: 'lb', role: 'guest', label: t('Xem bảng xếp hạng, lùi về tuần trước'), note: t('Tuần đang chạy hiện vòng LIVE, tuần đã chốt hiện ĐẠT/TRƯỢT') },
  { id: 'ath', role: 'guest', label: t('Lọc tuần trên trang vận động viên'), note: t('Tất cả / ĐẠT / TRƯỢT, bấm một tuần để xem hoạt động') },
  { id: 'rules', role: 'guest', label: t('Đọc luật chơi'), note: t('Bộ luật đang áp dụng: 4 ngày active, mỗi ngày từ 30 phút') },
  { id: 'wall', role: 'guest', label: t('Xem tường phạt và mở QR'), note: t('Khoản đang chờ, quỹ đã thu và chờ thu') },
  { id: 'stats', role: 'guest', label: t('Xem tích luỹ cả đội'), note: t('Bấm tab đổi chỉ số, bấm tên để ẩn/hiện đường') },
  { id: 'wave', role: 'guest', label: t('Vẫy chào và thả cảm xúc'), note: t('Khách nhập tên và số điện thoại một lần, sau đó thả cảm xúc') },
  { id: 'connect', role: 'member', label: t('Kết nối Strava bằng OAuth'), note: t('Từ trang /connect, cấp quyền đọc rồi về trang cảm ơn') },
  { id: 'sync', role: 'member', label: t('Bấm "Sync ngay" trên trang cá nhân'), note: t('Hoạt động mới từ Strava đủ ngày thứ 4 thì tuần thành ĐẠT') },
  { id: 'ext', role: 'member', label: t('Đồng bộ bằng Chrome extension'), note: t('Thẻ StravaOps Sync trên strava.com, phím tắt Cmd/Ctrl + Shift + O') },
  { id: 'recompute', role: 'admin', label: t('Recompute tuần vừa kết thúc'), note: t('Tuần TRƯỢT sinh khoản phạt, chạy lại không tạo trùng') },
  { id: 'paid', role: 'admin', label: t('Đánh dấu đã đóng phạt'), note: t('Mark paid, Cancel hoặc Revert; khoản đã đóng ẩn khỏi tường phạt') },
  { id: 'rule', role: 'admin', label: t('Phát hành bộ luật mới'), note: t('Sửa JSON rồi Publish; khoản phạt cũ giữ bản luật cũ') },
  { id: 'key', role: 'admin', label: t('Tạo API key cho extension'), note: t('Key chỉ hiện một lần, sau đó chỉ còn tiền tố') },
  { id: 'report', role: 'admin', label: t('Tạo báo cáo tuần'), note: t('Bài đăng tổng kết tuần, sao chép một chạm') },
];
const isMobile = () => matchMedia('(max-width: 860px)').matches;
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* fine */ } } };
let role = new URLSearchParams(location.search).get('role') || ss.get('stravaops-role') || 'guest';
if (!ROLES.some(r => r[0] === role)) role = 'guest';
const homeRoute = r => (r === 'admin' ? { s: 'ops', v: 'overview' } : { s: 'home' });
let route = homeRoute(role);
let theme = (() => { try { return localStorage.getItem('stravaops-demo-theme') || 'dark'; } catch { return 'dark'; } })();
let opsToken = ss.get('stravaops-demo-ops'); // the console keeps ADMIN_TOKEN in localStorage; the demo keeps a sample one per tab
const OPS_SAMPLE_TOKEN = 'demo_admin_4f1c9a7e2b8d60c3e5a1';
let athFilter = 'all', openQr = new Set(), metric = 'km', hidden = new Set(), syncBtn = { kind: 'idle' }, pendingTap = null;
let ext = { open: true, busy: false, log: [], toasts: [] };
let ops = { penTab: 'pending', newKey: null, editor: null, editorMsg: '', rec: null, recWeek: null, report: null, reportWeek: null, rosterSel: null, rosterQ: '', rosterMsg: '', qrLast: null, sync: null, settingsMsg: '' };
const doneCount = () => TASKS.filter(x => S.done[x.id]).length;
const teamName = () => S.teamName || TEAM.name;

function go(r) { route = r; render(true); }
function switchRole(r, rt) {
  role = r; ss.set('stravaops-role', r);
  const u = new URL(location.href); u.searchParams.set('role', r); history.replaceState(null, '', u.href);
  if (r === 'admin' && !opsToken) { opsToken = OPS_SAMPLE_TOKEN; ss.set('stravaops-demo-ops', opsToken); }
  route = rt || homeRoute(r); syncBtn = { kind: 'idle' };
  closeModal(); render(true);
}
const toast = (title, body = '') => {
  const root = $('#toasts'), el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<div><b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ''}</div>`;
  root.appendChild(el); while (root.children.length > 2) root.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3800);
};
window.onDone = id => { if (isMobile()) { const task = TASKS.find(x => x.id === id); setTimeout(() => toast(t('Hoàn thành: {label}', { label: task.label }), t('{n}/{total} kịch bản đã thử', { n: doneCount(), total: TASKS.length })), 300); } };

/* ---------- icons (heroicons outline, as in SiteHeader) ---------- */
const svg = (b, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
const I = {
  home: svg('<path d="m2.25 12 8.954-8.955a1.126 1.126 0 0 1 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/>'),
  trophy: svg('<path d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0"/>'),
  chart: svg('<path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"/>'),
  book: svg('<path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"/>'),
  warn: svg('<path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>'),
  link: svg('<path d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"/>'),
  hand: svg('<path d="M10.05 4.575a1.575 1.575 0 1 0-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m-3.15 0 .075 5.925m3.075.75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0-3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712-1.538l1.732-1.732a5.25 5.25 0 0 0 1.538-3.712l.003-2.024a.668.668 0 0 1 .198-.471 1.575 1.575 0 1 0-2.228-2.228 3.818 3.818 0 0 0-1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15m.002 0h-.002"/>'),
  sun: svg('<path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/>'),
  moon: svg('<path d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/>'),
  arrow: svg('<path d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"/>'),
  info: svg('<path d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"/>'),
  chevL: svg('<path d="M15.75 19.5 8.25 12l7.5-7.5"/>'),
  chevR: svg('<path d="m8.25 4.5 7.5 7.5-7.5 7.5"/>'),
  check: svg('<path d="m4.5 12.75 6 6 9-13.5"/>'),
  refresh: svg('<path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>'),
  help: svg('<path d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"/>'),
};
// StatusPill icons (app/_components/StatusPill.tsx)
const PILL_IC = {
  pass: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.4l2.6 2.6L9.5 3.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fail: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  pending: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="4.5" stroke="currentColor" stroke-width="1.4"/><path d="M6 3.6V6l1.6 1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
};

/* ---------- shared components (ports of app/_components) ---------- */
const fmtH = sec => { const m = Math.floor(sec / 60), h = Math.floor(m / 60), r = m % 60; return h === 0 ? `${r}'` : r === 0 ? `${h}h` : `${h}h ${r}'`; }; // leaderboard fmtHours
const fmtHrs = sec => { const h = sec / 3600; return h >= 10 ? h.toFixed(0) : h.toFixed(1); }; // athlete formatHours
const vnd = n => new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n); // penalties formatMoney
const amt = (n, cur = 'VND') => `${n.toLocaleString('en-US')} ${cur}`; // PenaltyCard / rules: toLocaleString() on the server
const viDate = k => { const d = D(k); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`; }; // toLocaleDateString('vi-VN')
const uid = id => (hash('athlete:' + id) >>> 0).toString(16).padStart(8, '0');
const avatar = (m, size = 'md') => `<span class="av av-${size}" aria-hidden="true">${esc(initials(m.name))}</span>`;
const pill = (st, size = 'sm') => `<span class="sp sp-${size} ${st}">${PILL_IC[st]}${esc(tk('status.' + st))}</span>`;
const streakBadge = n => n <= 0 ? '' : `<span class="stk ${n >= 4 ? 'fire' : ''}"><span aria-hidden="true">${n >= 4 ? '🔥' : '✦'}</span><b>${n}</b><span class="u">wk</span></span>`;
const sportIcons = list => { const u = [...new Set(list)]; return u.length ? `<span class="spi">${u.slice(0, 3).map(s => `<span title="${esc(s)}" aria-label="${esc(s)}">${sportIcon(s)}</span>`).join('')}${u.length > 3 ? `<span class="more">+${u.length - 3}</span>` : ''}</span>` : '<span class="spi muted">—</span>'; };
/** WeekProgress: ring + LIVE / DONE / FAIL label (app/_components/WeekProgress.tsx). */
function ring(valid, target, mode = 'live', size = 32, hideCount = false) {
  const tg = Math.max(target, 1), ratio = Math.min(Math.max(valid, 0) / tg, 1), r = (size - 6) / 2, c = 2 * Math.PI * r, reached = valid >= tg;
  const st = reached ? 'reached' : mode === 'final' ? 'failed' : 'live';
  const mid = reached ? `<svg class="wp-c ok" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.4l2.6 2.6L9.5 3.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : st === 'failed' ? `<svg class="wp-c bad" viewBox="0 0 12 12" fill="none"><path d="M3 3l6 6M9 3L3 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
    : hideCount ? '' : `<span class="wp-n"><b>${valid}</b>/${tg}</span>`;
  return `<span class="wp ${st}" role="img" aria-label="${valid}/${tg} · ${reached ? 'DONE' : st === 'failed' ? 'FAIL' : 'LIVE'}"><span class="wp-r" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="wp-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="wp-fg" stroke-dasharray="${c * ratio} ${c - c * ratio}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>${mid}</span><span class="wp-l"><i></i>${reached ? 'DONE' : st === 'failed' ? 'FAIL' : 'LIVE'}</span></span>`;
}
const weekNo = mon => isoWeek(mon).w;
const weekYear = mon => isoWeek(mon).y;
const flair = (km, sport) => sport === 'Swim' && km >= 1.5 ? '🐟' : km >= 42 ? '🎆' : km >= 21 ? '🎇' : km >= 10 ? '⭐' : km >= 5 ? '✨' : ''; // activityFlair
const REACT_DEF = [['fire', '🔥'], ['heart', '❤️'], ['muscle', '💪'], ['rocket', '🚀'], ['clap', '👏'], ['goat', '🐐']];
const viewer = () => role === 'member' ? { kind: 'athlete', key: 'me' } : S.guest ? { kind: 'guest', key: 'guest', name: S.guest.name } : null;

/* ---------- public site: header ---------- */
const NAV = [['home', 'nav.home', 'home'], ['lb', 'nav.leaderboard', 'trophy'], ['stats', 'nav.stats', 'chart'], ['rules', 'nav.rules', 'book'], ['wall', 'nav.penalties', 'warn']];
function siteHeader() {
  const cur = route.s === 'ath' ? 'lb' : route.s;
  const g = role === 'guest' ? (S.guest
    ? `<button class="wave on" data-act="guestOpen" aria-haspopup="dialog" aria-label="${esc(S.guest.name)} · ${tk('guest.headerLoggedIn')}" title="${tk('guest.headerLoggedIn')}">${I.hand}<span class="hl">${esc(S.guest.name)}</span></button>`
    : `<button class="wave" data-act="guestOpen" aria-haspopup="dialog" aria-label="${tk('reaction.waveHint')}" title="${tk('reaction.waveHint')}">${I.hand}<span class="hl">${tk('reaction.waveCta')}</span></button>`) : '';
  return `<header class="hd"><div class="hd-in">
    <button class="logo" data-act="nav" data-arg="home" aria-label="StravaOps"><img src="assets/${theme === 'light' ? 'logo-light' : 'logo'}.svg" alt="" width="158" height="35"></button>
    <nav class="nav" aria-label="Primary">${NAV.map(([k, key]) => `<button class="np ${cur === k ? 'on' : ''}" data-act="nav" data-arg="${k}" ${cur === k ? 'aria-current="page"' : ''}>${tk(key)}</button>`).join('')}</nav>
    <div class="hd-r">${g}
      <button class="conn" data-act="nav" data-arg="connect" aria-label="${tk('nav.connectStrava')}">${I.link}<span class="hl">${tk('nav.connectStrava')}</span></button>
      <div class="loc" role="group" aria-label="${tk('locale.label')}">${['vi', 'en'].map(l => `<button data-lang="${l}" aria-pressed="${LANG === l}" title="${tk('locale.' + l)}">${tk(l === 'vi' ? 'locale.shortVi' : 'locale.shortEn')}</button>`).join('')}</div>
      <button class="thm" data-act="theme" aria-label="${tk(theme === 'dark' ? 'theme.switchToLight' : 'theme.switchToDark')}">${theme === 'dark' ? I.sun : I.moon}</button>
    </div></div></header>`;
}
const mobileTabs = () => { const cur = route.s === 'ath' ? 'lb' : route.s; return `<nav class="mtabs" aria-label="Primary"><ul>${NAV.map(([k, key, ic]) => `<li><button class="${cur === k ? 'on' : ''}" data-act="nav" data-arg="${k}" ${cur === k ? 'aria-current="page"' : ''}>${I[ic]}<span>${tk(key)}</span></button></li>`).join('')}</ul></nav>`; };
const page = body => `${siteHeader()}<main class="pg">${body}</main>${mobileTabs()}`;

/* ---------- home (app/page.tsx) ---------- */
function vHome() {
  const C = curMon(), rows = leaderboard(C), passers = rows.filter(r => r.s.status === 'pass').length;
  const eqKm = rows.reduce((x, r) => x + r.eq, 0) / 1000, longest = rows.reduce((x, r) => Math.max(x, r.streak), 0);
  const sub = tk('home.heroSubtitle'), cut = sub.indexOf(',') + 1, top = rows.slice(0, 3), rest = rows.slice(3, 10);
  const cell = (label, val, unit, tone) => `<div class="tm-c"><p class="tm-l ${tone}">${label}</p><p class="tm-v">${val}<span>${unit}</span></p></div>`;
  const podium = (r, i) => `<li><button class="pod p${i + 1}" data-act="ath" data-arg="${r.m.id}"><span class="medal">#${i + 1}</span>
      <span class="pod-who">${avatar(r.m, 'lg')}<span class="grow"><span class="pod-k">${tk(['podium.champion', 'podium.runnerUp', 'podium.bronze'][i])}</span><span class="pod-n ell">${esc(r.m.name)}</span>${streakBadge(r.streak)}</span></span>
      <span class="pod-v"><b>${r.valid}</b><span>/${(r.eq / 1000).toFixed(1)} km eq</span></span></button></li>`;
  return page(`<section class="wrap hero">
    <div class="hero-top"><p class="kick gold">${esc(teamName())} · ${tk('home.weekShort')} ${weekNo(C)}, ${weekYear(C)} · v1.3.43</p><span class="season">${t('Tháng 12 · Về đích')}</span></div>
    <div class="hero-copy"><h1>${tk('home.heroTitle')}<br><span class="t1">${sub.slice(0, cut)}</span> <span class="t2">${sub.slice(cut).trim()}</span></h1>
      <p class="hero-d">${tk('home.heroDescPre')} <b class="o">${tk('home.heroDescWeeks')}</b> ${tk('home.heroDescMid')} <b class="r">${tk('home.heroDescQR')}</b>.</p>
      <div class="ctas"><button class="cta1" data-act="nav" data-arg="lb">${tk('home.leaderboardCta').replace(/\s*→$/, '')}${I.arrow}</button><button class="cta2" data-act="nav" data-arg="rules">${tk('home.rulesCta')}</button></div></div>
    <div class="tm">${cell(tk('home.statsAthletesPassed'), `${passers}/${rows.length}`, '', 'fire')}${cell(tk('home.statsTotalKm'), eqKm.toFixed(1), 'km', 'gold')}${cell(tk('home.statsLongestStreak'), longest, 'wk', 'aqua')}</div>
  </section>
  ${rows.length ? `<section class="wrap"><ol class="podium">${top.map(podium).join('')}</ol></section>` : `<section class="wrap"><p class="empty">${tk('home.noAthletes')}</p></section>`}
  ${rest.length ? `<section class="wrap chase"><h2 class="kick">${tk('home.chaseTitle')}</h2><ol class="chase-l glass">${rest.map((r, i) => `<li><span class="cr">#${i + 4}</span>${avatar(r.m, 'md')}<span class="grow cn"><button class="lnk ell" data-act="ath" data-arg="${r.m.id}">${esc(r.m.name)}</button>${streakBadge(r.streak)}</span><span class="cv"><b>${r.valid}</b>/${(r.eq / 1000).toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 1 })} km</span>${pill(r.status)}</li>`).join('')}</ol></section>` : ''}`);
}

/* ---------- leaderboard (app/leaderboard/page.tsx) ---------- */
function vLeaderboard() {
  const C = curMon(), mon = route.mon || C, rows = leaderboard(mon), isCur = mon === C, tg = active().minValidActivitiesPerWeek;
  const prev = addD(mon, -7), next = addD(mon, 7);
  const right = r => isCur ? ring(r.valid, tg, 'live') : r.s.status === 'fail' ? ring(r.valid, tg, 'final') : pill(r.s.status);
  const note = (r, i) => { const a = rows[i - 1], gap = a && a.valid > r.valid ? a.valid - r.valid : 0; return gap > 0 ? `<p class="note">${esc(tk('leaderboard.needMore', { gap, name: a.m.name }))}</p>` : i === 0 ? `<p class="note fire">${tk('leaderboard.rankOne')}</p>` : ''; };
  return page(`<div class="strip"><div class="wrap">
      <p class="kick aqua">${esc(teamName())}</p>
      <h1 class="h1">${tk('leaderboard.title')} — ${tk('leaderboard.weekLabel')} ${weekNo(mon)}, ${weekYear(mon)}</h1>
      <p class="sub mono">${mon} → ${addD(mon, 6)} · ${rows.length} ${tk('leaderboard.athleteCount')}</p>
      <div class="wk-nav"><button class="gbtn" data-act="week" data-arg="${prev}">← ${wLabel(prev)}</button>${isCur ? '' : `<button class="gbtn" data-act="week" data-arg="${C}">${tk('leaderboard.thisWeek')}</button>`}<button class="gbtn" data-act="week" data-arg="${next}">${wLabel(next)} →</button></div>
    </div></div>
    <section class="wrap"><div class="lbt glass">
      <div class="lbt-h" aria-hidden="true"><span>#</span><span></span><span class="l">${tk('leaderboard.colAthlete')}</span><span>${tk('leaderboard.colSports')}</span><span>${tk('leaderboard.colActs')}</span><span>${tk('leaderboard.colKm')}</span><span>${tk('leaderboard.colTime')}</span><span>${tk('leaderboard.colStreak')}</span><span>${tk('leaderboard.colAchievement')}<small>${tk('leaderboard.colAchievementSub')}</small></span></div>
      ${rows.length ? `<ol>${rows.map((r, i) => `<li class="lbr r${i < 3 ? i + 1 : ''}">
        <div class="lbm"><span class="rk-b">${i + 1}</span>${avatar(r.m, 'md')}<div class="grow"><div class="lbm-t"><div class="grow"><button class="lnk ell" data-act="ath" data-arg="${r.m.id}">${esc(r.m.name)}</button>${note(r, i)}</div>${isCur ? ring(r.valid, tg, 'live', 24) : r.s.status === 'fail' ? ring(r.valid, tg, 'final', 24) : pill(r.s.status)}</div>
          <div class="chips"><span class="chip">${sportIcons(r.sports)}</span><span class="chip"><b>${r.acts}</b> hoạt động</span><span class="chip"><b>${km(r.dist)}</b> km</span><span class="chip"><b>${fmtH(r.mov)}</b></span></div></div></div>
        <span class="lbd rk">#${i + 1}</span><span class="lbd">${avatar(r.m, 'md')}</span>
        <div class="lbd nm"><div class="nm-t"><button class="lnk ell" data-act="ath" data-arg="${r.m.id}">${esc(r.m.name)}</button>${streakBadge(r.streak)}</div>${note(r, i)}</div>
        <span class="lbd c">${sportIcons(r.sports)}</span><span class="lbd c mono"><b>${r.acts}</b></span><span class="lbd c mono">${km(r.dist)}<small>km</small></span><span class="lbd c mono">${fmtH(r.mov)}</span>
        <span class="lbd c">${right(r)}</span><span class="lbd c mono"><b>${km(r.dist)}</b><small>${tk('leaderboard.colAchievementSub')}</small></span></li>`).join('')}</ol>` : `<p class="empty">${tk('leaderboard.noAthletes')}</p>`}
    </div></section>`);
}

/* ---------- athlete (app/athlete/[strvId]/page.tsx) ---------- */
function reactionBar(a, isSelf) {
  const v = viewer(), c = S.rx[a.id] || {}, mine = (S.mine[v?.key] || {})[a.id] || [], total = Object.values(c).reduce((x, n) => x + n, 0);
  const canReact = !isSelf, needs = canReact && !v;
  return `<div class="rx">${REACT_DEF.map(([k, e]) => { const n = c[k] || 0, on = mine.includes(k), label = tk('reaction.label.' + k);
    return `<button class="rxb ${on ? 'on' : ''}" data-act="react" data-arg="${a.id}|${k}" ${canReact ? '' : 'disabled'} aria-pressed="${on}" aria-label="${esc(label)} — ${n}" title="${esc(!canReact ? tk('reaction.selfHint') : needs ? tk('reaction.waveHint') : label)}"><span aria-hidden="true">${e}</span>${n > 0 ? `<span>${n}</span>` : ''}</button>`; }).join('')}
    ${total > 0 ? `<span class="rx-t">· ${total}</span>` : ''}${needs ? `<button class="rx-w" data-act="guestOpen">👋 ${tk('reaction.waveCta')}</button>` : v?.kind === 'guest' ? `<span class="rx-t">· 👋 ${esc(v.name)}</span>` : ''}</div>`;
}
function vAthlete() {
  const m = member(route.id), C = curMon(), tg = active().minValidActivitiesPerWeek, isSelf = role === 'member' && m.id === ME;
  const sums = Object.values(S.sums).filter(s => s.ath === m.id).sort((a, b) => b.mon.localeCompare(a.mon)).slice(0, 12);
  const closed = sums.filter(s => s.mon !== C), passRate = closed.length ? closed.filter(s => s.status === 'pass').length / closed.length : null;
  const acts = actsOf(m.id), totalDist = acts.reduce((x, a) => x + a.dist, 0), totalMov = acts.reduce((x, a) => x + a.mov, 0), totalKm = totalDist / 1000;
  const owed = S.penalties.filter(p => p.ath === m.id && p.status === 'pending').length, stk = streak(m.id, C);
  const bySport = Object.entries(acts.reduce((o, a) => { (o[a.sport] ||= { n: 0, d: 0 }); o[a.sport].n++; o[a.sport].d += a.dist; return o; }, {})).sort((a, b) => b[1].n - a[1].n);
  const sel = route.mon || C, selSum = S.sums[m.id + '|' + sel], wActs = actsOf(m.id, sel).sort((a, b) => b.day.localeCompare(a.day));
  const shown = sums.filter(s => athFilter === 'all' || s.status === athFilter);
  const rateCls = passRate === null ? '' : passRate >= 0.7 ? 'pass' : passRate >= 0.4 ? 'amber' : 'fail';
  const tile = (label, value, { cls = '', unit = '', info = '', trailing = '' } = {}) => `<div class="tile glass-d"><div class="tile-h"><p>${label}</p>${info ? `<span class="tip" tabindex="0" role="note" aria-label="${esc(info)}" title="${esc(info)}">${I.info}</span>` : ''}</div><div class="tile-v"><span class="${cls}">${value}</span>${unit ? `<small>${unit}</small>` : ''}${trailing}</div></div>`;
  const sb = syncBtn.kind === 'ok' ? `<p class="sb-ok">+${syncBtn.added} mới · ${syncBtn.dedup} đã có</p>` : '';
  return page(`<div class="ath-h"><div class="wrap-5"><div class="ath-top">${avatar(m, 'xl')}<div class="grow"><p class="kick aqua">${esc(teamName())} · ${tk('athlete.tag')}</p><h1 class="h1 ell">${esc(m.name)}</h1><p class="mono sub">strv_id ${m.strv}</p></div>
      <div class="ath-act"><button class="mono-btn" data-act="extLink" title="strava.com/athletes/${m.strv}">Strava ↗</button>${isSelf ? `<button class="sync-btn" data-act="manualSync" ${syncBtn.kind === 'busy' ? 'disabled' : ''}>${syncBtn.kind === 'busy' ? 'Đang sync…' : 'Sync ngay'}</button>${sb}` : ''}</div></div>
    <div class="tiles">${tile(tk('athlete.weeksTracked'), closed.length)}${tile(tk('athlete.passRate'), passRate === null ? '—' : Math.round(passRate * 100) + '%', { cls: rateCls, info: tk('athlete.passRateInfo'), trailing: stk > 0 ? streakBadge(stk) : '' })}${tile(tk('athlete.outstandingPenalties'), owed, { cls: owed > 0 ? 'fail' : 'pass' })}
      ${tile('Tổng km', totalKm >= 1000 ? (totalKm / 1000).toFixed(1) + 'k' : totalKm.toFixed(1), { unit: 'km' })}${tile('Tổng giờ tập', fmtHrs(totalMov), { unit: 'giờ' })}${tile('Tổng hoạt động', acts.length)}</div>
    ${bySport.length ? `<div class="sports">${bySport.map(([s, v]) => `<span class="spc"><span aria-hidden="true">${sportIcon(s)}</span><b>${s}</b><small>${v.n}${v.d / 1000 > 0.05 ? ` · ${(v.d / 1000).toFixed(0)}km` : ''}</small></span>`).join('')}</div>` : ''}</div></div>
  <section class="wrap-5 ath-grid">
    <div><div class="sec-h"><h2 class="kick aqua">${tk('athlete.last12Weeks')}</h2>${sums.length ? `<div class="ftabs" role="group" aria-label="Filter">${[['all', tk('athlete.filterAll')], ['pass', tk('status.pass')], ['fail', tk('status.fail')]].map(([k, l]) => `<button class="${athFilter === k ? 'on' : ''}" data-act="athFilter" data-arg="${k}" aria-pressed="${athFilter === k}">${l}</button>`).join('')}</div>` : ''}</div>
      ${shown.length ? `<ol class="wks">${shown.map(s => { const cur = s.mon === C, st = S.acts.filter(a => a.ath === m.id && !a.priv && mondayOf(a.day) === s.mon);
        return `<li><button class="wk wk-${cur ? 'cur' : s.status} ${s.mon === sel ? 'sel' : ''}" data-act="athWeek" data-arg="${s.mon}" aria-current="${s.mon === sel}"><span><span class="wk-n"><b>W${pad(weekNo(s.mon))}</b><small>${weekYear(s.mon)}</small></span><small class="wk-d">${D(s.mon).getUTCDate().toString().padStart(2, '0')}/${pad(D(s.mon).getUTCMonth() + 1)} – ${pad(D(addD(s.mon, 6)).getUTCDate())}/${pad(D(addD(s.mon, 6)).getUTCMonth() + 1)}</small></span><span class="wk-r"><small>${st.length} hoạt · ${km(st.reduce((x, a) => x + a.dist, 0))}km</small>${cur ? ring(s.validCount, tg, 'live', 24, true) : pill(s.status)}</span></button></li>`; }).join('')}</ol>`
        : `<p class="empty sm">${sums.length ? tk('athlete.noWeekDataFiltered') : tk('athlete.noWeekData')}</p>`}</div>
    <div><div class="sec-h"><h2 class="kick">Tuần W${pad(weekNo(sel))} · ${weekYear(sel)}</h2>${selSum ? (sel === C ? ring(selSum.validCount, tg, 'live') : pill(selSum.status, 'md')) : ''}</div>
      ${wActs.length ? `<ol class="acts glass-d">${wActs.map(a => { const k = a.dist / 1000, f = flair(k, a.sport); return `<li><div class="act"><span class="act-i" aria-label="${a.sport}" title="${a.sport}">${sportIcon(a.sport)}</span><div class="grow"><p class="ell act-n">${esc(a.name || tk('athlete.untitled'))}${f ? ` <span aria-hidden="true">${f}</span>` : ''}</p><p class="act-m">${a.sport} · ${a.day}</p></div><div class="act-v mono"><p>${k.toFixed(2)} km</p><p class="muted">${Math.round(a.mov / 60)} min</p></div></div>${reactionBar(a, isSelf)}</li>`; }).join('')}</ol>`
        : `<p class="empty sm">${tk('athlete.noActivities')}</p>`}</div>
  </section>`);
}

/* ---------- rules (app/rules/page.tsx) ---------- */
function metricLabel(r) {
  if (r.metric === 'distance_m') { const k = r.threshold / 1000; return `≥ ${r.multiplier === 1 ? '' : `${r.multiplier}× × `}${k.toFixed(r.multiplier === 1 ? 1 : 2)} km`; }
  return `≥ ${(r.threshold / 60).toFixed(0)} ${tk(r.metric === 'moving_time_s' ? 'rules.movingTime' : 'rules.elapsedTime')}`;
}
function vRules() {
  const rs = active(), days = rs.countingUnit === 'days';
  // The days layout is hard-coded in the real page (4 days, 30 minutes, 100,000 VND); only the description reads the rule set.
  const cards = `<div class="ql">
    <article class="qc fire"><h2>${tk('rules.ql.card1Title')}</h2><p>${tk('rules.ql.card1Desc')}</p><div class="qn"><b class="f">4</b><span>${tk('rules.ql.card1Unit')}</span></div></article>
    <article class="qc aqua"><h2>${tk('rules.ql.card2Title')}</h2><p>${tk('rules.ql.card2Desc')}</p><div class="qn"><b class="a">30</b><span>${tk('rules.ql.card2Unit')}</span><small>${tk('rules.ql.card2Eq')}</small></div></article>
    <article class="qc gold"><h2>${tk('rules.ql.card3Title')}</h2><p>${tk('rules.ql.card3Desc')}</p><div class="qr-rows"><div class="qrr pass"><span>${tk('rules.ql.card3Pass')}</span><b>${tk('rules.ql.card3PassBadge')}</b></div><div class="qrr fail"><span>${tk('rules.ql.card3Fail')}</span><b>${tk('rules.ql.card3FailBadge')}</b></div></div></article>
    <article class="qc fire"><h2>${tk('rules.ql.card4Title')}</h2><p>${tk('rules.ql.card4Desc')}</p><p class="qm">100,000<span>VND</span></p><p class="qs">${tk('rules.ql.card4Sub')}</p><p class="qs it">${tk('rules.ql.card4Motivation')}</p></article></div>`;
  const perSport = `<div class="rl">${rs.perSportRules.map((r, i) => `<article class="rc"><div class="rc-h"><h2>${esc(r.label)}</h2><span class="mono">#${i + 1}</span></div><p class="rc-m">${metricLabel(r)}${r.distanceEquivalentMeters ? ` · = ${(r.distanceEquivalentMeters / 1000).toFixed(1)} km eq` : ''}</p><div class="rc-s">${r.sportTypes.map(s => `<span>${esc(s)}</span>`).join('')}</div></article>`).join('')}</div>
    <div class="kvs"><div class="kv fire"><p>${tk('rules.penalty')}</p><b>${amt(rs.penaltyAmount, rs.penaltyCurrency)}</b></div><div class="kv aqua"><p>${tk('rules.effective')}</p><b>${rs.effectiveFrom.slice(0, 10)} → ${rs.effectiveTo?.slice(0, 10) ?? '∞'}</b></div></div>`;
  return page(`<div class="strip"><div class="wrap-4"><p class="kick aqua">${esc(teamName())} · ${tk('rules.tag')} · v${S.cur}</p><h1 class="h1">${tk('rules.title')}</h1>
    <p class="desc">${tk('rules.descPre')} <b class="f3">${rs.minValidActivitiesPerWeek}</b> ${tk(days ? 'rules.descPostDays' : 'rules.descPost')}</p></div></div>
    <section class="wrap-4">${days ? cards : perSport}</section>`);
}

/* ---------- penalties (app/penalties/page.tsx) ---------- */
function vWall() {
  const vis = visiblePenalties(), pend = vis.filter(p => p.status === 'pending'), paid = vis.filter(p => p.status === 'paid');
  const sum = l => l.reduce((x, p) => x + p.amount, 0);
  const byMember = Object.values(pend.reduce((o, p) => { (o[p.ath] ||= { ath: p.ath, n: 0, amt: 0 }); o[p.ath].n++; o[p.ath].amt += p.amount; return o; }, {})).sort((a, b) => b.amt - a.amt);
  const st = S.penaltyStart;
  return page(`<div class="strip"><div class="wrap-5"><p class="kick fire">${esc(teamName())} · ${tk('penalties.tag')}</p>
    <h1 class="h1">${pend.length ? tk('penalties.pendingCount', { n: pend.length }) : tk('penalties.allClear')}</h1>
    <p class="desc">${tk('penalties.descPart1')} <button class="lnk f3" data-act="nav" data-arg="lb">${tk('penalties.descLink')}</button> ${tk('penalties.descPart2')}</p>
    ${st ? `<p class="from">${tk('penalties.showingFrom')} <b>W${pad(st.w)}-${st.y}</b></p>` : ''}</div></div>
  <section class="wrap-5 wall">
    <h2 class="kick">${tk('penalties.totalsTitle')}</h2>
    <div class="pool"><div class="pc ok"><p>${tk('penalties.totalsCollected')}</p><b>${vnd(sum(paid))}</b><small>${tk('penalties.totalsCount', { n: paid.length })}</small></div><div class="pc due"><p>${tk('penalties.totalsPending')}</p><b>${vnd(sum(pend))}</b><small>${tk('penalties.totalsCount', { n: pend.length })}</small></div></div>
    ${byMember.length ? `<h2 class="kick">${tk('penalties.memberTotalsTitle')}</h2><ul class="mtot">${byMember.map(x => { const m = member(x.ath); return `<li class="glass-d"><div class="mt-who">${avatar(m, 'md')}<div class="grow"><p class="ell"><b>${esc(m.name)}</b></p><small>${tk('penalties.memberOutstandingCount', { n: x.n })}</small></div></div><div class="mt-amt"><small>${tk('penalties.memberTotalOwed')}</small><b>${vnd(x.amt)}</b></div></li>`; }).join('')}</ul>` : ''}
    <h2 class="kick">${tk('penalties.pendingTitle')}</h2>
    ${pend.length ? `<ul class="pcards">${pend.sort((a, b) => b.mon.localeCompare(a.mon)).map(p => { const m = member(p.ath), open = openQr.has(p.id); return `<li class="pcard"><div class="pcard-t">${avatar(m, 'md')}<div class="grow"><p class="ell"><b>${esc(m.name)}</b></p><p class="mono sm">${tk('penaltyCard.weekLabel')} ${weekNo(p.mon)}, ${weekYear(p.mon)}</p></div><b class="mono amber">${amt(p.amount, p.currency)}</b></div>
      <button class="qr-t" data-act="qr" data-arg="${p.id}" aria-expanded="${open}">${tk(open ? 'penaltyCard.hideQR' : 'penaltyCard.showQR')}</button>${open ? `<div class="qr-box">${p.qr ? qrSvg('qr' + p.qr, 'QR') : `<p>${tk('penaltyCard.noQR')}</p>`}</div>` : ''}</li>`; }).join('')}</ul>` : `<p class="empty sm">${tk('penalties.noPending')}</p>`}
  </section>`);
}

/* ---------- stats (app/stats/page.tsx) ---------- */
const chartColor = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return `hsl(${Math.round(((h >>> 0) / 4294967296) * 359)} 78% 58%)`; }; // memberChartColor
function series(weeks, pick) { let acc = 0; return weeks.map(w => (acc += pick(w))); }
function areaChart(vals, color, labels) {
  const W = 300, H = 110, max = Math.max(...vals, 1), x = i => (vals.length < 2 ? W / 2 : (i / (vals.length - 1)) * W), y = v => H - 8 - (v / max) * (H - 20);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return `<svg class="ac" viewBox="0 0 ${W} ${H + 16}" preserveAspectRatio="none" aria-hidden="true"><path d="${line} L${W} ${H} L0 ${H} Z" fill="${color}" opacity=".18"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/>${labels.map((l, i) => (i === 0 || i === labels.length - 1 || i === Math.floor(labels.length / 2)) ? `<text x="${Math.min(Math.max(x(i), 10), W - 10)}" y="${H + 13}" text-anchor="middle">${l}</text>` : '').join('')}</svg>`;
}
function vStats() {
  const weeks = weeksOf(), C = curMon(), closedW = weeks.filter(w => w !== C), ms = S.roster.map(member), acts = S.acts.filter(a => !a.priv && S.roster.includes(a.ath));
  const totDist = acts.reduce((x, a) => x + a.dist, 0), totMov = acts.reduce((x, a) => x + a.mov, 0);
  const bySport = acts.reduce((o, a) => (o[a.sport] = (o[a.sport] || 0) + 1, o), {}), topSport = Object.entries(bySport).sort((a, b) => b[1] - a[1])[0];
  const passW = ms.reduce((x, m) => x + closedW.filter(w => S.sums[m.id + '|' + w]?.status === 'pass').length, 0), expW = ms.length * closedW.length;
  const wl = weeks.map(w => 'W' + pad(weekNo(w))), inW = (a, w) => mondayOf(a.day) === w;
  const cum = { km: series(weeks, w => acts.filter(a => inW(a, w)).reduce((x, a) => x + a.dist, 0) / 1000), hours: series(weeks, w => acts.filter(a => inW(a, w)).reduce((x, a) => x + a.mov, 0) / 3600), acts: series(weeks, w => acts.filter(a => inW(a, w)).length) };
  const per = ms.map(m => { const a = acts.filter(x => x.ath === m.id); return { m, n: a.length, dist: a.reduce((x, y) => x + y.dist, 0), mov: a.reduce((x, y) => x + y.mov, 0), sports: Object.entries(a.reduce((o, y) => (o[y.sport] = (o[y.sport] || 0) + 1, o), {})).sort((p, q) => q[1] - p[1]).map(e => e[0]), pass: closedW.filter(w => S.sums[m.id + '|' + w]?.status === 'pass').length }; }).sort((a, b) => b.dist - a.dist);
  const best = k => [...per].sort((a, b) => b[k] - a[k])[0];
  const kpi = (label, val, tone = '') => `<div class="kpi glass-d"><p>${label}</p><b class="${tone}">${val}</b></div>`;
  const first = weeks[0], fmtN = (v, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const area = (key, label, color, unit, d) => `<div class="gc glass-d"><div class="gc-h"><p>${label}</p><b style="color:${color}">${fmtN(cum[key].at(-1) || 0, d)}${unit}</b></div>${areaChart(cum[key], color, wl)}</div>`;
  // member lines
  const mser = per.map(p => ({ p, vals: series(weeks, w => { const a = acts.filter(x => x.ath === p.m.id && inW(x, w)); return metric === 'km' ? a.reduce((x, y) => x + y.dist, 0) / 1000 : metric === 'hours' ? a.reduce((x, y) => x + y.mov, 0) / 3600 : a.length; }) }));
  const vis = mser.filter(s => !hidden.has(s.p.m.id)), W = 600, H = 200, mx = Math.max(1, ...vis.flatMap(s => s.vals)), X = i => (weeks.length < 2 ? W / 2 : (i / (weeks.length - 1)) * W), Y = v => H - 6 - (v / mx) * (H - 16);
  const lines = vis.map(s => `<path d="${s.vals.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${chartColor(s.p.m.id)}" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
  return page(`<div class="strip"><div class="wrap"><p class="kick aqua">${esc(teamName())} · ${tk('stats.tag')}</p><h1 class="h1">${tk('stats.title')}</h1><p class="sub">${tk('stats.rangeFromTo', { fromWeek: weekNo(first), fromYear: weekYear(first), toWeek: weekNo(C), toYear: weekYear(C) })}</p></div></div>
  <section class="wrap stats">
    <div class="kpis">${kpi(tk('stats.teamTotalKm'), fmtN(totDist / 1000, 1), 'fire')}${kpi(tk('stats.teamTotalActs'), acts.length, 'aqua')}${kpi(tk('stats.teamSportTypes'), Object.keys(bySport).length, 'aqua')}${kpi(tk('stats.teamTotalHours'), fmtH(totMov), 'fire')}
      ${kpi(tk('stats.weeksElapsed'), weeks.length)}${kpi(tk('stats.memberCount'), ms.length)}${kpi(tk('stats.passWeeks'), `${passW}/${expW} <small>(${expW ? Math.round(passW / expW * 100) : 0}%)</small>`)}${kpi(tk('stats.topSport'), topSport ? `${topSport[0]} <small>× ${topSport[1]}</small>` : '—')}</div>
    <div class="sec-h"><div><h2 class="kick">${tk('stats.growthTitleWeek')}</h2><p class="hint">${tk('stats.growthHint')}</p></div></div>
    <div class="gcs">${area('km', tk('stats.growthKm'), '#fb923c', ' km', 1)}${area('hours', tk('stats.growthHours'), '#22d3ee', 'h', 1)}${area('acts', tk('stats.growthActs'), '#fbbf24', '', 0)}</div>
    <div class="sec-h"><div><h2 class="kick">${tk('stats.memberGrowthTitle')} <span class="badge-ok">✓ ${tk('stats.memberGrowthLiveBadge')}</span></h2><p class="hint">${tk('stats.memberGrowthHint')}</p></div></div>
    <div class="mg glass-d"><div class="mg-h"><div class="mtabs2" role="group">${[['km', 'stats.growthKm'], ['hours', 'stats.growthHours'], ['acts', 'stats.growthActs']].map(([k, key]) => `<button class="${metric === k ? 'on' : ''}" data-act="metric" data-arg="${k}" aria-pressed="${metric === k}">${tk(key)}</button>`).join('')}</div>
      <span class="mono sm muted">${tk('stats.memberGrowthVisible')} ${vis.length}/${mser.length}</span>${hidden.size ? `<button class="lnk sm" data-act="showAll">${tk('stats.memberGrowthShowAll')}</button>` : ''}</div>
      <svg class="mgc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${tk('stats.memberGrowthTitle')}">${lines}</svg>
      <ul class="leg">${mser.map(s => { const off = hidden.has(s.p.m.id); return `<li><button class="${off ? 'off' : ''}" data-act="line" data-arg="${s.p.m.id}" aria-pressed="${!off}" aria-label="${tk(off ? 'stats.memberGrowthShowMember' : 'stats.memberGrowthHideMember')} ${esc(s.p.m.name)}"><i style="background:${chartColor(s.p.m.id)}"></i>${esc(s.p.m.name)}</button></li>`; }).join('')}</ul></div>
    <h2 class="kick">${tk('stats.highlightsTitle')}</h2>
    <div class="stars">${[['stats.highlightTopKm', best('dist'), p => `${fmtN(p.dist / 1000, 1)} <small>${tk('stats.highlightUnitKm')}</small>`, 'fire'], ['stats.highlightTopActs', best('n'), p => `${p.n} <small>${tk('stats.highlightUnitActs')}</small>`, 'aqua'], ['stats.highlightTopHours', best('mov'), p => fmtH(p.mov), 'gold']].map(([k, p, v, tone]) => `<div class="star glass-d ${tone}"><p>${tk(k)}</p><div class="star-w">${avatar(p.m, 'md')}<span class="ell">${esc(p.m.name)}</span></div><b>${v(p)}</b></div>`).join('')}</div>
    <h2 class="kick">${tk('stats.membersTitle')}</h2>
    <div class="mtab glass"><div class="mtab-h" aria-hidden="true"><span>#</span><span></span><span class="l">${tk('stats.colMember')}</span><span>${tk('leaderboard.colSports')}</span><span>${tk('stats.colActs')}</span><span>${tk('stats.colKm')}</span><span>${tk('stats.colTime')}</span><span>${tk('stats.colPassWeeks')}</span></div>
      <ol>${per.map((p, i) => `<li class="r${i < 3 ? i + 1 : ''}"><span class="rk mono">#${i + 1}</span>${avatar(p.m, 'sm')}<button class="lnk ell l" data-act="ath" data-arg="${p.m.id}">${esc(p.m.name)}</button><span class="c">${sportIcons(p.sports)}</span><span class="c mono">${p.n}</span><span class="c mono">${fmtN(p.dist / 1000, 1)}</span><span class="c mono">${fmtH(p.mov)}</span><span class="c mono"><b class="pass">${p.pass}</b>/${closedW.length}</span></li>`).join('')}</ol></div>
  </section>`);
}

/* ---------- connect (app/connect/page.tsx + success; copy is hard-coded Vietnamese there) ---------- */
function vConnect() {
  return page(`<section class="wrap-c"><div class="cn-card glass">
    <p class="kick aqua">${esc(teamName())} · STRAVA CONNECT</p>
    <h1 class="h1">Kết nối Strava để <span class="grad">auto-sync hoạt động</span></h1>
    <p class="desc">Sau khi kết nối, hệ thống tự đồng bộ hoạt động Strava của bạn <b>2 lần mỗi ngày (07:00 và 17:00)</b>. Bạn không cần cài extension nữa — và có thể bấm "Sync ngay" bất cứ lúc nào.</p>
    <div class="perm glass-d"><p class="perm-h">Quyền hệ thống yêu cầu</p><ul>
      <li><span class="ok">✓</span><span><b>Đọc</b> hoạt động (kể cả private) — để đối chiếu snapshot đầy đủ và loại hoạt động "Only You" khỏi mọi thống kê công khai.</span></li>
      <li><span class="ok">✓</span><span><b>Đọc</b> profile Strava công khai — tên, ảnh đại diện hiển thị trên leaderboard.</span></li>
      <li><span class="no">✗</span><span><b>KHÔNG</b> chỉnh sửa, không đăng, không xoá hoạt động của bạn.</span></li></ul></div>
    <p class="note-y"><b>Lưu ý về chia sẻ:</b> sau khi quản trị viên thêm bạn vào roster, tên, ảnh và dữ liệu tổng hợp từ các hoạt động không đặt "Only You" có thể xuất hiện trên trang đội công khai. Hiện hệ thống chưa có nút opt-out riêng; nếu không đồng ý, chưa nên kết nối.</p>
    <div class="ctas"><button class="cta1" data-act="oauth">Kết nối Strava</button><button class="cta2" data-act="nav" data-arg="home">Quay lại trang chủ</button></div>
    <p class="foot">Bạn có thể huỷ quyền bất cứ lúc nào tại <span class="aq">strava.com/settings/apps</span>.</p></div></section>`);
}
function vConnected() {
  const me = member(ME);
  return page(`<section class="wrap-c"><div class="cn-card glass center"><span class="ok-ring" aria-hidden="true">${I.check}</span>
    <p class="kick pass">KẾT NỐI THÀNH CÔNG</p><h1 class="h1">Cảm ơn, ${esc(me.name)}!</h1>
    <p class="desc">Hệ thống sẽ tự động đồng bộ hoạt động Strava của bạn vào <b>07:00</b> và <b>17:00</b> mỗi ngày. Bạn cũng có thể bấm "Sync ngay" trên trang cá nhân bất cứ lúc nào.</p>
    <div class="ctas c"><button class="cta1" data-act="nav" data-arg="lb">Xem bảng xếp hạng</button><button class="cta2" data-act="nav" data-arg="home">Trang chủ</button></div>
    <p class="foot">Muốn huỷ quyền? Vào <span class="aq">strava.com/settings/apps</span>.</p></div></section>`);
}

/* ---------- strava.com + the StravaOps Sync card (apps/extension/src/content.ts) ---------- */
function vStrava() {
  const n = S.strava.length, me = member(ME);
  const t0 = ext.toasts.map(x => `<div class="xt ${x.tone}" role="status">${esc(x.text)}</div>`).join('');
  return `<div class="sv"><div class="sv-top"><span class="sv-brand" aria-hidden="true"></span><span class="sv-sk w1"></span><span class="sv-sk w2"></span><span class="grow"></span><span class="sv-av" aria-hidden="true">${esc(initials(me.name))}</span></div>
    <div class="sv-body"><div class="sv-feed" aria-hidden="true">${[0, 1, 2].map(() => '<div class="sv-post"><span class="sv-sk w3"></span><span class="sv-sk w4"></span><span class="sv-map"></span></div>').join('')}</div></div>
    <p class="sv-cap">strava.com — ${t('Liên kết ngoài bị tắt trong demo')}</p>
    ${ext.open ? `<div class="xc" role="region" aria-label="StravaOps Sync">
      <div class="xc-hd"><span class="xc-logo" aria-hidden="true">SO</span><span class="xc-t">STRAVA<span>OPS</span> SYNC</span><span class="xc-v">v1.3.14</span><button class="xc-x" data-act="extClose" aria-label="Close">×</button></div>
      <div class="xc-b"><p class="xc-l">UNSYNCED ACTIVITIES</p><p class="xc-n ${n ? 'warn' : 'ok'}">${n}</p><p class="xc-m">Hi ${esc(me.name.split(' ').at(-1))}</p>
        <div class="xc-btns"><button class="xc-p" data-act="extSync" ${ext.busy ? 'disabled' : ''}>${ext.busy ? 'Syncing…' : 'Sync now'}</button><button class="xc-g" data-act="extSnooze">Snooze 6h</button></div>
        ${ext.log.length ? `<pre class="xc-log">${ext.log.map(esc).join('\n')}</pre>` : ''}</div>
      <div class="xc-ft"><span>Cmd/Ctrl + Shift + O to toggle</span><button class="xc-a" data-act="btab" data-arg="site">View leaderboard ↗</button></div></div>` : ''}
    <div class="xts">${t0}</div></div>`;
}

/* ---------- operations (app/operations, hard-coded English) ---------- */
const card = (title, hint, body, actions = '') => `<section class="oc"><div class="oc-h"><div><h3>${title}</h3>${hint ? `<p>${hint}</p>` : ''}</div>${actions}</div>${body}</section>`;
const field = (label, input, hint = '') => `<label class="of"><span>${label}</span>${input}${hint ? `<small>${hint}</small>` : ''}</label>`;
const OPS_NAV = [['overview', 'Overview', 'Health + counts'], ['teams', 'Teams', 'Clubs / cohorts'], ['docs', 'API docs', 'Swagger UI'], ['openapi', 'OpenAPI JSON', 'Raw schema']];
const TEAM_TABS = [['settings', 'Settings'], ['members', 'Members'], ['penalties', 'Penalties'], ['report', 'Weekly report'], ['keys', 'API keys'], ['rules', 'Rule set'], ['qr', 'QR asset'], ['recompute', 'Recompute']];
function vOps() {
  if (!opsToken) return `<div class="ops login"><div class="ol-card"><p class="ol-k"><span>OPS</span> STRAVA OPS · ADMIN</p><h1>Sign in</h1><p class="ol-d">Paste the <code>ADMIN_TOKEN</code> environment variable. Stored in <code>localStorage</code> on this device only.</p>
    <form data-form="login"><input id="ops-token" class="oi mono" type="password" placeholder="Paste admin token…" value="${OPS_SAMPLE_TOKEN}" aria-label="Admin token" autocomplete="off"><button class="ob accent wide">Sign in</button></form><p class="ol-f">Persisted under <code>stravaops.adminToken</code>.</p></div></div>`;
  const v = route.v === 'team' ? 'teams' : route.v;
  return `<div class="ops"><aside class="os"><p class="os-k"><span>OPS</span> Admin Console</p><nav>${OPS_NAV.map(([k, l, s]) => `<button class="${v === k ? 'on' : ''}" data-act="opsNav" data-arg="${k}" ${v === k ? 'aria-current="page"' : ''}><b>${l}</b><small>${s}</small></button>`).join('')}</nav>
    <div class="os-s"><p class="os-sk">Session</p><p class="mono">token: ${opsToken.slice(0, 6)}…${opsToken.slice(-4)}</p><div class="os-b"><button class="ob ghost" data-act="theme">${theme === 'dark' ? 'Light' : 'Dark'}</button><button class="ob ghost" data-act="signOut">Sign out</button></div></div></aside>
    <div class="om">${route.v === 'team' ? opsTeam() : route.v === 'teams' ? opsTeams() : route.v === 'overview' ? opsOverview() : opsDocs()}</div></div>`;
}
const teamRow = () => `<button class="trow" data-act="opsTeam"><span><b>${esc(teamName())}</b><small class="mono">/${TEAM.slug} · strv:${TEAM.clubId}</small></span><span class="mono sm">${S.roster.length} members →</span></button>`;
function opsOverview() {
  const sy = ops.sync;
  return `<div class="oh"><div><h2>Overview</h2><p>System health + a quick view of every team you manage. Use the sidebar to drill into a team.</p></div><button class="ob ghost" data-act="opsNav" data-arg="overview">Refresh</button></div>
    <div class="og3">${card('API Health', '', '<p class="mono">status: <b class="pass">ok</b></p><p class="mono">db: <b class="pass">ok</b></p>')}${card('Teams', '', '<p class="big">1</p><p class="muted sm">active cohorts (deleted_at IS NULL)</p>')}${card('Strava clubs linked', '', '<p class="big">1</p><p class="muted sm">teams with strv_club_id set</p>')}</div>
    ${card('Strava Sync (server-side)', 'Pull activities from every athlete who connected via OAuth. Cron tự chạy 07:00 + 17:00 mỗi ngày — nút này để trigger thủ công.', `<div class="og2">${field('Team', `<select class="oi"><option>— All teams —</option><option>${esc(teamName())}</option></select>`, 'Để trống = tất cả team có athlete connected')}${field('Backfill window', `<select class="oi">${['7 ngày', '30 ngày', '90 ngày', '180 ngày', '365 ngày'].map((l, i) => `<option ${i === 1 ? 'selected' : ''}>${l}</option>`).join('')}</select>`, 'Pull activities sau khoảng thời gian này')}</div>
      <button class="ob accent" data-act="serverSync">Sync ngay</button>${sy ? `<div class="og5">${[['Athletes', sy.athletes], ['Added', sy.added], ['Dedup', sy.dedup], ['Errors', 0], ['Revoked', 0]].map(([l, n]) => `<div class="ost"><small>${l}</small><b>${n}</b></div>`).join('')}</div>` : ''}`)}
    ${card('Teams', 'All clubs you currently manage. Click to open the detail panel.', teamRow())}`;
}
const opsTeams = () => `<div class="oh"><div><h2>Teams</h2></div></div>${card('Teams', 'All clubs you currently manage. Click to open the detail panel.', teamRow())}`;
const opsDocs = () => `<div class="oh"><div><h2>${route.v === 'docs' ? 'API docs' : 'OpenAPI JSON'}</h2><p>${route.v === 'docs' ? 'Swagger UI' : 'Raw schema'} · /api/docs</p></div></div>${card('', '', '<p class="muted">The real console opens the generated OpenAPI documentation here. It is not part of this demo.</p>')}`;
function opsTeam() {
  const tab = route.tab || 'settings', body = { settings: opsSettings, members: opsMembers, penalties: opsPenalties, report: opsReport, keys: opsKeys, rules: opsRules, qr: opsQr, recompute: opsRecompute }[tab]();
  return `<p class="crumb mono">Admin / Teams / ${esc(teamName())}</p><div class="oh"><div><h2>${esc(teamName())}</h2><p class="mono">/${TEAM.slug} · strv:${TEAM.clubId} · ${TEAM.currency} · ${TEAM.tz}</p></div><button class="ob ghost" data-act="opsNav" data-arg="teams">← Back to teams</button></div>
    <div class="otabs" role="tablist">${TEAM_TABS.map(([k, l]) => `<button role="tab" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}" data-act="opsTab" data-arg="${k}">${l}</button>`).join('')}</div><div class="ob-body">${body}</div>`;
}
function opsSettings() {
  const st = S.penaltyStart;
  return `<form data-form="settings" class="ostack">${card('Identity', 'Slug is immutable — it appears in API URLs.', `<div class="og2">${field('Slug', `<input class="oi mono" value="${TEAM.slug}" disabled>`)}${field('Display name', `<input id="set-name" class="oi" value="${esc(teamName())}" maxlength="80">`)}${field('Strava club id', `<input class="oi mono" value="${TEAM.clubId}" disabled>`, 'From strava.com/clubs/&lt;id&gt;. Required for sync to enrol members.')}${field('Currency', `<input class="oi mono" value="VND" disabled>`)}${field('Week start', `<input class="oi mono" value="1" disabled>`, '0=Sun, 1=Mon')}${field('Timezone', `<input class="oi mono" value="${TEAM.tz}" disabled>`)}</div>`)}
    ${card('Penalty wall', 'Public penalty wall hides anything before this ISO week. Different groups join at different weeks (e.g. week 2, week 12, week 17). Leave both blank to show full history.', `<div class="og2">${field('Start year (ISO)', `<input id="set-y" class="oi mono" inputmode="numeric" placeholder="—" value="${st ? st.y : ''}">`, 'e.g. 2026')}${field('Start week (ISO)', `<input id="set-w" class="oi mono" inputmode="numeric" placeholder="—" value="${st ? st.w : ''}">`, '1–53')}</div><p class="mono sm muted">${st ? `Showing penalties from W${st.w}-${st.y} onwards` : 'Currently showing full penalty history'}</p>`)}
    <div class="orow"><button class="ob accent">Save changes</button>${ops.settingsMsg ? `<span class="mono sm pass">${ops.settingsMsg}</span>` : ''}</div>
    ${card('Danger zone', 'Soft-delete only — data stays in the database, hidden behind deleted_at.', '<button type="button" class="ob danger" disabled title="Off in the demo">Soft-delete team</button>')}</form>`;
}
function opsMembers() {
  const all = [...S.members, ...CANDIDATES], sel = ops.rosterSel || new Set(S.roster), q = ops.rosterQ.trim().toLowerCase();
  const list = all.filter(m => !q || m.name.toLowerCase().includes(q) || m.strv.includes(q));
  return card('Curated roster', 'Tick the athletes that belong to this team. Only these athletes appear on the leaderboard, dashboard, and recompute pipeline. Empty roster = empty leaderboard.', `<input class="oi" data-in="rosterQ" value="${esc(ops.rosterQ)}" placeholder="Search name or Strava id…" aria-label="Search name or Strava id">
    <p class="mono sm muted">${sel.size} selected · ${all.length} candidate(s)</p>
    ${list.length ? `<ul class="roster">${list.map(m => `<li class="${sel.has(m.id) ? 'on' : ''}"><label><input type="checkbox" data-act="rosterTick" data-arg="${m.id}" ${sel.has(m.id) ? 'checked' : ''}>${avatar(m, 'sm')}<span class="grow"><b>${esc(m.name)}</b><small class="mono">${m.strv}</small></span></label></li>`).join('')}</ul>` : '<p class="muted sm">No matches for that search.</p>'}
    <div class="orow"><button class="ob accent" data-act="saveRoster">Save roster (${sel.size})</button>${ops.rosterMsg ? `<span class="mono sm pass">${ops.rosterMsg}</span>` : ''}</div>`);
}
function opsPenalties() {
  const vis = visiblePenalties(), st = S.penaltyStart, pend = vis.filter(p => p.status === 'pending'), paid = vis.filter(p => p.status === 'paid'), sum = l => l.reduce((x, p) => x + p.amount, 0);
  const money = n => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);
  const items = vis.filter(p => ops.penTab === 'all' || p.status === ops.penTab).sort((a, b) => b.mon.localeCompare(a.mon) || member(a.ath).name.localeCompare(member(b.ath).name));
  return `<div class="ostack">${card('Totals', st ? `Filtered from W${st.w}-${st.y} (per team config)` : 'No start-week filter — showing full history', `<div class="og2"><div class="tot aqua"><small>Collected</small><b>${money(sum(paid))}</b><span>${paid.length} paid</span></div><div class="tot fire"><small>Outstanding</small><b>${money(sum(pend))}</b><span>${pend.length} pending</span></div></div>`)}
    ${card('Penalties', 'Mark items as paid once contributions are received. Paid items are hidden from the public wall.', items.length ? `<ol class="plist">${items.map(p => { const m = member(p.ath); return `<li><div class="grow pl-w">${avatar(m, 'sm')}<div><p><b>${esc(m.name)}</b></p><p class="mono xs muted">W${weekNo(p.mon)}-${weekYear(p.mon)} · ${viDate(p.createdDay)}${p.paidDay && p.status === 'paid' ? ` · paid ${viDate(p.paidDay)}` : ''}</p></div></div><b class="mono">${p.amount.toLocaleString('vi-VN')} ${p.currency}</b><span class="sb ${p.status}">${p.status}</span><div class="orow">${p.status === 'pending' ? `<button class="ob accent" data-act="askPaid" data-arg="${p.id}">Mark paid</button><button class="ob ghost" data-act="penSet" data-arg="${p.id}|cancelled">Cancel</button>` : p.status === 'paid' ? `<button class="ob ghost" data-act="penSet" data-arg="${p.id}|pending">Revert</button>` : ''}</div></li>`; }).join('')}</ol>` : '<p class="oempty">No penalties in this view.</p>', `<div class="ptabs">${[['pending', 'Pending'], ['paid', 'Paid'], ['all', 'All']].map(([k, l]) => `<button class="${ops.penTab === k ? 'on' : ''}" data-act="penTab" data-arg="${k}" aria-pressed="${ops.penTab === k}">${l}</button>`).join('')}</div>`)}</div>`;
}
function opsKeys() {
  const k = ops.newKey;
  return `<div class="ostack">${card('Create API key', 'Issue a per-user (or per-environment) bearer token scoped to this team. Show once, then store in a password manager.', `${k ? `<div class="newkey"><p class="mono xs">NEW KEY · ${esc(k.label)}</p><code id="raw-key">${k.raw}</code><div class="orow"><button class="ob accent" data-act="copyKey">Copy</button><button class="ob ghost" data-act="savedKey">I saved it</button></div></div>` : ''}
      <form data-form="key" class="orow end">${field('Label', '<input id="key-label" class="oi" placeholder="Lan\'s extension" maxlength="80">')}<button class="ob accent">Create key</button></form>`)}
    ${card('Existing keys', 'Active = no revoked_at. Revoking is irreversible.', S.keys.length ? `<div class="ktable" role="table"><div class="kt-h" role="row"><span>Label</span><span>Prefix</span><span>Last used</span><span>Status</span><span></span></div>${S.keys.map(x => `<div class="kt-r" role="row"><span class="ell">${esc(x.label)}</span><span class="mono">${x.prefix}…</span><span class="mono xs">${x.used ? viDate(x.used) : 'never'}</span><span class="sb ${x.revoked ? 'cancelled' : 'paid'}">${x.revoked ? 'revoked' : 'active'}</span><span>${x.revoked ? '' : `<button class="ob ghost" data-act="askRevoke" data-arg="${x.id}">Revoke</button>`}</span></div>`).join('')}</div>` : '<p class="muted">(no keys yet)</p>')}</div>`;
}
function opsRules() {
  if (ops.editor == null) ops.editor = JSON.stringify(active(), null, 2);
  return card(`Active rule set · v${S.cur}`, 'Edit the JSON below, then publish a new version. Penalties already issued under the previous version stay snapshotted.', `<textarea class="oi code" data-in="editor" spellcheck="false" aria-label="Rule set JSON">${esc(ops.editor)}</textarea>${ops.editorMsg}
    <div class="orow"><button class="ob ghost" data-act="resetEditor">Reset to active</button><button class="ob accent" data-act="publish">Publish new version</button></div>`);
}
const opsQr = () => card('QR asset', "PNG/JPG/WebP, ≤5MB. Newly uploaded asset is set as the team's default QR. Penalties issued before the change keep their snapshot URL.", `<input type="file" class="oi" accept="image/png,image/jpeg,image/webp" data-in="qr" aria-label="QR image">${ops.qrLast ? `<p class="mono xs muted">LAST UPLOAD</p><p class="mono xs ell">${ops.qrLast}</p>` : ''}<div class="qr-prev">${qrSvg('qr' + S.qr, 'QR')}<p class="mono xs muted">QR #${S.qr}</p></div>`);
function weekOptions() {
  const C = curMon();
  return Array.from({ length: 12 }, (_, i) => { const mon = addD(C, -7 * i); return { mon, label: `${wLabel(mon)}${i === 0 ? ' · current' : i === 1 ? ' · just ended' : ''}`, range: `${mon} → ${addD(mon, 6)}` }; });
}
function opsRecompute() {
  const opts = weekOptions(), selMon = ops.recWeek || opts[1].mon, sel = opts.find(o => o.mon === selMon), r = ops.rec;
  const fails = r ? r.res.filter(x => x.status === 'fail') : [];
  const hints = r ? [fails.filter(x => x.action === 'unchanged' && x.existing !== 'pending').length && `${fails.filter(x => x.action === 'unchanged' && x.existing !== 'pending').length} athlete(s) already had a penalty in non-pending status — engine left it alone. Reactivate manually if you want them charged again.`,
    fails.filter(x => x.action === 'none' && !r.ended).length && `${fails.filter(x => x.action === 'none' && !r.ended).length} athlete(s) skipped because the week has not ended yet (server time). Penalty will materialise on the next post-week recompute.`,
    fails.filter(x => x.action === 'none' && r.ended).length && `${fails.filter(x => x.action === 'none' && r.ended).length} athlete(s) skipped despite week-ended — usually means the active rule set has penaltyAmount=0. Update the rule set if you want money charged.`].filter(Boolean) : [];
  return card('Recompute a week', 'Re-runs the rule engine for every active member for the chosen ISO week. Idempotent — penalties are created for fails (only after the week has ended) and cancelled for newly-passing weeks.', `<div class="orow end">${field('Week', `<select class="oi" data-in="recWeek">${opts.map(o => `<option value="${o.mon}" ${o.mon === selMon ? 'selected' : ''}>${o.label}</option>`).join('')}</select>`, sel.range)}<button class="ob accent" data-act="recompute">Recompute</button></div>
    ${r ? `<p class="mono sm pass">recomputed ${r.n} athlete(s) for ${wLabel(r.mon)}</p><div class="og6">${[['pass', r.pass, 'pass'], ['fail', r.fail, 'fail'], ['created', r.created, 'pass'], ['cancelled', r.cancelled, 'pending'], ['unchanged', r.unchanged, 'muted'], ['none', r.none, 'subtle']].map(([l, n, tone]) => `<div class="ost"><small>${l}</small><b class="${tone}">${n}</b></div>`).join('')}</div>
      ${fails.length ? `<p class="mono xs muted up">Failed athletes — penalty action</p><div class="rtable"><div class="rt-h"><span>athlete</span><span class="r">valid/total</span><span>action</span><span>existing</span><span>week ended</span></div>${fails.map(x => `<div class="rt-r"><span>${uid(x.ath)}…</span><span class="r">${x.validCount}/${x.totalCount}</span><span class="${x.action === 'created' ? 'pass' : x.action === 'cancelled' ? 'pending' : 'muted'}">${x.action}</span><span class="muted">${x.existing ?? '—'}</span><span class="muted">${r.ended ? 'yes' : 'no'}</span></div>`).join('')}</div>${hints.length ? `<ul class="hints">${hints.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}` : ''}` : ''}`);
}
/** Weekly report post (buildPostText in WeeklyReportSection.tsx — Vietnamese only in the real console). */
function buildReport(mon) {
  const ended = weekEnded(mon), rows = leaderboard(mon), tg = S.roster.length, wk = acts => acts.filter(a => mondayOf(a.day) === mon);
  const all = S.acts.filter(a => !a.priv && S.roster.includes(a.ath)), wa = wk(all), fk = m => (m / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }), fm = n => `${Math.round(n).toLocaleString('vi-VN')}đ`;
  const pass = rows.filter(r => r.s.status === 'pass'), fail = ended ? rows.filter(r => r.s.status === 'fail') : [], pending = ended ? 0 : rows.length - pass.length;
  const by = (l, f) => [...l].sort((a, b) => f(b) - f(a))[0], act = rows.filter(r => r.acts > 0);
  const L = [`📣 BÁO CÁO TUẦN ${wLabel(mon)} — ${teamName()}`, ''];
  const pct = pass.length + fail.length ? (pass.length / (pass.length + fail.length) * 100).toFixed(0) : '0';
  L.push(`🎯 Tỉ lệ đạt: ${pct}% (${pass.length}/${pass.length + fail.length})`, `✅ Đạt: ${pass.length} · ❌ Chưa đạt: ${fail.length}${pending ? ` · ⏳ Chưa chốt: ${pending}` : ''}`, `🏃 Active: ${act.length}/${tg} thành viên có hoạt động`, '', '🏆 TOP TUẦN NÀY');
  if (act.length) { const a = by(act, r => r.dist), b = by(act, r => r.acts), c = by(act, r => r.mov); L.push(`🥇 KM nhiều nhất: ${a.m.name} — ${fk(a.dist)} km`, `🥈 Hoạt động nhiều nhất: ${b.m.name} — ${b.acts} buổi`, `🥉 Giờ vận động nhiều nhất: ${c.m.name} — ${fmtH(c.mov)}`); }
  const la = by(wa, a => a.dist); if (la) L.push(`🚀 Buổi dài nhất: ${member(la.ath).name} — ${fk(la.dist)} km ${la.sport}`);
  L.push('');
  const medal = i => ['🥇', '🥈', '🥉'][i];
  if (pass.length) { L.push('🌟 TOP 3 HOÀN THÀNH — KM CAO'); [...pass].sort((a, b) => b.dist - a.dist).slice(0, 3).forEach((r, i) => L.push(`${medal(i)} ${r.m.name} — ${fk(r.dist)} km · ${r.acts} buổi`)); L.push('', '⏱️ TOP 3 HOÀN THÀNH — GIỜ CAO'); [...pass].sort((a, b) => b.mov - a.mov).slice(0, 3).forEach((r, i) => L.push(`${medal(i)} ${r.m.name} — ${fmtH(r.mov)} · ${fk(r.dist)} km`)); L.push(''); }
  const dist = wa.reduce((x, a) => x + a.dist, 0), sp = Object.entries(wa.reduce((o, a) => (o[a.sport] = (o[a.sport] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);
  L.push('📊 TỔNG KẾT TUẦN', `• Tổng KM: ${fk(dist)} km`, `• Tổng hoạt động: ${wa.length}`, `• Tổng giờ vận động: ${fmtH(wa.reduce((x, a) => x + a.mov, 0))}`, `• Trung bình mỗi người active: ${fk(act.length ? dist / act.length : 0)} km`);
  if (sp.length) L.push(`• Môn nhiều: ${sp.slice(0, 4).map(([s, n]) => `${s} ×${n}`).join(' · ')}`);
  L.push('');
  if (fail.length) { L.push('⚠️ CHƯA ĐẠT TUẦN NÀY'); fail.forEach(r => L.push(`• ${r.m.name} — ${fk(r.dist)} km / ${r.acts} buổi`)); L.push(''); }
  const vis = visiblePenalties().filter(p => p.status !== 'cancelled'), nw = vis.filter(p => p.mon === mon), pd = vis.filter(p => p.status === 'paid'), s = l => l.reduce((x, p) => x + p.amount, 0);
  L.push('💰 TÀI CHÍNH', `• Phát sinh tuần này: ${fm(s(nw))} (${nw.length} lỗi × ${fm(active().penaltyAmount)})`, `• Tổng phải thu (tích luỹ): ${fm(s(vis))} (${vis.length} lỗi)`, `• Đã thu: ${fm(s(pd))} (${pd.length} khoản)`, `• Còn nợ: ${fm(s(vis.filter(p => p.status === 'pending')))}`, '');
  const ws = weeksOf().filter(w => w <= mon && weekEnded(w)), ca = all.filter(a => mondayOf(a.day) <= mon), pw = S.roster.reduce((x, id) => x + ws.filter(w => S.sums[id + '|' + w]?.status === 'pass').length, 0), ew = S.roster.length * ws.length;
  const cp = S.roster.map(member).map(m => { const a = ca.filter(x => x.ath === m.id); return { m, d: a.reduce((x, y) => x + y.dist, 0), n: a.length, t: a.reduce((x, y) => x + y.mov, 0) }; });
  L.push(`📈 TÍCH LUỸ ${ws.length} TUẦN`, `• Tổng KM cả nhóm: ${fk(ca.reduce((x, a) => x + a.dist, 0))} km`, `• Tổng hoạt động: ${ca.length.toLocaleString('vi-VN')}`, `• Tổng giờ vận động: ${fmtH(ca.reduce((x, a) => x + a.mov, 0))}`, `• Tỉ lệ tuần đạt: ${ew ? (pw / ew * 100).toFixed(0) : 0}% (${pw}/${ew})`);
  if (cp.length) { const a = by(cp, x => x.d), b = by(cp, x => x.n), c = by(cp, x => x.t); L.push(`• 👑 Vua KM tích luỹ: ${a.m.name} — ${fk(a.d)} km`, `• 🔥 Vua hoạt động: ${b.m.name} — ${b.n} buổi`, `• ⏱️ Vua giờ: ${c.m.name} — ${fmtH(c.t)}`); }
  L.push('', 'Cố lên cả nhà tuần tới nhé! 💪');
  return L.join('\n');
}
function opsReport() {
  const mon = ops.reportWeek || addD(curMon(), -7), { y, w } = isoWeek(mon);
  return `<div class="ostack">${card('Weekly Report', '', `<form data-form="report" class="orow end">${field('ISO year', `<input id="rep-y" class="oi mono" inputmode="numeric" value="${y}">`)}${field('ISO week', `<input id="rep-w" class="oi mono" inputmode="numeric" value="${w}">`)}<button class="ob accent">Generate report</button></form>`)}
    ${ops.report ? card('Post text', '', `<pre class="post">${esc(ops.report)}</pre>`, '<button class="ob ghost" data-act="copyReport">Copy post content</button>') : ''}</div>`;
}

/* ---------- guide panel + window chrome ---------- */
const URLS = { home: () => '/', lb: () => `/leaderboard${route.mon && route.mon !== curMon() ? '?period=' + wLabel(route.mon) : ''}`, ath: () => `/athlete/${member(route.id).strv}${route.mon ? `?year=${weekYear(route.mon)}&week=${weekNo(route.mon)}&filter=${athFilter}` : ''}`, rules: () => '/rules', wall: () => '/penalties', stats: () => '/stats', connect: () => `/connect?team=${TEAM.slug}`, connected: () => `/connect/success?team=${TEAM.slug}`, ops: () => route.v === 'team' ? `/operations/teams/${uid('team')}?tab=${route.tab || 'settings'}` : route.v === 'overview' ? '/operations' : `/operations/${route.v}` };
const VIEWS = { home: vHome, lb: vLeaderboard, ath: vAthlete, rules: vRules, wall: vWall, stats: vStats, connect: vConnect, connected: vConnected, strava: vStrava, ops: vOps };
function tasksHTML() {
  let no = 0;
  return `<div class="tasks"><div class="tasks-hd"><h2>${t('Kịch bản demo')}</h2><span>${t('{n}/{total} đã thử', { n: doneCount(), total: TASKS.length })}</span></div>
    ${ROLES.map(([g, gl]) => `<h3>${gl}</h3><ol>${TASKS.filter(x => x.role === g).map(x => { no++; const done = !!S.done[x.id]; return `<li><button class="task ${done ? 'done' : ''}" data-act="task" data-arg="${x.id}"><span class="no">${done ? I.check : no}</span><span class="grow"><b>${x.label}${done ? `<span class="sr">${t(' (đã thử)')}</span>` : ''}</b><small>${x.note}</small></span>${I.chevR}</button></li>`; }).join('')}</ol>`).join('')}</div>`;
}
const roleButtons = () => ROLES.map(([k, l]) => `<button class="${role === k ? 'on' : ''}" data-act="role" data-arg="${k}" aria-pressed="${role === k}">${l}</button>`).join('');
const panelHTML = () => `<div class="panel-top"><a class="back-link" href="/projects/stravaops/">${I.chevL}${t('Case study StravaOps')}</a>${langSwitch()}</div>
  <div class="brand"><img src="assets/logo-light.svg" alt="StravaOps" width="158" height="35"><p>${t('Bản dựng lại tương tác · Next.js & Chrome extension')}</p></div>
  <p class="lead">${t('Giao diện và chữ theo đúng app thật; người, CLB và số liệu là dữ liệu mẫu, chỉ lưu trên trình duyệt này.')}</p>
  <div class="roles" role="group" aria-label="${t('Xem dưới vai trò')}">${roleButtons()}</div><p class="role-desc">${ROLE_DESC[role]}</p>
  ${tasksHTML()}<div class="panel-foot"><button class="link-btn" data-act="reset">${I.refresh}${t('Đặt lại dữ liệu')}</button></div>`;
const mobileBarHTML = () => `<div class="mb-roles" role="group" aria-label="${t('Vai trò')}">${roleButtons()}</div>${langSwitch('dark')}<button class="mb-btn" data-act="guide" aria-label="${t('Hướng dẫn, {n}/{total} kịch bản đã thử', { n: doneCount(), total: TASKS.length })}">${I.help}${doneCount()}/${TASKS.length}</button>`;
function chromeHTML() {
  const tabs = role === 'admin' ? [['site', 'StravaOps Admin']] : [['site', 'StravaOps'], ...(role === 'member' ? [['strava', 'Strava']] : [])];
  const onS = route.s === 'strava';
  return tabs.map(([k, l]) => `<button class="btab ${(k === 'strava') === onS ? 'on' : ''}" data-act="btab" data-arg="${k}" aria-pressed="${(k === 'strava') === onS}"><span class="fav ${k}" aria-hidden="true">${k === 'strava' ? 'S' : ''}</span><span class="ell">${l}</span>${k === 'strava' && S.strava.length ? `<span class="badge-n">${S.strava.length}</span>` : ''}</button>`).join('');
}
function render(resetScroll) {
  const scr = $('#screen'), key = role + JSON.stringify(route);
  const top = !resetScroll && scr.dataset.key === key ? scr.scrollTop : 0, focusId = document.activeElement?.id;
  scr.innerHTML = (VIEWS[route.s] || vHome)();
  scr.dataset.key = key; scr.scrollTop = top;
  const app = $('#app'); app.dataset.theme = theme; app.dataset.surface = route.s === 'ops' ? 'ops' : route.s === 'strava' ? 'strava' : 'site';
  $('#btabs').innerHTML = chromeHTML();
  $('#url').textContent = route.s === 'strava' ? 'strava.com/dashboard' : 'strava-ops.vercel.app' + (URLS[route.s] || URLS.home)();
  $('#panel').innerHTML = panelHTML();
  $('#mobile-bar').innerHTML = mobileBarHTML();
  if (focusId && !resetScroll) document.getElementById(focusId)?.focus({ preventScroll: true });
}

/* ---------- modal ---------- */
let opener = null;
function modal(html, cls = '') {
  const o = $('#modal');
  if (!o.classList.contains('open')) opener = document.activeElement;
  o.innerHTML = `<div class="scrim" data-act="closeModal"></div><div class="dlg ${cls}" role="dialog" aria-modal="true" aria-labelledby="dlg-title">${html}</div>`;
  o.classList.add('open');
  (o.querySelector('.dlg input') || o.querySelector('.dlg button'))?.focus();
}
function closeModal() { const o = $('#modal'); if (!o.classList.contains('open')) return; o.classList.remove('open'); o.innerHTML = ''; opener?.focus?.(); opener = null; }
/** window.confirm() in the real console; same text, OK / Cancel. */
const confirmBox = (text, act, arg) => modal(`<p id="dlg-title" class="cf-t">${esc(text)}</p><div class="actions"><button class="ob ghost" data-act="closeModal">Cancel</button><button class="ob accent" data-act="${act}" data-arg="${arg}">OK</button></div>`, 'ops-dlg');
/** GuestCheckInDialog. Only the display name is kept (in this browser); the phone is validated and dropped. */
function guestDialog(err = {}, vals = {}) {
  modal(`<form data-form="guest"><div class="gd-h"><span class="gd-i" aria-hidden="true">👋</span><div><h2 id="dlg-title">${tk('guest.dialogTitle')}</h2><p>${tk('guest.dialogSubtitle')}</p></div></div>
    <label class="gf"><span>${tk('guest.nameLabel')}</span><input id="g-name" maxlength="80" autocomplete="nickname" placeholder="${tk('guest.namePlaceholder')}" value="${esc(vals.name || S.guest?.name || '')}" ${err.name ? 'aria-invalid="true" aria-describedby="g-ne"' : ''}>${err.name ? `<small id="g-ne" class="ge">${err.name}</small>` : ''}</label>
    <label class="gf"><span>${tk('guest.phoneLabel')}</span><input id="g-phone" class="mono" inputmode="tel" autocomplete="tel" placeholder="${tk('guest.phonePlaceholder')}" value="${esc(vals.phone || '')}" ${err.phone ? 'aria-invalid="true" aria-describedby="g-pe"' : ''}>${err.phone ? `<small id="g-pe" class="ge">${err.phone}</small>` : ''}</label>
    <div class="gd-b"><button type="button" class="g-cancel" data-act="closeModal">${tk('guest.cancel')}</button><button class="g-ok"><span aria-hidden="true">👋</span> ${tk('guest.submit')}</button></div>
    <p class="gd-n">${tk('guest.privacyNote')}</p></form>`, 'guest-dlg');
}

/* ---------- actions ---------- */
const A = {
  closeModal,
  nav: s => {
    if (role === 'admin') return switchRole('guest', { s });
    go({ s }); ({ home: 'home', rules: 'rules' })[s] && markDone(s);
  },
  ath: id => { if (role === 'admin') return switchRole('guest', { s: 'ath', id }); go({ s: 'ath', id }); },
  week: mon => { route = { s: 'lb', mon }; if (mon < curMon()) markDone('lb'); render(); },
  athWeek: mon => { route = { ...route, mon }; render(); },
  athFilter: k => { athFilter = k; if (k !== 'all') markDone('ath'); render(); },
  theme: () => { theme = theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('stravaops-demo-theme', theme); } catch { /* fine */ } render(); },
  btab: k => go(k === 'strava' ? { s: 'strava' } : role === 'admin' ? { s: 'ops', v: route.v || 'overview' } : { s: 'home' }),
  role: r => switchRole(r),
  qr: id => { openQr.has(id) ? openQr.delete(id) : openQr.add(id); markDone('wall'); render(); $(`[data-act=qr][data-arg="${id}"]`)?.focus(); },
  metric: k => { metric = k; markDone('stats'); render(); },
  line: id => { hidden.has(id) ? hidden.delete(id) : hidden.add(id); markDone('stats'); render(); $(`[data-act=line][data-arg="${id}"]`)?.focus(); },
  showAll: () => { hidden.clear(); render(); },
  extLink: () => toast(t('Liên kết ngoài bị tắt trong demo')),
  guestOpen: () => guestDialog(),
  react: arg => {
    const [id, kind] = arg.split('|'), v = viewer();
    if (!v) { pendingTap = { id, kind }; return guestDialog(); }
    react(id, kind, v.key); render();
  },
  oauth: () => { switchRole('member', { s: 'connected' }); markDone('connect'); },
  manualSync: () => {
    syncBtn = { kind: 'busy' }; render();
    setTimeout(() => { const r = syncFromStrava(); syncBtn = { kind: 'ok', added: r.added, dedup: r.dedup }; route = { ...route, mon: curMon() }; markDone('sync'); render(); }, 900);
  },
  // extension card
  extClose: () => { ext.open = false; render(); },
  extSnooze: () => { ext.open = false; extToast('Snoozed for 6h', 'ok'); },
  extSync: () => {
    const stamp = lvl => `[${new Date().toTimeString().slice(0, 8)}][${lvl}]`, me = member(ME);
    ext.busy = true; ext.log = [`${stamp('info')}[sync] GET /api/v3/athlete → ${me.strv}`, `${stamp('info')}[sync] GET /api/public/athletes/${me.strv}/sync-status`]; render();
    setTimeout(() => {
      const r = syncFromStrava(); ext.busy = false;
      ext.log.push(`${stamp('info')}[sync] POST /api/public/sync · added=${r.added} dedup=${r.dedup}`);
      markDone('ext'); extToast(r.added ? `Synced ${r.added} activity (${r.dedup} dedup)` : 'All synced ✓', 'ok');
    }, 900);
  },
  // operations
  opsNav: v => { ops.sync = v === 'overview' ? ops.sync : null; go({ s: 'ops', v }); },
  opsTeam: () => go({ s: 'ops', v: 'team', tab: 'settings' }),
  opsTab: k => { route = { s: 'ops', v: 'team', tab: k }; ops.settingsMsg = ''; ops.rosterMsg = ''; render(true); },
  signOut: () => { opsToken = null; ss.set('stravaops-demo-ops', null); render(true); },
  serverSync: () => { const r = syncFromStrava(); ops.sync = { athletes: S.roster.length, added: r.added, dedup: r.dedup }; render(); },
  penTab: k => { ops.penTab = k; render(); },
  askPaid: id => confirmBox('Mark this penalty as paid?', 'doPaid', id),
  doPaid: id => { closeModal(); setPenalty(id, 'paid'); markDone('paid'); render(); },
  penSet: arg => { const [id, st] = arg.split('|'); setPenalty(id, st); render(); },
  rosterTick: (id, el) => { const s = ops.rosterSel || (ops.rosterSel = new Set(S.roster)); el.checked ? s.add(id) : s.delete(id); ops.rosterMsg = ''; render(); },
  saveRoster: () => {
    const sel = ops.rosterSel || new Set(S.roster), added = [...sel].filter(id => !S.members.some(m => m.id === id));
    added.forEach(id => { const c = CANDIDATES.find(x => x.id === id); S.members.push({ id: c.id, strv: c.strv, name: c.name }); });
    S.roster = [...sel]; S.roster.forEach(id => recompute(id, curMon())); save(); ops.rosterMsg = 'Saved'; ops.rosterSel = null; render();
  },
  resetEditor: () => { ops.editor = JSON.stringify(active(), null, 2); ops.editorMsg = ''; render(); },
  publish: () => {
    const r = publishRuleSet(ops.editor);
    ops.editorMsg = r.ok ? `<p class="mono sm pass">published v${r.v} @ ${new Date().toLocaleTimeString()}</p>` : `<p class="mono sm fail" role="alert">${r.errors.map(esc).join('<br>')}</p>`;
    if (r.ok) { ops.editor = JSON.stringify(active(), null, 2); markDone('rule'); }
    render();
  },
  recompute: () => { ops.rec = recomputeWeek(ops.recWeek || weekOptions()[1].mon); if (ops.rec.ended) markDone('recompute'); render(); },
  copyKey: async () => { try { await navigator.clipboard.writeText(ops.newKey.raw); } catch { const r = document.createRange(); r.selectNodeContents($('#raw-key')); getSelection().removeAllRanges(); getSelection().addRange(r); } },
  savedKey: () => { ops.newKey = null; render(); },
  askRevoke: id => confirmBox('Revoke this API key? Cannot be undone.', 'doRevoke', id),
  doRevoke: id => { revokeKey(id); closeModal(); render(); },
  copyReport: async (_, el) => { try { await navigator.clipboard.writeText(ops.report); el.textContent = '✓ Đã copy'; } catch { const r = document.createRange(); r.selectNodeContents($('.post')); getSelection().removeAllRanges(); getSelection().addRange(r); } },
  // guide
  task: id => {
    const run = {
      home: () => { switchRole('guest', { s: 'home' }); markDone('home'); },
      lb: () => switchRole('guest', { s: 'lb' }),
      ath: () => { athFilter = 'all'; switchRole('guest', { s: 'ath', id: 'm1' }); },
      rules: () => { switchRole('guest', { s: 'rules' }); markDone('rules'); },
      wall: () => switchRole('guest', { s: 'wall' }),
      stats: () => switchRole('guest', { s: 'stats' }),
      wave: () => switchRole('guest', { s: 'ath', id: 'm2' }),
      connect: () => switchRole('guest', { s: 'connect' }),
      sync: () => { syncBtn = { kind: 'idle' }; switchRole('member', { s: 'ath', id: ME }); },
      ext: () => { ext.open = true; switchRole('member', { s: 'strava' }); },
      recompute: () => { ops.rec = null; ops.recWeek = null; switchRole('admin', { s: 'ops', v: 'team', tab: 'recompute' }); },
      paid: () => { ops.penTab = 'pending'; switchRole('admin', { s: 'ops', v: 'team', tab: 'penalties' }); },
      rule: () => { ops.editor = null; ops.editorMsg = ''; switchRole('admin', { s: 'ops', v: 'team', tab: 'rules' }); },
      key: () => switchRole('admin', { s: 'ops', v: 'team', tab: 'keys' }),
      report: () => { ops.report = null; switchRole('admin', { s: 'ops', v: 'team', tab: 'report' }); },
    };
    closeModal(); run[id]();
  },
  guide: () => modal(`<h2 id="dlg-title">${t('Kịch bản demo')}</h2><p class="muted small">${t('Chạm vào một kịch bản để đi thẳng tới màn hình đó.')}</p>${tasksHTML()}<div class="actions"><button class="ob ghost" data-act="reset">${t('Đặt lại dữ liệu')}</button><button class="ob ghost" data-act="closeModal">${t('Đóng')}</button></div>`, 'guide-dlg'),
  reset: () => {
    resetDemo(); openQr.clear(); hidden.clear(); athFilter = 'all'; metric = 'km'; syncBtn = { kind: 'idle' }; ext = { open: true, busy: false, log: [], toasts: [] };
    ops = { ...ops, newKey: null, editor: null, editorMsg: '', rec: null, recWeek: null, report: null, reportWeek: null, rosterSel: null, rosterQ: '', rosterMsg: '', qrLast: null, sync: null, settingsMsg: '' };
    closeModal(); switchRole(role); toast(t('Đã đặt lại dữ liệu demo'), t('Mọi thao tác trước đó đã được xóa.'));
  },
};
function extToast(text, tone) { const x = { text, tone, id: Math.random() }; ext.toasts = [...ext.toasts.slice(-1), x]; render(); setTimeout(() => { ext.toasts = ext.toasts.filter(y => y !== x); if (route.s === 'strava') render(); }, 4000); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.act];
  if (!fn) return;
  if (el.type !== 'checkbox') e.preventDefault();
  fn(el.dataset.arg, el);
});
document.addEventListener('input', e => {
  const k = e.target.dataset.in;
  if (k === 'editor') ops.editor = e.target.value;
  if (k === 'rosterQ') { ops.rosterQ = e.target.value; const pos = e.target.selectionStart; render(); const i = $('[data-in=rosterQ]'); i.focus(); i.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset.in;
  if (k === 'recWeek') { ops.recWeek = e.target.value; ops.rec = null; render(); }
  if (k === 'qr' && e.target.files?.length) { ops.qrLast = uploadQr(); render(); } // the file is never read or sent
});
document.addEventListener('submit', e => {
  const f = e.target.dataset.form; if (!f) return;
  e.preventDefault();
  if (f === 'login') { const v = $('#ops-token').value.trim(); if (!v) return $('#ops-token').focus(); opsToken = v; ss.set('stravaops-demo-ops', v); route = { s: 'ops', v: 'overview' }; render(true); }
  if (f === 'key') { const label = $('#key-label').value.trim(); if (!label) return $('#key-label').focus(); ops.newKey = createKey(label); markDone('key'); render(); $('[data-act=copyKey]')?.focus(); }
  if (f === 'settings') {
    const y = $('#set-y').value.trim(), w = $('#set-w').value.trim(), name = $('#set-name').value.trim();
    if (name) S.teamName = name;
    S.penaltyStart = y && w && +w >= 1 && +w <= 53 ? { y: +y, w: +w } : (!y && !w ? null : S.penaltyStart);
    save(); ops.settingsMsg = 'Saved'; render();
  }
  if (f === 'report') {
    const y = +$('#rep-y').value, w = +$('#rep-w').value;
    if (!(y > 2000 && w >= 1 && w <= 53)) return;
    const jan4 = `${y}-01-04`, mon = addD(mondayOf(jan4), 7 * (w - 1));
    ops.reportWeek = mon; ops.report = buildReport(mon); markDone('report'); render();
  }
  if (f === 'guest') {
    const name = $('#g-name').value.trim(), phone = $('#g-phone').value.replace(/[\s.()-]/g, ''), err = {};
    if (!name) err.name = tk('guest.errName.required'); else if (name.length > 60) err.name = tk('guest.errName.tooLong');
    if (!phone) err.phone = tk('guest.errPhone.required'); else if (!/^\+?\d{8,15}$/.test(phone)) err.phone = tk('guest.errPhone.invalid');
    if (err.name || err.phone) return guestDialog(err, { name, phone: $('#g-phone').value });
    S.guest = { name }; save(); closeModal(); markDone('wave');
    if (pendingTap) { react(pendingTap.id, pendingTap.kind, 'guest'); pendingTap = null; }
    render();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key.toLowerCase() === 'o' && e.shiftKey && (e.metaKey || e.ctrlKey) && route.s === 'strava') { e.preventDefault(); ext.open = !ext.open; render(); }
});
onSync(() => render());

tStatic();
const metaDesc = $('meta[name="description"]');
if (metaDesc) metaDesc.content = t(metaDesc.content);
if (role === 'admin' && !opsToken) { opsToken = OPS_SAMPLE_TOKEN; ss.set('stravaops-demo-ops', opsToken); }
render(true);
