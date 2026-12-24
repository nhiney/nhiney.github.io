'use strict';
/* Smart-Logi demo: the customer portal shell and its pages, rebuilt from apps/portal of the Smart-Logi repo
   (components/shell/*, app/(portal)/{dashboard,shipments,goods,hs-code,hs-code-assistant,document-chat,account}).
   ship.js holds the shipment page (document review, preview, declaration, history). */

Object.assign(EN, {
  'Hướng dẫn demo': 'Demo guide', 'Điều hướng': 'Navigation',
  'Smart-Logi — Demo cổng khách hàng': 'Smart-Logi — Customer portal demo',
  'Cổng khách hàng · dữ liệu mẫu': 'Customer portal · sample data',
  'Bản dựng lại các màn hình thật của cổng khách hàng Smart-Logi từ mã nguồn, chạy với dữ liệu mẫu ngay trên trình duyệt. Chọn vai trò rồi bấm một kịch bản.': 'The real Smart-Logi customer portal screens, rebuilt from the source code and running on sample data in your browser. Pick a role, then a scenario.',
  'Đang xem với vai trò': 'Viewing as', 'Kịch bản': 'Scenarios', '{n}/{t} đã thử': '{n}/{t} tried',
  'Làm lại từ đầu': 'Start over', 'Về trang dự án': 'Back to the project', 'Chạy self-test': 'Run self-test',
  'Tạo, tải chứng từ, sửa giá trị AI đọc, xử lý cảnh báo và soạn tờ khai.': 'Creates shipments, uploads documents, corrects what the AI read, handles warnings and drafts the declaration.',
  'Đánh dấu chứng từ đã kiểm với bản gốc và xác nhận tờ khai từng phần.': 'Marks documents as checked against the original and confirms the declaration section by section.',
  'Có mọi quyền, kể cả chuyển trạng thái lô hàng.': 'Has every permission, including moving shipments between statuses.',
  'Chỉ xem: các nút thao tác bị ẩn, API cũng chặn.': 'Read only: action buttons are hidden, and the API refuses them too.',
  'Kịch bản': 'Scenarios',
  // scenarios
  'Tạo lô hàng mới': 'Create a shipment', 'Mã tự cấp, Việt Nam đúng một phía, ETA không trước ETD.': 'Code issued for you, Vietnam on exactly one side, ETA not before ETD.',
  'Tải vận đơn lên, xem AI đọc': 'Upload the bill of lading, watch the AI read it', 'Quét chứng từ, điền từng trường, nối trường với vị trí trên giấy.': 'Scans the page and fills each field, linked to where it sits on the paper.',
  'Kiểm tra chéo chứng từ': 'Cross-check the documents', 'Sai lệch hiện cạnh các chứng từ ghi khác nhau.': 'Mismatches appear next to the documents that disagree.',
  'Sửa trọng lượng AI đọc sai': 'Fix a weight the AI misread', 'Giấy ghi 4.685 kg, AI đọc 4.085. Sửa tay, giữ giá trị AI để hoàn tác.': 'The paper says 4,685 kg, the AI read 4,085. Correct it; the AI value is kept for undo.',
  'Bỏ qua cảnh báo kèm lý do': 'Dismiss a warning with a reason', 'Bên mua và người nhận hàng ghi khác nhau.': 'The buyer and the consignee are named differently.',
  'Tạo tờ khai nháp': 'Generate the draft declaration', '7 phần + hàng hóa, điền từ chứng từ và danh mục.': '7 sections + goods, filled from documents and the catalog.',
  'Hỏi trợ lý HS Code': 'Ask the HS Code assistant', 'Mô tả quá chung thì trợ lý hỏi lại.': 'Too vague a description gets a follow-up question.',
  'Hỏi đáp chứng từ': 'Document Q&A', 'Tìm trong nội dung đã đọc từ chứng từ.': 'Searches what was read from the documents.',
  'Đánh dấu chứng từ đã kiểm': 'Mark a document as checked', 'Dấu “Đã kiểm” tự thành “Cần kiểm lại” khi nội dung đổi.': 'The checked mark turns into “Check again” when the content changes.',
  'Xác nhận tờ khai từng phần': 'Confirm the declaration section by section', 'Đủ 7/7 phần thì lưu phiên bản mới.': 'All 7 sections confirmed saves a new version.',
  'Chuyển trạng thái lô hàng': 'Move a shipment to another status', 'Mới → Đang xử lý → Đã nộp → Hoàn tất.': 'New → In progress → Submitted → Completed.',
  'Xem bảng điều khiển': 'Open the dashboard', 'Số liệu 30 ngày và hoạt động gần đây.': '30-day figures and recent activity.',
  'Danh mục hàng hóa': 'Goods catalog', 'Hàng đã khai, dùng để điền ô trống cho tờ khai mới.': 'Goods declared before, used to fill blank cells in new declarations.',
  'Xem với quyền chỉ xem': 'Browse with read-only access', 'Không có nút tạo, tải lên hay xác nhận.': 'No create, upload or confirm buttons.',
  // tour hints
  'Bấm “Tải chứng từ lên”, chọn vận đơn mẫu.': 'Click “Upload documents” and pick the sample bill of lading.',
  'Bấm “Kiểm tra chéo chứng từ”.': 'Click “Cross-check documents”.',
  'Bấm biểu tượng bút ở dòng Trọng lượng cả bì và nhập 4685.': 'Click the pencil on the Gross weight row and type 4685.',
  'Chọn “Bỏ qua” ở cảnh báo bên mua/người nhận hàng và nhập lý do.': 'Choose “Dismiss” on the buyer/consignee warning and enter a reason.',
  'Bấm “Tạo tờ khai nháp”.': 'Click “Generate draft declaration”.',
  'Mở từng phần và bấm “Xác nhận phần này”.': 'Open each section and click “Confirm this section”.',
  'Bấm “Đánh dấu đã kiểm” ở khung Kiểm với bản gốc.': 'Click “Mark as checked” in the Check against the original box.',
  'Bấm “Chuyển sang …” ở góc phải.': 'Click “Move to …” at the top right.',
  'Chọn một câu gợi ý, hoặc thử gõ “máy”.': 'Pick a suggestion, or try typing “machine”.',
  'Chọn một câu gợi ý bên dưới.': 'Pick one of the suggestions below.',
  // sample upload
  'Chọn tệp mẫu để tải lên': 'Choose a sample file to upload', 'Demo dùng tệp mẫu thay cho hộp chọn tệp của trình duyệt.': 'The demo uses sample files instead of the browser file picker.',
  'Đủ cả ba loại chứng từ bắt buộc.': 'All three required document types are in.',
  'Hệ thống đang đọc chứng từ này.': 'The system is reading this document.',
  // misc
  'Demo': 'Demo', 'Đã gửi (demo)': 'Sent (demo)', 'Tính năng này cần máy chủ thật nên demo chỉ mô phỏng.': 'This needs the real server, so the demo only simulates it.',
  'Tệp CSV đã được tạo từ danh sách đang lọc.': 'The CSV file was built from the filtered list.',
  'Khách hàng mới': 'New client',
  'trong {n} ngày': 'in {n} days',
  'Không có lô hàng nào để xuất.': 'There are no shipments to export.',
  'Dữ liệu mẫu, thuế suất minh họa': 'Sample data, illustrative rates',
  'Mã lô cần ít nhất 2 ký tự': 'Type at least 2 characters',
  'mẫu': 'sample',
});

/* ---------- preferences and UI state ---------- */
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const anim = () => !RM.matches && typeof gsap !== 'undefined';
const PREF_KEY = 'smart-logi-demo-prefs';
const P = (() => { try { return { theme: 'light', layout: 'centered', collapse: 'icon', ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch { return { theme: 'light', layout: 'centered', collapse: 'icon' }; } })();
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(P)); } catch { /* in memory only */ } };
const V = {
  route: 'shipments', shipId: null, tab: 'review', key: '',
  listQ: '', listView: 'all', listStatus: [], listDir: '', collapsed: null,
  openSec: { declarationInfo: true }, findingsOpen: true, settledOpen: false, armed: null, noteFor: null,
  hsQ: '', hsView: 'table', hsOpen: {}, chat: [], chatBusy: false, qa: [], qaBusy: false, goodsQ: '', loaded: {},
  legend: { exports: true, lookups: true, assistant: true, documents: true },
};
const me = () => USERS[S.role];
const ROUTE_PATH = { dashboard: 'dashboard', shipments: 'shipments', new: 'shipments/new', goods: 'goods', hs: 'hs-code', assistant: 'hs-code-assistant', docchat: 'document-chat', account: 'account' };
// i18n-prefix: nav. header. common. pagination. shipmentsWork.create.
const NAV = [
  { route: 'shipments', icon: 'package', label: () => k('nav.shipments') },
  { route: 'goods', icon: 'book', label: () => k('goodsWork.nav'), perm: 'goods_catalog.read' },
  { route: 'hs', icon: 'search', label: () => k('nav.hsCode') },
  { route: 'assistant', icon: 'sparkles', label: () => k('nav.hsCodeAssistant') },
  { route: 'docchat', icon: 'messages', label: () => k('nav.documentChat') },
  { route: 'dashboard', icon: 'chart', label: () => k('nav.dashboard') },
];
const STEPS = [
  { tab: 'review', icon: 'fileCheck', label: () => k('tabs.review'), sub: () => k('tabs.reviewSubtitle') },
  { tab: 'customs-declaration', icon: 'landmark', label: () => k('tabs.customsDeclaration'), sub: () => k('tabs.customsDeclarationSubtitle') },
  { tab: 'activity', icon: 'history', label: () => k('tabs.activity'), sub: () => k('tabs.activitySubtitle') },
];

/* ---------- guide panel: roles and scenarios ---------- */
const ROLE_DESC = {
  OPERATOR: t('Tạo, tải chứng từ, sửa giá trị AI đọc, xử lý cảnh báo và soạn tờ khai.'),
  APPROVER: t('Đánh dấu chứng từ đã kiểm với bản gốc và xác nhận tờ khai từng phần.'),
  COMPANY_ADMIN: t('Có mọi quyền, kể cả chuyển trạng thái lô hàng.'),
  VIEWER: t('Chỉ xem: các nút thao tác bị ẩn, API cũng chặn.'),
};
const openShip = (id, tab = 'review') => { V.route = 'ship'; V.shipId = id; V.tab = tab; };
const TASKS = [
  { id: 'create', role: 'OPERATOR', title: 'Tạo lô hàng mới', sub: 'Mã tự cấp, Việt Nam đúng một phía, ETA không trước ETD.', run: () => { V.route = 'new'; } },
  { id: 'upload', role: 'OPERATOR', title: 'Tải vận đơn lên, xem AI đọc', sub: 'Quét chứng từ, điền từng trường, nối trường với vị trí trên giấy.', run: () => openShip(FOCUS), hint: ['[data-a="upload"]', 'Bấm “Tải chứng từ lên”, chọn vận đơn mẫu.'] },
  { id: 'check', role: 'OPERATOR', title: 'Kiểm tra chéo chứng từ', sub: 'Sai lệch hiện cạnh các chứng từ ghi khác nhau.', run: () => openShip(FOCUS), hint: ['[data-a="runCheck"]', 'Bấm “Kiểm tra chéo chứng từ”.'] },
  { id: 'correct', role: 'OPERATOR', title: 'Sửa trọng lượng AI đọc sai', sub: 'Giấy ghi 4.685 kg, AI đọc 4.085. Sửa tay, giữ giá trị AI để hoàn tác.', run: () => { openShip(FOCUS); V.after = () => openPreview(docsOf(shipById(FOCUS)).find(d => d.type === 'PACKING_LIST').id, 'totalGrossWeightKg'); }, hint: ['[data-xf="totalGrossWeightKg"] [data-a="editField"]', 'Bấm biểu tượng bút ở dòng Trọng lượng cả bì và nhập 4685.'] },
  { id: 'dismiss', role: 'OPERATOR', title: 'Bỏ qua cảnh báo kèm lý do', sub: 'Bên mua và người nhận hàng ghi khác nhau.', run: () => { ensureDoc(FOCUS, 'BILL_OF_LADING'); openShip(FOCUS); V.findingsOpen = true; }, hint: ['[data-finding="BUYER_PARTY_MISMATCH"] [data-a="dismiss"]', 'Chọn “Bỏ qua” ở cảnh báo bên mua/người nhận hàng và nhập lý do.'] },
  { id: 'generate', role: 'OPERATOR', title: 'Tạo tờ khai nháp', sub: '7 phần + hàng hóa, điền từ chứng từ và danh mục.', run: () => openShip(FOCUS, 'customs-declaration'), hint: ['[data-a="generate"]', 'Bấm “Tạo tờ khai nháp”.'] },
  { id: 'hs', role: 'OPERATOR', title: 'Hỏi trợ lý HS Code', sub: 'Mô tả quá chung thì trợ lý hỏi lại.', run: () => { V.route = 'assistant'; }, hint: ['.samples', 'Chọn một câu gợi ý, hoặc thử gõ “máy”.'] },
  { id: 'docchat', role: 'OPERATOR', title: 'Hỏi đáp chứng từ', sub: 'Tìm trong nội dung đã đọc từ chứng từ.', run: () => { V.route = 'docchat'; }, hint: ['.try', 'Chọn một câu gợi ý bên dưới.'] },
  { id: 'verify', role: 'APPROVER', title: 'Đánh dấu chứng từ đã kiểm', sub: 'Dấu “Đã kiểm” tự thành “Cần kiểm lại” khi nội dung đổi.', run: () => { openShip(FOCUS); V.after = () => openPreview(docsOf(shipById(FOCUS)).find(d => d.type === 'INVOICE').id); }, hint: ['[data-a="verify"]', 'Bấm “Đánh dấu đã kiểm” ở khung Kiểm với bản gốc.'] },
  { id: 'confirm', role: 'APPROVER', title: 'Xác nhận tờ khai từng phần', sub: 'Đủ 7/7 phần thì lưu phiên bản mới.', run: () => { openShip('sh-0431', 'customs-declaration'); V.openSec = { invoice: true }; }, hint: ['[data-a="confirmSec"]', 'Mở từng phần và bấm “Xác nhận phần này”.'] },
  { id: 'status', role: 'COMPANY_ADMIN', title: 'Chuyển trạng thái lô hàng', sub: 'Mới → Đang xử lý → Đã nộp → Hoàn tất.', run: () => openShip('sh-0440'), hint: ['[data-a="moveStatus"]', 'Bấm “Chuyển sang …” ở góc phải.'] },
  { id: 'dashboard', role: 'COMPANY_ADMIN', title: 'Xem bảng điều khiển', sub: 'Số liệu 30 ngày và hoạt động gần đây.', run: () => { V.route = 'dashboard'; } },
  { id: 'goods', role: 'COMPANY_ADMIN', title: 'Danh mục hàng hóa', sub: 'Hàng đã khai, dùng để điền ô trống cho tờ khai mới.', run: () => { V.route = 'goods'; } },
  { id: 'viewer', role: 'VIEWER', title: 'Xem với quyền chỉ xem', sub: 'Không có nút tạo, tải lên hay xác nhận.', run: () => openShip(FOCUS) },
];
const ROLE_ORDER = ['OPERATOR', 'APPROVER', 'COMPANY_ADMIN', 'VIEWER'];

function panelHTML() {
  const done = TASKS.filter(x => S.done[x.id]).length;
  let n = 0;
  return `<div class="panel-top"><a class="back-link" href="/projects/smart-logi/">${I.arrowL}${esc(t('Về trang dự án'))}</a>${langSwitch()}</div>
  <div class="brand"><img src="brand-mark.svg" alt=""><div><h1>Smart-Logi</h1><p>${esc(t('Cổng khách hàng · dữ liệu mẫu'))}</p></div></div>
  <p class="lead">${esc(t('Bản dựng lại các màn hình thật của cổng khách hàng Smart-Logi từ mã nguồn, chạy với dữ liệu mẫu ngay trên trình duyệt. Chọn vai trò rồi bấm một kịch bản.'))}</p>
  <div class="roles" role="group" aria-label="${esc(t('Đang xem với vai trò'))}">${ROLE_ORDER.map(r => `<button type="button" data-a="role" data-role="${r}" aria-pressed="${S.role === r}">${esc(ROLE_NAMES[r])}</button>`).join('')}</div>
  <p class="role-desc"><b>${esc(me().name)}</b> · ${esc(ROLE_DESC[S.role])}</p>
  <div class="tasks"><div class="tasks-hd"><h2>${esc(t('Kịch bản'))}</h2><span>${esc(t('{n}/{t} đã thử', { n: done, t: TASKS.length }))}</span></div>
  ${ROLE_ORDER.map(r => `<h3>${esc(ROLE_NAMES[r])}</h3>${TASKS.filter(x => x.role === r).map(x => { n++; return `<button type="button" class="task ${S.done[x.id] ? 'done' : ''}" data-a="task" data-id="${x.id}"><span class="no">${S.done[x.id] ? I.check : n}</span><span style="flex:1;min-width:0"><b>${esc(t(x.title))}</b><small>${esc(t(x.sub))}</small></span>${I.chevR}</button>`; }).join('')}`).join('')}
  </div>
  <div class="panel-foot"><button type="button" class="link-btn" data-a="reset">${I.rotate}${esc(t('Làm lại từ đầu'))}</button><a class="link-btn" href="#selftest" data-a="selftest">${I.checkCircle}${esc(t('Chạy self-test'))}</a></div>`;
}
function mobileBarHTML() {
  return `<div class="mb-title"><img src="brand-mark.svg" alt="">Smart-Logi</div>${langSwitch('on-dark')}<button type="button" class="mb-btn" data-a="mbTasks">${I.lightbulb}<span class="lbl">${esc(t('Kịch bản'))}</span></button>
  <div class="mb-roles" role="group" aria-label="${esc(t('Đang xem với vai trò'))}">${ROLE_ORDER.map(r => `<button type="button" data-a="role" data-role="${r}" aria-pressed="${S.role === r}">${esc(ROLE_NAMES[r])}</button>`).join('')}</div>`;
}

/* ---------- top bar and sidebar (components/shell) ---------- */
const isDark = () => P.theme === 'dark' || (P.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
function topbarHTML() {
  const unread = notifications().filter(n => !n.read).length + alerts().filter(a => a.count).length;
  const themeIcon = P.theme === 'system' ? I.monitor : P.theme === 'dark' ? I.moon : I.sun;
  return `<button type="button" class="tb-toggle" data-a="toggleSide" aria-label="${k('nav.toggleSidebar')}" aria-expanded="${!sideCollapsed()}">${I.menu}</button>
  <a class="tb-brand" href="#" data-a="nav" data-route="dashboard"><img src="brand-mark.svg" alt=""><div><b>${k('nav.brand')}</b><small>${esc(TENANT)}</small></div></a>
  <button type="button" class="tb-search" data-a="palette" aria-label="${k('header.search')}">${I.search}<span>${k('header.searchLabel')}</span><kbd>⌘K</kbd></button>
  <div class="tb-right">
    <button type="button" class="tb-icon" data-a="bell" aria-label="${k('header.notifications')}" aria-expanded="false">${I.bell}${unread ? `<span class="count">${unread > 99 ? '99+' : unread}</span>` : ''}</button>
    <button type="button" class="tb-icon" data-a="appearance" aria-label="${k('header.appearance')}" aria-expanded="false">${themeIcon}</button>
    <button type="button" class="tb-icon hide-sm" data-a="layout" aria-label="${k('header.layoutPreferences')}" aria-expanded="false">${I.settings}</button>
    <button type="button" class="avatar" data-a="userMenu" aria-label="${k('header.userMenu')}" aria-expanded="false">${esc(initials(me().name))}</button>
  </div>`;
}
const sideCollapsed = () => (V.collapsed ?? (document.getElementById('app').clientWidth < 1000));
function sideHTML() {
  const items = NAV.filter(n => !n.perm || can(n.perm));
  const ship = V.route === 'ship' && shipById(V.shipId);
  const active = V.route === 'ship' || V.route === 'new' ? 'shipments' : V.route;
  return `<ul class="side-nav">${items.map(n => `<li class="${active === n.route ? 'active' : ''}"><button type="button" class="nav-item" data-a="nav" data-route="${n.route}" ${active === n.route ? 'aria-current="page"' : ''} title="${esc(n.label())}">${I[n.icon]}<span>${esc(n.label())}</span></button>
    ${n.route === 'shipments' && ship ? `<div class="steps" role="list" aria-label="${k('tabs.navLabel')}">${STEPS.map(s => `<button type="button" role="listitem" class="step" data-a="tab" data-tab="${s.tab}" ${V.tab === s.tab ? 'aria-current="step"' : ''}><span class="dot"></span>${esc(s.label())}</button>`).join('')}</div>` : ''}</li>`).join('')}</ul>
  <div class="side-foot"><button type="button" class="nav-item" data-a="userMenu" title="${k('nav.settings')}">${I.settings}<span>${k('nav.settings')}</span></button></div>`;
}

/* ---------- shared bits ---------- */
const capsStatus = s => `<span class="caps t-${STATUS_TONE[s]}">${esc(statusLabel(s))}</span>`;
const badgeStatus = s => `<span class="sbadge t-${STATUS_TONE[s]}">${esc(statusLabel(s))}</span>`;
const ACTIVE_STATUSES = ['DRAFT', 'IN_PROGRESS', 'SUBMITTED'];
function etaRel(s) {
  if (!s.eta) return '';
  const d = dayDiff(s.eta), active = ACTIVE_STATUSES.includes(s.status);
  if (!active) return '';
  if (d < 0) return `<span class="eta-rel over">${I.alert}${esc(d === -1 ? k('shipments.etaOverdueYesterday') : k('shipments.etaOverdueDays', { count: -d }))}</span>`;
  if (d <= 7) return `<span class="eta-rel soon">${I.clock}${esc(d === 0 ? k('shipments.etaToday') : d === 1 ? k('shipments.etaTomorrow') : k('shipments.etaInDays', { count: d }))}</span>`;
  return '';
}
const routeHTML = s => `<span class="route">${esc(s.origin)} ${I.arrowR} ${esc(s.dest)}</span>`;
const dirOf = s => (isExportShip(s) ? 'EXPORT' : 'IMPORT');
const dirChip = s => `<span class="dir ${dirOf(s)}">${esc(k('shipmentDirection.' + dirOf(s)))}</span>`;
function progress(s) {
  const docs = docsOf(s), present = REQUIRED_TYPES.filter(tp => docs.some(d => d.type === tp)).length;
  const conf = s.decl ? confirmedCount(s.decl) : 0;
  return { present, conf };
}
function fileIcon(type) {
  return `<svg class="fi" viewBox="0 0 30 36" aria-hidden="true"><path d="M3 1h17l7 7v25a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="var(--card)" stroke="var(--border)" stroke-width="1.5"/><path d="M20 1v7h7" fill="none" stroke="var(--border)" stroke-width="1.5"/><rect x="0" y="19" width="22" height="10" rx="2" fill="var(--destructive)"/><text x="11" y="26.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="Arial">PDF</text></svg>`;
}
const ALERT_WINDOW = 7;
function alerts() {
  const act = S.shipments.filter(s => ACTIVE_STATUSES.includes(s.status) && s.eta);
  return [
    { kind: 'over', count: act.filter(s => dayDiff(s.eta) < 0).length },
    { kind: 'soon', count: act.filter(s => dayDiff(s.eta) >= 0 && dayDiff(s.eta) <= ALERT_WINDOW).length },
  ];
}
function notifications() {
  return S.activity.filter(a => ['status_changed', 'document_uploaded', 'assigned'].includes(a.kind)).slice(0, 6).map((a, i) => ({ ...a, read: S.notifRead || i > 2 }));
}

/* ---------- toasts ---------- */
function toast(title, desc = '', variant = '') {
  const root = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + variant;
  el.innerHTML = `<div><b>${esc(title)}</b>${desc ? `<p>${esc(desc)}</p>` : ''}</div><button type="button" class="x-close" aria-label="${k('common.close')}">${I.x}</button>`;
  const kill = () => { if (!el.isConnected) return; if (anim()) gsap.to(el, { autoAlpha: 0, x: 24, duration: .18, onComplete: () => el.remove() }); else el.remove(); };
  el.querySelector('button').onclick = kill;
  root.append(el);
  while (root.children.length > 3) root.firstElementChild.remove();
  if (anim()) gsap.from(el, { y: 24, autoAlpha: 0, duration: .22, ease: 'power2.out' });
  setTimeout(kill, 4200);
}

/* ---------- overlays: popovers, dialogs, sheets ---------- */
let lastFocus = null;
function closeOverlay() {
  const o = $('#overlay');
  if (!o.childElementCount) return;
  o.innerHTML = '';
  $$('[aria-expanded="true"]', $('#topbar')).forEach(b => b.setAttribute('aria-expanded', 'false'));
  V.onClose?.(); V.onClose = null;
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
}
function openOverlay(html, { focus = true } = {}) {
  lastFocus = document.activeElement;
  $('.tour')?.remove();
  const o = $('#overlay');
  o.innerHTML = html;
  const box = o.querySelector('.dialog, .sheet, .pop, .palette, .preview');
  if (anim() && box) {
    if (box.classList.contains('sheet')) gsap.from(box, { xPercent: 100, duration: .28, ease: 'power3.out' });
    else if (box.classList.contains('pop')) gsap.from(box, { y: -6, autoAlpha: 0, duration: .16, ease: 'power2.out' });
    else gsap.from(box, { scale: .97, autoAlpha: 0, duration: .2, ease: 'power2.out' });
    const scrim = o.querySelector('.scrim');
    if (scrim) gsap.from(scrim, { autoAlpha: 0, duration: .2 });
  }
  if (focus) (o.querySelector('[autofocus]') || o.querySelector('input, textarea, select, button:not(.x-close)') || box)?.focus({ preventScroll: true });
  return o;
}
// A popover anchored under a trigger, inside the app frame.
function openPop(html, anchor, { cls = '', align = 'right' } = {}) {
  const app = $('#app').getBoundingClientRect(), r = anchor.getBoundingClientRect();
  const o = openOverlay(`<div class="pop ${cls}" role="menu">${html}</div>`);
  const pop = o.querySelector('.pop');
  const top = r.bottom - app.top + 6;
  pop.style.top = top + 'px';
  if (align === 'right') pop.style.right = Math.max(8, app.right - r.right) + 'px';
  else pop.style.left = Math.max(8, r.left - app.left) + 'px';
  pop.style.maxHeight = (app.height - top - 12) + 'px';
  pop.style.overflowY = 'auto';
  anchor.setAttribute('aria-expanded', 'true');
  return pop;
}
const dialog = (title, desc, body, foot, cls = '') => openOverlay(`<div class="scrim" data-a="close"></div><div class="dialog ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button type="button" class="x-close" data-a="close" aria-label="${k('common.close')}">${I.x}</button><h2>${esc(title)}</h2>${desc ? `<p class="desc">${esc(desc)}</p>` : ''}${body ? `<div class="dlg-body">${body}</div>` : ''}${foot ? `<div class="dlg-foot">${foot}</div>` : ''}</div>`);
const sheet = (title, body, foot = '', extra = '') => openOverlay(`<div class="scrim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-hd"><b>${esc(title)}</b>${extra}</div><button type="button" class="x-close" data-a="close" aria-label="${k('common.close')}">${I.x}</button><div class="sheet-body">${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}</div>`);
function confirmDialog(title, desc, okLabel, onOk, { danger = false, cancel = k('common.cancel') } = {}) {
  dialog(title, desc, '', `<button type="button" class="btn outline" data-a="close">${esc(cancel)}</button><button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-a="dlgOk">${esc(okLabel)}</button>`);
  V.dlgOk = onOk;
}

/* ---------- rendering ---------- */
function setUrl() {
  const ship = V.route === 'ship' && shipById(V.shipId);
  const path = ship ? `shipments/${ship.code}${V.tab === 'review' ? '' : '?step=' + V.tab}` : ROUTE_PATH[V.route];
  $('#url').innerHTML = `${I.lock}smart-logi.startup.id.vn/<b>${esc(path)}</b>`;
}
let panelScroll = 0;
function render() {
  const app = $('#app');
  app.classList.toggle('dark', isDark());
  app.classList.toggle('collapsed', sideCollapsed());
  const panel = $('#panel');
  panelScroll = panel.scrollTop;
  panel.innerHTML = panelHTML();
  panel.scrollTop = panelScroll;
  $('#mobileBar').innerHTML = mobileBarHTML();
  $('#topbar').innerHTML = topbarHTML();
  $('#side').innerHTML = sideHTML();
  const main = $('#main');
  const key = V.route + '|' + V.shipId + '|' + V.tab;
  const changed = key !== V.key;
  const keep = changed ? 0 : main.scrollTop;
  main.innerHTML = VIEWS[V.route]();
  main.scrollTop = keep;
  setUrl();
  if (changed) {
    V.key = key;
    main.scrollTop = 0;
    if (anim()) gsap.from(main.querySelectorAll('.page > *, .stack > *'), { y: 6, autoAlpha: 0, duration: .28, ease: 'power3.out', stagger: .03, clearProps: 'all' });
  }
  ENTER[V.route]?.(changed);
  if (V.after) { const f = V.after; V.after = null; f(); }
}
const ENTER = {};
const VIEWS = {};
function go(route, extra = {}) {
  closeOverlay();
  Object.assign(V, { route }, extra);
  if (matchMedia('(max-width: 860px)').matches) $('#app').classList.remove('side-open');
  render();
  $('#main').focus({ preventScroll: true });
}

/* ---------- shipments list (app/(portal)/shipments/page.tsx) ---------- */
// i18n-prefix: shipments.quickViews. shipments.etaOverdue
const QUICK = {
  all: () => true,
  mine: s => s.assignee === S.role,
  unassigned: s => !s.assignee,
  dueSoon: s => ACTIVE_STATUSES.includes(s.status) && s.eta && dayDiff(s.eta) >= 0 && dayDiff(s.eta) <= 7,
  overdue: s => ACTIVE_STATUSES.includes(s.status) && s.eta && dayDiff(s.eta) < 0,
};
function listRows() {
  const q = fold(V.listQ).toLowerCase().trim();
  return S.shipments.filter(s => QUICK[V.listView](s)
    && (!V.listStatus.length || V.listStatus.includes(s.status))
    && (!V.listDir || dirOf(s) === V.listDir)
    && (!q || fold(`${s.code} ${s.name} ${s.bl}`).toLowerCase().includes(q)));
}
function listBodyHTML() {
  const rows = listRows();
  if (!rows.length) {
    const filtered = V.listQ || V.listView !== 'all' || V.listStatus.length || V.listDir;
    return `<div style="padding:24px"><div class="empty">${I.packageSearch}<div><b>${k(filtered ? 'shipments.emptyFilteredTitle' : 'shipments.emptyTitle')}</b><p>${k(filtered ? 'shipments.emptyFilteredDescription' : 'shipments.emptyDescription')}</p></div>${filtered ? `<button type="button" class="btn outline sm" data-a="clearFilters">${k('shipments.clearAllFilters')}</button>` : ''}</div></div>`;
  }
  const manage = can('shipment.manage');
  return `<div style="overflow-x:auto"><table class="tbl"><thead><tr>
    <th style="width:210px">${k('shipments.code')}</th><th class="c-name">${k('shipments.nameColumn')}</th><th class="c-client" style="width:200px">${k('shipmentsWork.client')}</th>
    <th class="c-route" style="width:150px">${k('shipments.route')}</th><th class="c-eta" style="width:150px">${k('shipments.eta')}</th><th class="c-assignee" style="width:170px">${k('shipmentsWork.assignee')}</th>
    <th class="c-prog" style="width:170px">${k('shipments.progress')}</th><th class="c-created" style="width:115px">${k('shipments.createdDate')}</th><th style="width:130px">${k('common.status')}</th>${manage ? `<th style="width:52px"><span class="sr">${k('common.actions')}</span></th>` : ''}
  </tr></thead><tbody>${rows.map(s => {
    const c = clientById(s.clientId), pr = progress(s);
    return `<tr data-a="openShip" data-id="${s.id}">
      <td><a class="code-link" href="#" data-a="openShip" data-id="${s.id}">${esc(s.code)}</a>
        <span class="under under-name xs muted ellipsis">${esc(s.name)}</span>
        <span class="under under-client xs muted ellipsis">${esc(c.name)}</span>
        <span class="under under-route xs muted">${routeHTML(s)} · ${dirChip(s)}</span>
        <span class="under under-eta">${s.eta ? `<span class="xs muted">${k('shipments.eta')} ${fmtDate(s.eta)}</span>${etaRel(s)}` : ''}</span></td>
      <td class="c-name"><span class="ellipsis" style="display:block">${esc(s.name)}</span></td>
      <td class="c-client"><span class="ellipsis" style="display:block">${esc(c.name)}</span></td>
      <td class="c-route">${routeHTML(s)}<div style="margin-top:4px">${dirChip(s)}</div></td>
      <td class="c-eta">${s.eta ? fmtDate(s.eta) : '<span class="muted">—</span>'}${etaRel(s)}</td>
      <td class="c-assignee">${s.assignee ? esc(userName(s.assignee)) : `<span class="muted">${k('shipments.info.unassigned')}</span>`}</td>
      <td class="c-prog"><div class="prog"><span>${k('shipments.progressDocuments', { present: pr.present, total: 3 })}</span><span class="bar"><i class="${pr.present === 3 ? 'full' : ''}" style="width:${pr.present / 3 * 100}%"></i></span><span>${s.decl ? k('shipments.progressDeclaration', { confirmed: pr.conf, total: 7 }) : k('shipments.progressNoDeclaration')}</span><span class="bar"><i class="${pr.conf === 7 ? 'full' : ''}" style="width:${pr.conf / 7 * 100}%"></i></span></div></td>
      <td class="c-created tnum">${fmtDate(s.createdAt)}</td>
      <td>${capsStatus(s.status)}</td>
      ${manage ? `<td><button type="button" class="btn ghost icon sm" data-a="rowMenu" data-id="${s.id}" aria-label="${k('shipmentsWork.status.moreActions')}">${I.more}</button></td>` : ''}
    </tr>`;
  }).join('')}</tbody></table></div>
  <div class="list-foot"><span>${k('pagination.range', { from: 1, to: rows.length, total: rows.length })}</span><span>${k('pagination.page', { page: 1, pageCount: 1 })}</span></div>`;
}
VIEWS.shipments = () => {
  const total = S.shipments.length, matching = listRows().length;
  const counts = Object.fromEntries(Object.keys(QUICK).map(q => [q, S.shipments.filter(QUICK[q]).length]));
  const statusLbl = V.listStatus.length ? k('shipments.statusCount', { count: V.listStatus.length }) : `${k('shipments.statusAll')} (${total})`;
  return `<div class="page full">
  <div class="page-hd"><div><h1 class="h1">${k('shipments.title')}</h1><p class="sub">${k('shipments.description')}</p></div>
    <div class="toolbar">
      <span class="count-pill" id="countPill">${k('shipments.matchingOfTotal', { matching, total, label: k('shipments.totalLabel') })}</span>
      <label class="input-wrap"><span class="sr">${k('shipments.searchLabel')}</span>${I.search}<input class="input" id="listQ" type="search" value="${esc(V.listQ)}" placeholder="${k('shipments.searchPlaceholder')}" data-in="listQ"></label>
      <button type="button" class="btn outline" data-a="filters" aria-expanded="false">${I.filter}${k('shipments.filters')}${V.listDir ? ' (1)' : ''}${I.chevD}</button>
      <button type="button" class="btn outline icon" data-a="exportCsv" aria-label="${k('shipments.export.action')}" title="${k('shipments.export.action')}">${I.download}</button>
      ${can('shipment.create') ? `<button type="button" class="btn primary" data-a="nav" data-route="new">${I.plus}${k('shipments.createAction')}</button>` : ''}
    </div></div>
  <div class="card list-card">
    <div class="bar"><button type="button" class="qv" data-a="statusFilter" aria-expanded="false" aria-label="${k('shipments.statusFilterLabel')}">${I.listFilter}${esc(statusLbl)}</button><span class="sep"></span>
      <div role="group" aria-label="${k('shipments.quickViewsLabel')}" style="display:contents">${['all', 'mine', 'unassigned', 'dueSoon', 'overdue'].map(q => `<button type="button" class="qv" data-a="quick" data-q="${q}" aria-pressed="${V.listView === q}">${k('shipments.quickViews.' + q)}${q === 'all' ? '' : ` <span class="n">${counts[q]}</span>`}</button>`).join('')}</div></div>
    <div id="listBody">${V.loaded.list ? listBodyHTML() : skeletonRows(7)}</div>
  </div></div>`;
};
const skeletonRows = n => `<div style="padding:8px 16px">${Array.from({ length: n }, () => `<div style="display:flex;gap:16px;align-items:center;padding:14px 0;border-bottom:1px solid var(--border)"><div class="skel" style="height:16px;width:140px"></div><div class="skel" style="height:14px;flex:1"></div><div class="skel" style="height:22px;width:90px"></div></div>`).join('')}</div>`;
ENTER.shipments = () => {
  if (!V.loaded.list) setTimeout(() => { V.loaded.list = true; if (V.route === 'shipments') { $('#listBody').innerHTML = listBodyHTML(); if (anim()) gsap.from('#listBody tbody tr', { autoAlpha: 0, y: 4, duration: .25, stagger: .03, clearProps: 'all' }); } }, 380);
};
function refreshList() {
  $('#listBody').innerHTML = listBodyHTML();
  $('#countPill').textContent = k('shipments.matchingOfTotal', { matching: listRows().length, total: S.shipments.length, label: k('shipments.totalLabel') });
}

/* ---------- new shipment (shipments/new/NewShipmentForm.tsx) ---------- */
VIEWS.new = () => {
  if (!can('shipment.create')) return `<div class="page"><div class="empty">${I.lock}<div><b>${k('shipmentsWork.create.noPermissionTitle')}</b><p>${k('shipmentsWork.create.noPermissionDescription')}</p></div></div></div>`;
  const f = V.form || (V.form = { code: '', name: '', clientId: '', newClient: false, clientName: '', clientTax: '', origin: '', dest: 'VN', mode: 'SEA', etd: '', eta: '', bl: '', assignee: S.role === 'VIEWER' ? '' : S.role, note: '' });
  const e = V.formErr || {};
  const err = x => (e[x] ? `<small class="err" role="alert">${esc(e[x])}</small>` : '');
  const countries = (sel, name) => `<select class="input ${e[name] ? 'err' : ''}" data-f="${name}" aria-invalid="${!!e[name]}"><option value="">${k('goodsWork.originPlaceholder')}</option>${Object.entries(COUNTRIES).map(([c, n]) => `<option value="${c}" ${sel === c ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const dir = f.origin && f.dest && (f.origin === 'VN') !== (f.dest === 'VN') ? (f.origin === 'VN' ? 'directionExport' : 'directionImport') : '';
  return `<div class="page"><div class="page-hd"><div><button type="button" class="back" data-a="nav" data-route="shipments">${I.arrowL}${k('shipments.backToList')}</button><h1 class="h1" style="margin-top:10px">${k('shipments.createTitle')}</h1><p class="sub">${k('shipments.createDescription')}</p></div></div>
  <form class="card form-card" id="newForm" novalidate>
    <div class="form-grid">
      <div class="form-sec">${k('shipments.detailsSection')}</div>
      <label class="field"><span>${k('shipmentsWork.create.codeLabel')}</span><input class="input ${e.code ? 'err' : ''}" data-f="code" value="${esc(f.code)}" placeholder="${k('shipmentsWork.create.codePlaceholder')}" maxlength="40">${err('code') || `<small>${k('shipmentsWork.create.codeHint')}</small>`}</label>
      <label class="field"><span>${k('shipments.nameColumn')}<i class="req">*</i></span><input class="input ${e.name ? 'err' : ''}" data-f="name" value="${esc(f.name)}" maxlength="120" aria-required="true">${err('name')}</label>
      <div class="field wide"><span>${k('shipmentsWork.client')}<i class="req">*</i></span>
        ${f.newClient ? `<div style="display:grid;grid-template-columns:2fr 1fr;gap:10px"><input class="input ${e.client ? 'err' : ''}" data-f="clientName" value="${esc(f.clientName)}" placeholder="${k('shipmentsWork.create.newClientName')}" aria-label="${k('shipmentsWork.create.newClientName')}"><input class="input ${e.clientTax ? 'err' : ''}" data-f="clientTax" value="${esc(f.clientTax)}" placeholder="${k('shipmentsWork.create.newClientTaxCode')}" aria-label="${k('shipmentsWork.create.newClientTaxCode')}"></div><small>${k('shipmentsWork.create.newClientHint')}</small>${err('client')}${err('clientTax')}<button type="button" class="btn link xs" data-a="newClient" data-v="0" style="justify-self:start">${k('shipmentsWork.create.pickExistingClient')}</button>`
        : `<select class="input ${e.client ? 'err' : ''}" data-f="clientId"><option value="">${k('shipmentsWork.create.clientPlaceholder')}</option>${S.clients.map(c => `<option value="${c.id}" ${f.clientId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>${err('client')}<button type="button" class="btn link xs" data-a="newClient" data-v="1" style="justify-self:start">${I.plus}${k('shipmentsWork.create.newClient')}</button>`}</div>
      <label class="field"><span>${k('shipments.originCountry')}<i class="req">*</i></span>${countries(f.origin, 'origin')}${err('origin')}</label>
      <label class="field"><span>${k('shipments.destinationCountry')}<i class="req">*</i></span>${countries(f.dest, 'dest')}${err('dest')}</label>
      <div class="wide dir-hint" aria-live="polite">${dir ? `${k('shipmentsWork.create.directionLabel')} <b>${k('shipmentsWork.create.' + dir)}</b>` : ''}</div>
      <label class="field"><span>${k('shipments.info.transportMode')}</span><select class="input" data-f="mode">${['SEA', 'AIR', 'ROAD', 'RAIL'].map(m => `<option value="${m}" ${f.mode === m ? 'selected' : ''}>${k('transportMode.' + m)}</option>`).join('')}</select></label>
      <label class="field"><span>${k('shipments.info.transportDocumentNumber')}</span><input class="input" data-f="bl" value="${esc(f.bl)}" maxlength="60"></label>
      <label class="field"><span>${k('shipments.info.etd')}</span><input class="input" type="date" data-f="etd" value="${esc(f.etd)}"></label>
      <label class="field"><span>${k('shipments.etaLabel')}</span><input class="input ${e.eta ? 'err' : ''}" type="date" data-f="eta" value="${esc(f.eta)}">${err('eta')}</label>
      <label class="field"><span>${k('shipmentsWork.assignee')}</span><select class="input" data-f="assignee"><option value="">${k('shipmentsWork.create.assigneePlaceholder')}</option>${['OPERATOR', 'OP2', 'APPROVER', 'COMPANY_ADMIN'].map(u => `<option value="${u}" ${f.assignee === u ? 'selected' : ''}>${esc(userName(u))}</option>`).join('')}</select></label>
      <label class="field wide"><span>${k('common.notesOptional')}</span><textarea class="input" data-f="note" maxlength="2000" placeholder="${k('shipmentsWork.create.notesPlaceholder')}">${esc(f.note)}</textarea><small>${k('shipmentsWork.create.attachHint')}</small></label>
    </div>
    <div class="form-foot"><button type="button" class="btn outline" data-a="cancelNew">${k('shipments.create.cancelAction')}</button><button type="submit" class="btn primary">${I.plus}${k('shipments.createAction')}</button></div>
  </form></div>`;
};

/* ---------- dashboard (app/(portal)/dashboard) ---------- */
// i18n-prefix: dashboard. activity.sentence. activity.kind.
const DAYS = 30;
const SERIES = [
  { id: 'exports', key: 'dashboard.statDeclarationExports', color: 'var(--trend-1)', icon: 'fileText' },
  { id: 'lookups', key: 'dashboard.statHsLookups', color: 'var(--trend-2)', icon: 'scanSearch' },
  { id: 'assistant', key: 'dashboard.statAssistantSessions', color: 'var(--trend-3)', icon: 'messageCircle' },
  { id: 'documents', key: 'dashboard.statDocumentsUploaded', color: 'var(--trend-4)', icon: 'layers' },
];
// Synthetic daily counts: a fixed pseudo-random series so the chart is the same on every visit.
const TREND = (() => {
  let x = 7;
  const r = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  return Array.from({ length: DAYS }, (_, i) => {
    const weekday = addDays(i - DAYS + 1).getDay(), w = weekday === 0 || weekday === 6 ? .3 : 1;
    return { day: dkey(addDays(i - DAYS + 1)), exports: Math.round(r() * 3 * w), lookups: Math.round((2 + r() * 9) * w), assistant: Math.round((1 + r() * 5) * w), documents: Math.round((1 + r() * 7) * w) };
  });
})();
const PREV = { exports: 31, lookups: 164, assistant: 82, documents: 96 };
function trendBadge(now, prev) {
  if (!now && !prev) return `<span class="badge outline muted trend">${I.minus}${k('dashboard.trendNone')}</span>`;
  if (!prev) return `<span class="badge t-neutral muted">${k('dashboard.trendNew')}</span>`;
  const pct = Math.round((now - prev) / prev * 100);
  if (!pct) return `<span class="badge outline trend">${I.minus}${k('dashboard.trendFlat')}</span>`;
  return `<span class="badge outline trend tnum ${pct > 0 ? 'up' : 'down'}">${pct > 0 ? I.arrowUp : I.arrowDown}${Math.min(Math.abs(pct), 999)}%</span>`;
}
const SENTENCE = { created: 'activity.sentence.created', updated: 'activity.sentence.updated', assigned: 'activity.sentence.assigned', status_changed: 'activity.sentence.status_changed', document_uploaded: 'activity.sentence.document_uploaded', document_deleted: 'activity.sentence.document_deleted' };
function relTime(ts) {
  const m = Math.round((Date.now() - ts) / 6e4);
  if (m < 1) return L('vừa xong', 'just now');
  if (m < 60) return L(`${m} phút trước`, `${m} min ago`);
  const h = Math.round(m / 60);
  if (h < 24) return L(`${h} giờ trước`, `${h} h ago`);
  const d = Math.round(h / 24);
  return L(`${d} ngày trước`, `${d} days ago`);
}
VIEWS.dashboard = () => {
  const sums = Object.fromEntries(SERIES.map(s => [s.id, TREND.reduce((a, d) => a + d[s.id], 0)]));
  sums.documents += S.docs.filter(d => Date.now() - d.uploadedAt < 864e5).length;
  const acts = S.activity.slice(0, 8);
  return `<div class="page"><div class="dash">
  <div class="page-hd" style="margin-bottom:24px"><div><h1 class="h1 lg">${esc(TENANT)}</h1><p class="sub" style="font-size:14px">${k('dashboard.description')}</p></div><span class="live"><span class="pulse"></span>${k('dashboard.statusActive')}</span></div>
  <div class="stack" style="gap:24px">
    <div class="metrics">${SERIES.map(s => `<div class="metric"><span class="ic">${I[s.icon]}</span><span class="lbl">${k(s.key)}</span><div class="val"><b class="tnum" data-count="${sums[s.id]}">${anim() ? 0 : nf(sums[s.id])}</b>${trendBadge(sums[s.id], PREV[s.id])}</div><span class="foot">${k('dashboard.statPeriod')}</span></div>`).join('')}</div>
    <section><div class="sec-title"><h2>${k('dashboard.toolsTitle')}</h2><p>${k('dashboard.toolsDescription')}</p></div>
      <div class="tools">${[['shipments', 'package', 'toolShipments'], ['hs', 'scanSearch', 'toolHsCode'], ['assistant', 'sparkles', 'toolHsAssistant']].map(([r, ic, key]) => `<button type="button" class="tool" data-a="nav" data-route="${r}"><span class="ic">${I[ic]}</span><span><b>${k('dashboard.' + key)}</b><p>${k('dashboard.' + key + 'Description')}</p></span><span class="open">${k('common.open')}${I.chevR}</span></button>`).join('')}</div></section>
    <section class="card chart-card"><h2 style="font-size:16px;font-weight:600">${k('dashboard.trendChartTitle')}</h2><p class="sub" style="margin-top:2px">${k('dashboard.trendChartDescription')}</p>
      <div class="legend">${SERIES.map(s => `<button type="button" data-a="legend" data-s="${s.id}" aria-pressed="${V.legend[s.id]}"><i style="background:${s.color}"></i>${k(s.key)}</button>`).join('')}</div>
      <div class="chart" id="chart">${chartSVG()}</div></section>
    <section class="card"><div class="card-hd"><div><h2 style="font-size:18px">${k('dashboard.activityTitle')}</h2><p>${k('dashboard.activityDescription')}</p></div><button type="button" class="btn ghost sm" data-a="nav" data-route="shipments">${k('dashboard.viewAll')}${I.arrowR}</button></div>
      <ul class="act-list">${acts.map((a, i) => { const s = shipById(a.sid); const doc = a.kind.startsWith('document'); return `<li><button type="button" class="act-row" data-a="actDetail" data-i="${i}"><span class="ic">${doc ? I.fileText : I.package}</span><span class="grow"><p><b>${esc(userName(a.by) || k('dashboard.activitySystem'))}</b> <span>${esc(k(SENTENCE[a.kind]))}</span> <span class="badge t-neutral" style="font-size:11px">${k(doc ? 'dashboard.activityEntityDocument' : 'dashboard.activityEntityShipment')}</span></p><small>${esc(s.code)} · ${esc(relTime(a.t))}</small></span><span class="avatar av-col">${esc(initials(userName(a.by) || 'S L'))}</span>${I.chevR}</button></li>`; }).join('')}</ul></section>
  </div></div></div>`;
};
function chartSVG() {
  const on = SERIES.filter(s => V.legend[s.id]);
  const max = Math.max(1, ...TREND.map(d => on.reduce((a, s) => a + d[s.id], 0)));
  const top = Math.ceil(max / 4) * 4, W = 1000, H = 250, left = 32, bw = (W - left) / DAYS;
  const ticks = [0, 1, 2, 3, 4].map(i => top / 4 * i);
  const y = v => H - 20 - (v / top) * (H - 30);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${k('dashboard.trendChartTitle')}">
    <g class="grid">${ticks.map(v => `<line x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}</g>
    <g class="ax">${ticks.map(v => `<text x="${left - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${TREND.map((d, i) => (i % 6 === 2 ? `<text x="${left + bw * i + bw / 2}" y="${H - 2}" text-anchor="middle">${fmtDate(d.day).slice(0, 5)}</text>` : '')).join('')}</g>
    ${TREND.map((d, i) => { let acc = 0; const x = left + bw * i + bw * .2, w = Math.min(14, bw * .6); return `<g class="col" data-i="${i}"><rect class="bg" x="${left + bw * i}" y="0" width="${bw}" height="${H - 20}" fill="transparent"/>${on.map(s => { const h = (d[s.id] / top) * (H - 30); acc += h; return d[s.id] ? `<rect class="bar-seg" x="${x}" y="${H - 20 - acc}" width="${w}" height="${h}" rx="1.5" fill="${s.color}"/>` : ''; }).join('')}</g>`; }).join('')}
  </svg><div class="tip" id="tip" hidden></div>`;
}
ENTER.dashboard = changed => {
  if (!changed || !anim()) return;
  $$('[data-count]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.count, duration: 1.1, ease: 'power3.out', onUpdate: () => { el.textContent = nf(Math.round(o.v)); } }); });
  gsap.from('#chart .col', { scaleY: 0, transformOrigin: '50% 100%', duration: .6, ease: 'power2.out', stagger: .012 });
};
function chartHover(e) {
  const col = e.target.closest?.('.col'); const tip = $('#tip');
  if (!tip) return;
  if (!col) { tip.hidden = true; return; }
  const d = TREND[+col.dataset.i], box = $('#chart').getBoundingClientRect(), r = col.getBoundingClientRect();
  const date = fromKey(d.day).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  tip.innerHTML = `<b>${esc(date)}</b>${SERIES.filter(s => V.legend[s.id]).sort((a, b) => d[b.id] - d[a.id]).map(s => `<div><i style="background:${s.color}"></i><span>${k(s.key)}</span><em>${d[s.id]}</em></div>`).join('')}`;
  tip.hidden = false;
  const x = r.left - box.left + r.width + 8;
  tip.style.left = Math.min(x, box.width - 200) + 'px';
  tip.style.top = '8px';
}

/* ---------- HS code lookup (app/(portal)/hs-code) ---------- */
// i18n-prefix: hsCode.level hsCode.rateName. hsCode.rateHint. hsCode.agreementName.
const LEVEL_KEY = { SECTION: 'hsCode.levelSection', CHAPTER: 'hsCode.levelChapter', HEADING: 'hsCode.levelHeading', SUBHEADING: 'hsCode.levelSubheading', COMMODITY: 'hsCode.levelCommodity' };
const lvl = x => `<span class="lvl ${x.level}">${k(LEVEL_KEY[x.level])}</span>`;
function hsMatches() {
  const q = fold(V.hsQ).toLowerCase().trim();
  if (!q) return HS_TREE.filter(x => x.level === 'COMMODITY' || x.level === 'HEADING');
  const digits = q.replace(/[^0-9]/g, '');
  return HS_TREE.filter(x => (digits.length >= 2 && x.code.replace(/\D/g, '').startsWith(digits)) || fold(x.vi + ' ' + x.en).toLowerCase().includes(q) || (x.kw || []).some(w => q.includes(w) || w.includes(q)));
}
function hsBodyHTML() {
  if (V.hsView === 'tree') {
    const kids = id => HS_TREE.filter(x => x.parent === id);
    const row = (x, top) => { const has = kids(x.id).length, open = V.hsOpen[x.id]; return `<div><button type="button" class="tree-row ${top ? 'top' : ''}" data-a="${has ? 'hsToggle' : 'hsOpen'}" data-id="${x.id}" ${has ? `aria-expanded="${!!open}"` : ''}>${has ? `<svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>` : '<span style="width:16px;display:grid;place-items:center"><span style="width:6px;height:6px;border-radius:50%;background:var(--border)"></span></span>'}<span class="${top ? 'code-top' : 'hs-code'}">${esc(x.level === 'SECTION' ? k('hsCode.levelSection') + ' ' + x.code : x.code)}</span><span style="flex:1;min-width:0"><b>${esc(hsTitle(x))}</b>${LANG === 'vi' ? `<span class="t-en xs muted" style="display:block">${esc(x.en)}</span>` : ''}</span>${top ? '' : lvl(x)}</button>${has && open ? `<div class="tree-kids">${kids(x.id).map(c => row(c, false)).join('')}</div>` : ''}</div>`; };
    return `<div class="tree">${HS_TREE.filter(x => !x.parent).map(x => row(x, true)).join('')}</div>`;
  }
  const rows = hsMatches();
  if (!rows.length) return `<div style="padding:24px"><div class="empty">${I.search}<div><b>${k('hsCode.noResults')}</b><p>${k('hsCode.noResultsHint')}</p></div></div></div>`;
  return `<table class="tbl plain hs-tbl"><thead><tr><th style="width:8.5rem">${k('hsCode.code')}</th><th style="width:8.5rem" class="c-type">${k('hsCode.level')}</th><th>${k('hsCode.label')}</th><th style="width:7rem" class="c-date">${k('hsCode.unit')}</th><th style="width:3rem"><span class="sr">${k('hsCode.actions')}</span></th></tr></thead>
  <tbody>${rows.map(x => `<tr data-a="hsOpen" data-id="${x.id}" style="cursor:pointer"><td><span class="hs-code">${esc(x.code)}</span></td><td class="c-type">${lvl(x)}</td><td><span style="font-size:13px">${esc(hsTitle(x))}</span>${LANG === 'vi' ? `<span class="t-en">${esc(x.en)}</span>` : ''}</td><td class="c-date mono xs muted">${esc(hsUnit(x))}</td><td><span class="btn ghost icon sm" aria-hidden="true">${I.chevR}</span></td></tr>`).join('')}</tbody></table>
  <div class="list-foot"><span>${k('table.showingRange', { from: 1, to: rows.length, total: rows.length, label: '' })}</span><span>${k('table.pageOf', { page: 1, pageCount: 1 })}</span></div>`;
}
VIEWS.hs = () => `<div class="page"><div class="narrow">
  <div class="center-hd"><h1 class="h1 lg">${k('hsCode.title')}</h1><p>${k('hsCode.description')}</p></div>
  <label class="hs-search"><span class="sr">${k('hsCode.searchPlaceholder')}</span>${I.search}<input id="hsQ" type="search" value="${esc(V.hsQ)}" placeholder="${k('hsCode.searchPlaceholder')}" data-in="hsQ" autocomplete="off"></label>
  <div class="hs-info"><p>${I.info}${esc(t('Dữ liệu mẫu, thuế suất minh họa'))} · ${HS_LINES.length} ${k('hsCode.levelCommodity').toLowerCase()}</p>
    <div class="seg" role="group" aria-label="${k('hsCode.viewMode')}"><button type="button" data-a="hsView" data-v="table" aria-pressed="${V.hsView === 'table'}">${I.layoutList}${k('hsCode.tableView')}</button><button type="button" data-a="hsView" data-v="tree" aria-pressed="${V.hsView === 'tree'}">${I.folderTree}${k('hsCode.treeView')}</button></div></div>
  <div class="card" id="hsBody">${hsBodyHTML()}</div></div></div>`;
function openHs(id) {
  const x = HS_TREE.find(h => h.id === id);
  const path = []; for (let p = x; p; p = HS_TREE.find(h => h.id === p.parent)) path.unshift(p);
  const kids = HS_TREE.filter(h => h.parent === id);
  const rates = x.rates ? `<section><h3 style="font-size:14px;font-weight:600;margin-bottom:10px">${k('hsCode.keyRates')}</h3><div class="rates">${Object.entries(x.rates).map(([key, v]) => `<div class="rate"><span class="rk">${esc(k('hsCode.rateName.' + key))}</span> <span class="mono xs" style="background:var(--muted);border-radius:4px;padding:1px 5px">${esc(rateCode(key))}</span>${DICT['hsCode.rateHint.' + key] ? `<small>${esc(k('hsCode.rateHint.' + key))}</small>` : ''}<div class="rv ${v === '0' ? 'zero' : ''}">${esc(v)}%</div></div>`).join('')}</div></section>
    <section><h3 style="font-size:14px;font-weight:600;margin-bottom:10px">${k('hsCode.importAgreementRates')}</h3><ul class="agr">${Object.entries(x.fta).map(([key, v]) => `<li><span class="key">${esc(key)}</span><span class="nm">${esc(k('hsCode.agreementName.' + key))}</span><span class="rv">${esc(v)}%</span></li>`).join('')}</ul></section>
    <section class="card"><div class="card-hd" style="padding:12px 16px;background:color-mix(in srgb,var(--muted) 30%,transparent)"><h2 style="font-size:14px">${k('hsCode.policyTitle')}</h2></div><div style="padding:14px 16px;font-size:13px;display:flex;gap:8px">${x.policy ? `<span style="color:var(--warning)">${I.shieldAlert}</span>${esc(x.policy)}` : `<span style="color:var(--success)">${I.checkCircle}</span>${k('hsCode.noPolicy')}`}</div></section>
    <p class="disclaimer">${I.info}<span>${k('hsCode.tariffDisclaimer')} ${esc(t('Dữ liệu mẫu, thuế suất minh họa'))}.</span></p>` : '';
  sheet(k('hsCode.detailTitle'), `<div><p class="xs muted" style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">${path.map(p => esc(p.code)).join(' › ')}</p><div style="margin-top:10px">${lvl(x)}</div>
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:8px"><span class="hs-big">${esc(x.level === 'SECTION' ? k('hsCode.levelSection') + ' ' + x.code : x.code)}</span><button type="button" class="btn outline xs" data-a="copyHs" data-code="${esc(x.code)}">${I.copy}${k('hsCode.copyCode')}</button></div>
    <p style="margin-top:12px;font-size:18px;font-weight:600">${esc(hsTitle(x))}</p>${LANG === 'vi' ? `<p class="muted" style="font-size:13px">${esc(x.en)}</p>` : ''}
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">${kids.length ? `<span class="badge t-neutral">${k('hsCode.chipChildren', { count: kids.length })}</span>` : ''}${x.unit ? `<span class="badge t-neutral">${k('hsCode.chipUnit', { unit: hsUnit(x) })}</span>` : ''}</div></div>
    ${rates}${kids.length ? `<section><ul class="agr">${kids.map(c => `<li style="cursor:pointer" data-a="hsOpen" data-id="${c.id}"><span class="hs-code">${esc(c.code)}</span><span class="nm">${esc(hsTitle(c))}</span>${I.chevR}</li>`).join('')}</ul></section>` : ''}`,
  `<button type="button" class="btn outline" data-a="close">${k('hsCode.close')}</button>${x.level === 'COMMODITY' ? `<button type="button" class="btn primary" data-a="askAi" data-code="${esc(x.code)}">${I.sparkles}${k('hsCode.askAi')}</button>` : ''}`);
}

/* ---------- HS code assistant (app/(portal)/hs-code-assistant) ---------- */
// i18n-prefix: hsAssistant.
const ASK_AGAIN = () => L('Mô tả này còn chung quá nên chưa thể chọn mã. Bạn cho biết thêm: hàng làm bằng chất liệu gì, dùng để làm gì, chạy điện hay không? Ví dụ: “máy xay sinh tố 600W, cối thủy tinh”.', 'That description is too general to pick a code. Tell me more: what is it made of, what is it for, does it run on electricity? For example: “600W blender with a glass jar”.');
function hsAnswerHTML(res) {
  if (res.ask) return `<p>${esc(ASK_AGAIN())}</p>`;
  if (!res.results.length) return `<p>${k('hsAssistant.noSuggestions')}</p>`;
  return `<p>${esc(L('Dựa trên mô tả, đây là các mã phù hợp trong biểu thuế:', 'Based on the description, these lines of the tariff fit:'))}</p><div class="hs-ans">${res.results.map(x => `<div class="blk"><div class="l1"><b>${k('hsAssistant.codeLabel')}</b><code>${esc(x.code)}</code><span class="badge ${x.high ? 't-success' : 't-neutral'}">${k(x.high ? 'hsAssistant.confidenceHigh' : 'hsAssistant.confidenceNormal')}</span>${x.policy ? `<span class="badge t-warning">${k('hsAssistant.policyLicensed')}</span>` : ''}</div>
    <ul><li><b>${k('hsAssistant.descriptionLabel')}:</b> ${esc(hsTitle(x))}</li><li><b>${k('hsAssistant.unitLabel')}:</b> ${esc(hsUnit(x))}</li><li><b>${esc(L('Thuế suất', 'Duty rates'))}:</b> ${Object.entries(x.rates).map(([key, v]) => `${esc(rateCode(key))} ${esc(v)}%`).join(' · ')}</li></ul>
    <button type="button" class="btn link xs" style="margin-top:6px" data-a="hsOpen" data-id="${x.id}">${esc(L('Tra cứu chi tiết', 'View Details'))}</button></div>`).join('')}
    <p class="note">${esc(L('Đã đối chiếu với biểu thuế mẫu của demo. Quyết định cuối cùng thuộc về người khai.', "Checked against the demo's sample tariff. The final choice is the declarant's."))}</p></div>`;
}
VIEWS.assistant = () => {
  const samples = [L('Máy xay sinh tố 600W, cối thủy tinh 1,5 lít', '600W blender with a 1.5 L glass jar'), L('Áo thun nam cotton dệt kim', "Men's knitted cotton T-shirt"), L('Nồi cơm điện 1,8 lít', '1.8 L electric rice cooker'), L('Máy', 'Machine')];
  return `<div class="page" style="height:100%;padding-bottom:12px"><div class="chat">
  <div class="chat-hd"><span class="bot-av">${I.bot}</span><div style="flex:1"><h1>${k('hsAssistant.title')}</h1><p>${k('hsAssistant.subtitle')}</p></div>${V.chat.length ? `<button type="button" class="btn outline sm" data-a="newChat">${I.refresh}${k('hsAssistant.newChat')}</button>` : ''}</div>
  <div class="chat-scroll" id="chatScroll">${V.chat.length ? V.chat.map(m => m.me ? `<div class="msg me"><span class="av">${I.user}</span><div class="bubble">${esc(m.text)}</div></div>` : `<div class="msg bot"><span class="av">${I.bot}</span><div class="bubble">${m.html}</div></div>`).join('') + (V.chatBusy ? `<div class="msg bot"><span class="av">${I.bot}</span><span class="thinking"><i></i><i></i><i></i>${k('hsAssistant.thinking')}</span></div>` : '')
    : `<div class="chat-empty"><span class="bot-av">${I.bot}</span><div><h2>${k('hsAssistant.emptyTitle')}</h2><p>${k('hsAssistant.emptyDescription')}</p></div><div class="samples"><span>${I.lightbulb}${k('hsAssistant.suggestionsTitle')}</span>${samples.map(s => `<button type="button" data-a="askHs" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`}</div>
  <form class="chat-input" id="chatForm"><input class="input" id="chatIn" maxlength="1000" placeholder="${k('hsAssistant.inputPlaceholder')}" aria-label="${k('hsAssistant.inputPlaceholder')}" ${V.chatBusy ? 'disabled' : ''}><button type="submit" class="btn primary" style="height:44px" ${V.chatBusy ? 'disabled' : ''}>${I.send}${k('hsAssistant.send')}</button></form>
  <p class="chat-note">${k('hsAssistant.disclaimer')}</p></div></div>`;
};
ENTER.assistant = () => { const s = $('#chatScroll'); if (s) s.scrollTop = s.scrollHeight; };
function askHs(q) {
  q = String(q || '').trim();
  if (!q || V.chatBusy) return;
  V.chat.push({ me: true, text: q }); V.chatBusy = true; render();
  setTimeout(() => { V.chatBusy = false; V.chat.push({ html: hsAnswerHTML(suggestHs(q)) }); markDone('hs'); render(); const last = $$('.msg.bot').pop(); if (anim() && last) gsap.from(last, { y: 8, autoAlpha: 0, duration: .3 }); }, anim() ? 900 : 0);
}

/* ---------- document Q&A (app/(portal)/document-chat) ---------- */
// i18n-prefix: docChat.
const TYPE_TONE = { INVOICE: ['var(--pastel-blue)', 'var(--primary)', 'var(--primary)'], PACKING_LIST: ['var(--pastel-success)', 'var(--success-ink)', 'var(--success)'], BILL_OF_LADING: ['var(--pastel-sky)', 'var(--primary)', 'var(--brand-soft)'] };
// Extractive mode: rank read documents by how many question words their field values and labels share.
function searchDocs(q) {
  const words = fold(q).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const hits = [];
  for (const d of S.docs.filter(x => x.status === 'EXTRACTED')) {
    const rows = DOC_FIELDS[d.type].map(([f]) => [f, String(val(d, f) ?? '')]).filter(([, v]) => v);
    const hay = rows.map(([f, v]) => fold(fieldLabel(f) + ' ' + v + ' ' + f).toLowerCase()).join(' ') + ' ' + fold(shipById(d.shipmentId).name).toLowerCase();
    const score = words.filter(w => hay.includes(w)).length;
    if (score) hits.push({ d, rows, score });
  }
  hits.sort((a, b) => b.score - a.score);
  const best = hits[0]?.score || 1;
  return hits.slice(0, 3).map(h => ({ ...h, pct: Math.round(55 + 40 * h.score / best) }));
}
function qaTurnHTML(turn) {
  const words = fold(turn.q).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const mark = v => { const f = fold(v).toLowerCase(); return words.some(w => f.includes(w)) ? `<mark>${esc(v)}</mark>` : esc(v); };
  return `<article class="turn"><div class="q">${esc(turn.q)}</div>${turn.hits.length ? `<p class="found">${k('docChat.foundPassages', { count: turn.hits.length })}</p><p class="mode">${k('docChat.modeExtractive')}</p>
    ${turn.hits.map(h => { const tone = TYPE_TONE[h.d.type]; const s = shipById(h.d.shipmentId); return `<div class="src-card"><div class="src-hd" style="background:${tone[0]}"><b style="color:${tone[1]}">${docTypeLabel(h.d.type)}</b><span class="file">${esc(h.d.file)}</span><span class="match"><span><i style="width:${h.pct}%;background:${tone[2]}"></i></span>${k('docChat.matchPercent', { percent: h.pct })}</span></div>
      <dl>${h.rows.slice(0, 5).map(([f, v]) => `<div><dt>${esc(fieldLabel(f))}</dt><dd>${mark(v)}</dd></div>`).join('')}</dl>
      <div class="src-foot"><button type="button" data-a="openShip" data-id="${s.id}">${esc(s.code)}${I.chevR}</button></div></div>`; }).join('')}` : `<p class="mode">${k('docChat.emptyIndex')}</p>`}</article>`;
}
VIEWS.docchat = () => {
  const count = S.docs.filter(d => d.status === 'EXTRACTED').reduce((a, d) => a + DOC_FIELDS[d.type].length, 0);
  return `<div class="page"><div class="qa">
  <div><h1 class="h1">${k('docChat.title')}</h1><p class="sub" style="max-width:none">${k('docChat.description')}</p></div>
  <p class="qa-status"><i></i>${k('docChat.indexed', { count })}</p>
  ${V.qa.length ? `<div style="display:flex;flex-direction:column;gap:40px">${V.qa.map(qaTurnHTML).join('')}</div>${V.qaBusy ? `<p class="qa-status">${k('docChat.thinking')}</p>` : ''}`
    : `<div class="try"><div>${k('docChat.samplesTitle')}</div>${['sample1', 'sample2', 'sample3'].map(s => `<button type="button" data-a="askDoc" data-q="${esc(k('docChat.' + s))}">${k('docChat.' + s)}${I.chevR}</button>`).join('')}<button type="button" data-a="askDoc" data-q="${esc(L('Lô máy xay sinh tố đi tàu nào, trọng lượng bao nhiêu?', 'Which vessel carries the blenders, and how heavy are they?'))}">${esc(L('Lô máy xay sinh tố đi tàu nào, trọng lượng bao nhiêu?', 'Which vessel carries the blenders, and how heavy are they?'))}${I.chevR}</button></div>`}
  <form class="qa-input" id="qaForm"><input class="input" id="qaIn" maxlength="500" placeholder="${k('docChat.placeholder')}" aria-label="${k('docChat.placeholder')}"><button type="submit" class="btn primary">${I.arrowUp}${k('docChat.send')}</button>${V.qa.length ? `<button type="button" class="btn ghost sm" data-a="clearQa">${I.rotate}${k('docChat.newChat')}</button>` : ''}</form>
  </div></div>`;
};
function askDoc(q) {
  q = String(q || '').trim();
  if (!q || V.qaBusy) return;
  V.qaBusy = true; V.qa.push({ q, hits: [] }); render();
  setTimeout(() => { V.qaBusy = false; V.qa[V.qa.length - 1].hits = searchDocs(q); markDone('docchat'); render(); const last = $$('.turn').pop(); if (last) { last.scrollIntoView({ block: 'start' }); if (anim()) gsap.from(last.querySelectorAll('.src-card'), { y: 10, autoAlpha: 0, duration: .3, stagger: .08 }); } }, anim() ? 700 : 0);
}

/* ---------- goods catalog (app/(portal)/goods) ---------- */
// i18n-prefix: goodsWork.columns. goodsWork.source.
function goodsRows() { const q = fold(V.goodsQ).toLowerCase().trim(); return S.catalog.filter(g => !q || fold(g.name + ' ' + g.hsCode).toLowerCase().includes(q)); }
function goodsBodyHTML() {
  const rows = goodsRows(), manage = can('goods_catalog.manage');
  if (!rows.length) return `<div style="padding:16px"><div class="empty">${I.search}<div><b>${k('goodsWork.noMatchTitle')}</b><p>${k('goodsWork.noMatchDescription')}</p></div><button type="button" class="btn outline sm" data-a="clearGoods">${k('goodsWork.clearSearch')}</button></div></div>`;
  return `<table class="tbl"><thead><tr><th>${k('goodsWork.columns.name')}</th><th class="g-hs" style="width:120px">${k('goodsWork.columns.hsCode')}</th><th class="g-origin" style="width:120px">${k('goodsWork.columns.origin')}</th><th class="g-unit" style="width:80px">${k('goodsWork.columns.unit1')}</th><th class="g-unit" style="width:80px">${k('goodsWork.columns.unit2')}</th><th class="g-code" style="width:100px">${k('goodsWork.columns.itemCode')}</th><th class="g-seen" style="width:100px;text-align:right">${k('goodsWork.columns.timesSeen')}</th><th class="g-last" style="width:120px">${k('goodsWork.columns.lastUsed')}</th><th class="g-src" style="width:130px">${k('goodsWork.columns.source')}</th>${manage ? `<th style="width:84px"><span class="sr">${k('goodsWork.columns.actions')}</span></th>` : ''}</tr></thead>
  <tbody>${rows.map(g => `<tr><td><span style="font-weight:500">${esc(g.name)}</span>${g.edited ? `<span class="edited" title="${k('goodsWork.editedHint')}">${I.pencil}${k('goodsWork.edited')}</span>` : ''}<span class="g-under xs muted" style="display:block;margin-top:2px">${esc(g.hsCode)} · ${esc(COUNTRIES[g.origin] || g.origin)}</span></td><td class="g-hs mono">${esc(g.hsCode) || '<span class="muted">—</span>'}</td><td class="g-origin">${esc(COUNTRIES[g.origin] || '—')}</td><td class="g-unit">${esc(g.unit1 || '—')}</td><td class="g-unit">${g.unit2 ? esc(g.unit2) : '<span class="muted">—</span>'}</td><td class="g-code mono">${esc(g.itemCode)}</td><td class="g-seen tnum" style="text-align:right">${g.seen}</td><td class="g-last tnum">${fmtDate(g.lastUsed)}</td><td class="g-src">${k('goodsWork.source.' + g.source)}</td>${manage ? `<td><div class="acts"><button type="button" class="btn ghost" data-a="editGood" data-id="${g.id}" aria-label="${k('goodsWork.edit')}" title="${k('goodsWork.edit')}">${I.pencil}</button><button type="button" class="btn ghost" data-a="deleteGood" data-id="${g.id}" aria-label="${k('goodsWork.delete')}" title="${k('goodsWork.delete')}">${I.trash}</button></div></td>` : ''}</tr>`).join('')}</tbody></table>`;
}
VIEWS.goods = () => {
  if (!can('goods_catalog.read')) return `<div class="page"><div class="empty">${I.shieldAlert}<div><b>${k('goodsWork.notAuthorizedTitle')}</b><p>${k('goodsWork.notAuthorized')}</p></div></div></div>`;
  const manage = can('goods_catalog.manage');
  return `<div class="page goods-page"><div class="card list-card">
  <div style="padding:20px 20px 12px;display:grid;gap:12px"><div><h1 style="font-size:18px;font-weight:600">${k('goodsWork.title')}</h1><p class="sub" style="font-size:14px;max-width:none">${k('goodsWork.description')}</p></div>
    <div class="toolbar"><label class="input-wrap" style="width:22rem;max-width:100%"><span class="sr">${k('goodsWork.searchLabel')}</span>${I.search}<input class="input" style="height:36px" type="search" value="${esc(V.goodsQ)}" placeholder="${k('goodsWork.searchPlaceholder')}" data-in="goodsQ"></label>
    ${manage ? `<span style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn outline sm" data-a="syncGoods">${I.refresh}${k('goodsWork.sync')}</button><button type="button" class="btn primary sm" data-a="importGoods">${I.fileUp}${k('goodsWork.import')}</button></span>` : ''}</div>
    ${manage ? '' : `<div class="notice t-neutral">${I.info}<span>${k('goodsWork.readOnly')}</span></div>`}<div id="syncNote"></div></div>
  <div id="goodsBody" style="border-top:1px solid var(--border);overflow-x:auto">${goodsBodyHTML()}</div></div></div>`;
};

/* ---------- account (app/(portal)/account) ---------- */
// i18n-prefix: account.
VIEWS.account = () => `<div class="page"><div style="display:flex;align-items:center;gap:16px;margin-bottom:24px"><span class="avatar lg">${esc(initials(me().name))}</span><div><h1 style="font-size:1.75rem;font-weight:700;color:var(--primary)">${k('account.title')}</h1><p class="sub">${k('account.description')}</p></div></div>
  <div class="acct"><div class="stack" style="gap:24px"><section class="card"><div class="card-hd">${I.user}${k('account.profileTitle')}</div><div class="body-pad">
    <div class="field"><span>${k('account.fullName')}</span><div class="ro">${I.user}${esc(me().name)}</div></div>
    <div class="field"><span>${k('account.company')}</span><div class="ro">${I.package}${esc(TENANT)}</div></div>
    <div class="field"><span>${esc(t('Đang xem với vai trò'))}</span><div class="ro">${I.shieldCheck}${esc(ROLE_NAMES[S.role])}</div></div></div></section>
    <section class="card"><div class="card-hd">${I.logout}${k('account.sessionTitle')}</div><div class="body-pad"><p class="xs muted" style="font-size:13px">${k('account.signOutHint')}</p><button type="button" class="btn outline" style="color:var(--destructive-ink);font-weight:600;justify-self:start" data-a="demoOnly">${I.logout}${k('nav.signOut')}</button></div></section></div>
  <section class="card"><div class="card-hd">${I.bell}${k('account.emailNotifications.title')}</div><div class="body-pad"><p class="xs muted" style="font-size:13px">${k('account.emailNotifications.hint')}</p>
    <div style="border:1px solid var(--border);border-radius:8px">${['SHIPMENT_ASSIGNED', 'SHIPMENT_STATUS_CHANGED', 'PORTAL_DOCUMENT_UPLOADED', 'DOCUMENT_EXTRACTION_FAILED'].map((x, i) => `<div class="switch-row"><span><b>${k(`account.emailNotifications.kinds.${x}.label`)}</b><small>${k(`account.emailNotifications.kinds.${x}.description`)}</small></span><button type="button" class="switch" role="switch" aria-checked="${!(P.mail || {})[x] === (i < 2)}" data-a="mailSwitch" data-x="${x}" aria-label="${k(`account.emailNotifications.kinds.${x}.label`)}"></button></div>`).join('')}</div></div></section></div></div>`;

/* ---------- search palette (components/shell/PortalSearch.tsx) ---------- */
function paletteItems(q) {
  const f = fold(q).toLowerCase().trim();
  const pages = [...NAV.filter(n => !n.perm || can(n.perm)).map(n => ({ icon: n.icon, label: n.label(), run: () => go(n.route) })), ...(can('shipment.create') ? [{ icon: 'plus', label: k('nav.quickCreate'), run: () => go('new') }] : [])]
    .filter(p => !f || fold(p.label).toLowerCase().includes(f));
  const ships = f.length >= 2 ? S.shipments.filter(s => fold(s.code + ' ' + s.name).toLowerCase().includes(f)).slice(0, 5).map(s => ({ icon: 'package', label: s.code, sub: s.name, status: statusLabel(s.status), run: () => { openShip(s.id); go('ship'); } })) : [];
  return { pages, ships };
}
function openPalette() {
  openOverlay(`<div class="scrim" data-a="close"></div><div class="palette" role="dialog" aria-modal="true" aria-label="${k('header.search')}"><div class="pin">${I.search}<input id="palIn" autocomplete="off" placeholder="${k('header.searchPlaceholder')}" aria-label="${k('header.searchPlaceholder')}" role="combobox" aria-expanded="true" aria-controls="palList"></div><div class="plist" id="palList" role="listbox"></div></div>`);
  V.palSel = 0; drawPalette('');
}
function drawPalette(q) {
  const { pages, ships } = paletteItems(q);
  V.palItems = [...pages, ...ships];
  V.palSel = Math.min(V.palSel, Math.max(0, V.palItems.length - 1));
  let i = 0;
  const item = p => `<button type="button" class="pitem" role="option" data-a="palPick" data-i="${i}" aria-selected="${i++ === V.palSel}">${I[p.icon]}<span>${esc(p.label)}${p.sub ? ` <span class="muted">${esc(p.sub)}</span>` : ''}</span>${p.status ? `<small>${esc(p.status)}</small>` : ''}</button>`;
  $('#palList').innerHTML = !V.palItems.length ? `<p class="none">${k('header.noResults')}</p>`
    : `${pages.length ? `<div class="grp">${k('header.searchPages')}</div>${pages.map(item).join('')}` : ''}${ships.length ? `<hr style="border:0;border-top:1px solid var(--border);margin:4px 0"><div class="grp">${k('header.searchShipmentsGroup')}</div>${ships.map(item).join('')}` : ''}${q.trim().length >= 2 ? `<button type="button" class="pitem" data-a="palAll" data-q="${esc(q)}">${I.search}<span>${esc(k('header.searchAllShipments', { query: q.trim() }))}</span></button>` : ''}`;
}

/* ---------- top bar menus ---------- */
function bellMenu(anchor) {
  const al = alerts().filter(a => a.count), list = notifications(), unread = list.filter(n => !n.read).length;
  const row = n => { const s = shipById(n.sid); const icon = n.kind === 'status_changed' ? I.arrowLR : n.kind === 'assigned' ? I.userCheck : I.fileText;
    const l2 = n.kind === 'status_changed' ? (() => { const [a, b] = String(n.detail).split(' → '); return `<span class="from">${esc(a)}</span>${I.arrowR}<span class="to">${esc(b)}</span>`; })()
      : n.kind === 'assigned' ? esc(k('header.notificationKind.SHIPMENT_ASSIGNED', { assigneeName: n.detail, shipmentCode: s.code })) : esc(k('header.notificationDocumentUploaded', { fileName: n.detail }));
    return `<li><button type="button" class="n-row ${n.read ? '' : 'unread'}" data-a="openShip" data-id="${s.id}"><span class="nic">${icon}</span><span class="grow">${k('header.notificationShipment')} <b>${esc(s.code)}</b><span class="l2">${l2}</span><time>${fmtDateTime(n.t)}</time></span>${n.read ? '' : '<span class="udot"></span>'}</button></li>`; };
  openPop(`<div class="notif-hd"><b>${k('header.notifications')}</b>${unread ? `<span class="unread">${unread}</span>` : ''}<button type="button" data-a="markRead">${I.checkCheck}${k('header.markAllRead')}</button></div>
    ${al.length ? `<div class="notif-alerts"><span>${k('dashboard.alertsTitle')}</span>${al.map(a => `<button type="button" class="alert-card ${a.kind}" data-a="alertView" data-q="${a.kind === 'over' ? 'overdue' : 'dueSoon'}"><span class="tile">${a.kind === 'over' ? I.alert : I.clock}</span>${esc(k(a.kind === 'over' ? 'dashboard.alertOverdue' : 'dashboard.alertDueSoon', { count: a.count }))}${I.chevR}</button>`).join('')}</div>` : ''}
    ${list.length ? `<ul class="notif-list">${list.map(row).join('')}</ul>` : `<p class="none" style="padding:24px;text-align:center">${k('header.noNotifications')}</p>`}`, anchor, { cls: 'notif' });
}
function appearanceMenu(anchor) {
  const ck = on => (on ? `<span class="ck">${I.check}</span>` : '');
  openPop(`<div class="lbl">${k('header.colorMode')}</div>${[['system', 'monitor', 'header.themeSystem'], ['light', 'sun', 'header.themeLight'], ['dark', 'moon', 'header.themeDark']].map(([v, ic, key]) => `<button type="button" class="item" role="menuitemradio" aria-checked="${P.theme === v}" data-a="theme" data-v="${v}">${I[ic]}${k(key)}${ck(P.theme === v)}</button>`).join('')}
    <hr><div class="lbl">${I.languages}${k('header.language')}</div>${['vi', 'en'].map(l => `<button type="button" class="item" role="menuitemradio" aria-checked="${LANG === l}" data-lang="${l}" lang="${l}">${l === 'vi' ? 'Tiếng Việt' : 'English'}${ck(LANG === l)}</button>`).join('')}`, anchor, { cls: '' }).style.width = '14rem';
}
function layoutMenu(anchor) {
  const grp = (label, key, opts) => `<div style="padding:6px 8px"><div class="xs muted" style="margin-bottom:6px">${k(label)}</div><div class="seg" style="width:100%">${opts.map(([v, l]) => `<button type="button" style="flex:1;justify-content:center;font-size:12px" aria-pressed="${P[key] === v}" data-a="pref" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
  openPop(`<div style="padding:8px 8px 4px"><b style="font-size:14px;font-weight:500">${k('header.preferences')}</b><p class="xs muted">${k('header.layoutDescription')}</p></div>${grp('header.pageLayout', 'layout', [['centered', 'Centered'], ['full', 'Full width']])}${grp('header.sidebarCollapseMode', 'collapse', [['icon', 'Icon'], ['offcanvas', 'Offcanvas']])}<div style="padding:8px"><button type="button" class="btn outline sm" style="width:100%" data-a="prefReset">${k('header.restoreDefaults')}</button></div>`, anchor).style.width = '18rem';
}
function userMenu(anchor) {
  openPop(`<div class="who"><span class="avatar sm">${esc(initials(me().name))}</span><span><b>${esc(me().name)}</b><small>${esc(ROLE_NAMES[S.role])}</small></span></div><hr><button type="button" class="item" data-a="nav" data-route="account">${I.user}${k('nav.account')}</button><hr><button type="button" class="item" data-a="demoOnly">${I.logout}${k('nav.signOut')}</button>`, anchor, { align: anchor.closest('.side') ? 'left' : 'right' });
}

/* ---------- actions ---------- */
const A = {
  close: () => closeOverlay(),
  dlgOk: () => { const f = V.dlgOk; V.dlgOk = null; closeOverlay(); f?.(); },
  role: d => { S.role = d.role; save(); V.form = null; V.formErr = null; closeOverlay(); if (V.route === 'new' && !can('shipment.create')) V.route = 'shipments'; render(); toast(L('Đã đổi vai trò', 'Role switched'), `${me().name} · ${ROLE_NAMES[S.role]}`); },
  task: d => {
    const task = TASKS.find(x => x.id === d.id);
    closeOverlay();
    S.role = task.role; save();
    V.form = null; V.formErr = null;
    task.run();
    if (['dashboard', 'goods', 'viewer'].includes(task.id)) markDone(task.id);
    render();
    $('#main').focus({ preventScroll: true });
    if (task.hint) setTimeout(() => showHint(task.hint[0], t(task.hint[1])), V.route === 'ship' ? 120 : 60);
  },
  reset: () => { resetDemo(); Object.assign(V, { chat: [], qa: [], form: null, formErr: null, route: 'shipments', shipId: null, listQ: '', listView: 'all', listStatus: [], listDir: '' }); closeOverlay(); render(); toast(L('Đã khôi phục dữ liệu mẫu', 'Sample data restored')); },
  selftest: (d, el, e) => { let ok = false; try { ok = slSelfTest(); } catch (err) { console.error(err); } toast(ok ? 'Smart-Logi selftest: all checks passed' : 'Selftest failed, see console', '', ok ? 'success' : 'error'); },
  mbTasks: () => { openOverlay(`<div class="scrim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t('Kịch bản'))}"><button type="button" class="x-close" data-a="close" aria-label="${k('common.close')}">${I.x}</button><div class="sheet-body panel" style="border:0;border-radius:0">${panelHTML()}</div></div>`); },
  nav: d => { if (d.route === 'new') { V.form = null; V.formErr = null; } go(d.route); },
  tab: d => { V.tab = d.tab; closeOverlay(); render(); },
  openShip: d => { openShip(d.id); go('ship'); if (S.role === 'VIEWER') markDone('viewer'); },
  toggleSide: () => {
    if (matchMedia('(max-width: 860px)').matches || P.collapse === 'offcanvas') { $('#app').classList.toggle('side-open'); if (P.collapse === 'offcanvas' && !matchMedia('(max-width: 860px)').matches) { V.collapsed = !sideCollapsed(); render(); } return; }
    V.collapsed = !sideCollapsed(); render();
  },
  palette: () => openPalette(),
  palPick: d => { const it = V.palItems[+d.i]; closeOverlay(); it?.run(); },
  palAll: d => { V.listQ = d.q.trim(); go('shipments'); },
  bell: (d, el) => bellMenu(el),
  markRead: () => { S.notifRead = true; save(); closeOverlay(); render(); },
  alertView: d => { V.listView = d.q; go('shipments'); },
  appearance: (d, el) => appearanceMenu(el),
  theme: d => { P.theme = d.v; savePrefs(); render(); appearanceMenu($('[data-a="appearance"]')); },
  layout: (d, el) => layoutMenu(el),
  pref: d => { P[d.k] = d.v; savePrefs(); applyPrefs(); layoutMenu($('[data-a="layout"]')); },
  prefReset: () => { Object.assign(P, { layout: 'centered', collapse: 'icon' }); savePrefs(); applyPrefs(); closeOverlay(); },
  userMenu: (d, el) => userMenu(el),
  demoOnly: () => { closeOverlay(); toast(t('Tính năng này cần máy chủ thật nên demo chỉ mô phỏng.')); },
  mailSwitch: (d, el) => { P.mail = P.mail || {}; P.mail[d.x] = !P.mail[d.x]; savePrefs(); el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true'); },
  // list
  quick: d => { V.listView = d.q; render(); },
  statusFilter: (d, el) => {
    openPop(`<div class="lbl">${k('shipments.statusFilterLabel')}</div>${Object.keys(STATUS_TONE).map(s => `<button type="button" class="item" role="menuitemcheckbox" aria-checked="${V.listStatus.includes(s)}" data-a="statusPick" data-s="${s}"><span class="caps t-${STATUS_TONE[s]}">${statusLabel(s)}</span><span class="ck">${V.listStatus.includes(s) ? I.check : ''}</span></button>`).join('')}<hr><button type="button" class="item" data-a="statusPick" data-s="">${k('shipments.clearFilters')}</button>`, el, { align: 'left' });
  },
  statusPick: d => { V.listStatus = !d.s ? [] : V.listStatus.includes(d.s) ? V.listStatus.filter(x => x !== d.s) : [...V.listStatus, d.s]; closeOverlay(); render(); },
  filters: (d, el) => openPop(`<div class="lbl">${k('shipments.direction')}</div>${[['', 'shipments.allDirections'], ['IMPORT', 'shipmentDirection.IMPORT'], ['EXPORT', 'shipmentDirection.EXPORT']].map(([v, key]) => `<button type="button" class="item" role="menuitemradio" aria-checked="${V.listDir === v}" data-a="dirPick" data-v="${v}">${k(key)}<span class="ck">${V.listDir === v ? I.check : ''}</span></button>`).join('')}`, el),
  dirPick: d => { V.listDir = d.v; closeOverlay(); render(); },
  clearFilters: () => { Object.assign(V, { listQ: '', listView: 'all', listStatus: [], listDir: '' }); render(); },
  exportCsv: () => {
    const rows = listRows();
    if (!rows.length) return toast(k('shipments.export.empty'));
    const cols = [k('shipments.export.columns.code'), k('shipments.nameColumn'), k('shipments.export.columns.customer'), k('shipments.export.columns.origin'), k('shipments.export.columns.destination'), k('shipments.eta'), k('common.status')];
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '﻿' + [cols, ...rows.map(s => [s.code, s.name, clientById(s.clientId).name, COUNTRIES[s.origin], COUNTRIES[s.dest], s.eta, statusLabel(s.status)])].map(r => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = k('shipments.export.fileName') + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(k('shipments.export.done', { count: rows.length }), t('Tệp CSV đã được tạo từ danh sách đang lọc.'), 'success');
  },
  rowMenu: (d, el) => { const s = shipById(d.id); openPop(`${NEXT_STATUS[s.status].map(to => `<button type="button" class="item ${to === 'CANCELLED' ? 'danger' : ''}" data-a="moveStatus" data-id="${s.id}" data-to="${to}">${to === 'CANCELLED' ? I.ban : I.arrowR}${k('shipmentsWork.status.moveTo', { status: statusLabel(to) })}</button>`).join('') || `<div class="lbl">${statusLabel(s.status)}</div>`}`, el); },
  moveStatus: d => {
    const s = shipById(d.id || V.shipId), to = d.to;
    const doIt = () => { const r = changeStatus(s, to); if (r.err) return toast(k('shipmentsWork.status.updateFailed'), k('errors.forbidden'), 'error'); save(); markDone('status'); render(); toast(k('shipmentsWork.status.moved', { status: statusLabel(to) }), '', 'success'); };
    closeOverlay();
    if (to === 'CANCELLED') confirmDialog(k('shipmentsWork.status.cancelConfirmTitle', { code: s.code }), k('shipmentsWork.status.cancelConfirmDescription'), k('shipmentsWork.status.cancelConfirmAction'), doIt, { danger: true, cancel: k('shipmentsWork.status.cancelConfirmKeep') });
    else doIt();
  },
  // new shipment
  newClient: d => { V.form.newClient = d.v === '1'; render(); },
  cancelNew: () => confirmDialog(k('shipments.create.cancelTitle'), k('shipments.create.cancelDescription'), k('shipments.create.cancelAction'), () => { V.form = null; V.formErr = null; go('shipments'); }, { danger: true, cancel: k('common.back') }),
  // dashboard
  legend: d => { const on = SERIES.filter(s => V.legend[s.id]); if (on.length === 1 && V.legend[d.s]) return; V.legend[d.s] = !V.legend[d.s]; $$('[data-a="legend"]').forEach(b => b.setAttribute('aria-pressed', V.legend[b.dataset.s])); $('#chart').innerHTML = chartSVG(); },
  actDetail: d => {
    const a = S.activity[+d.i], s = shipById(a.sid), doc = a.kind.startsWith('document');
    sheet(k('dashboard.activityDetailTitle'), `<p class="sub" style="margin:0">${k('dashboard.activityDetailDescription')}</p><div style="border-radius:12px;border:1px solid var(--border);background:color-mix(in srgb,var(--muted) 40%,transparent);padding:14px;display:flex;gap:12px;align-items:center"><span class="ic" style="width:36px;height:36px;border-radius:12px;background:var(--accent);color:var(--primary);display:grid;place-items:center">${doc ? I.fileText : I.package}</span><span><span class="badge t-neutral">${k(doc ? 'dashboard.activityEntityDocument' : 'dashboard.activityEntityShipment')}</span><p style="margin-top:4px"><b>${esc(userName(a.by))}</b> ${esc(k(SENTENCE[a.kind]))}</p></span></div>
      <dl class="kv"><div><dt>${k('dashboard.detailActor')}</dt><dd>${esc(userName(a.by))}</dd></div><div><dt>${k('dashboard.detailAction')}</dt><dd>${esc(k('activity.kind.' + a.kind))}</dd></div><div><dt>${k('dashboard.detailShipment')}</dt><dd>${esc(s.code)}</dd></div><div><dt>${k('dashboard.detailResult')}</dt><dd>${k('dashboard.detailResultDone')}</dd></div><div><dt>${k('dashboard.detailTime')}</dt><dd>${fmtDateTime(a.t)}</dd></div>${a.detail ? `<div><dt>${k('dashboard.detailChanges')}</dt><dd>${esc(a.detail)}</dd></div>` : ''}</dl>`,
    `<button type="button" class="btn outline" data-a="close">${k('common.close')}</button><button type="button" class="btn primary" data-a="openShip" data-id="${s.id}">${k('dashboard.activityOpenRelated')}${I.arrowR}</button>`);
  },
  // hs
  hsView: d => { V.hsView = d.v; render(); },
  hsToggle: d => { V.hsOpen[d.id] = !V.hsOpen[d.id]; $('#hsBody').innerHTML = hsBodyHTML(); },
  hsOpen: d => openHs(d.id),
  copyHs: (d, el) => { navigator.clipboard?.writeText(d.code).catch(() => {}); el.innerHTML = `${I.check}${k('hsCode.codeCopied')}`; },
  askAi: d => { closeOverlay(); V.route = 'assistant'; render(); askHs(d.code + ' ' + hsTitle(HS_TREE.find(h => h.code === d.code))); },
  // assistant and Q&A
  askHs: d => askHs(d.q),
  newChat: () => { V.chat = []; render(); },
  askDoc: d => askDoc(d.q),
  clearQa: () => { V.qa = []; render(); },
  // goods
  clearGoods: () => { V.goodsQ = ''; render(); },
  syncGoods: (d, el) => {
    el.disabled = true; el.innerHTML = `${I.refresh}${k('goodsWork.syncing')}`;
    setTimeout(() => { const lines = S.shipments.filter(s => s.decl && ['CONFIRMED', 'EXPORTED'].includes(s.decl.status)).flatMap(s => s.decl.goods); render(); $('#syncNote').innerHTML = `<div class="notice t-success">${I.checkCircle}<span class="grow">${k('goodsWork.syncResult', { scanned: lines.length, created: 0, updated: 0, unchanged: lines.length })}</span><button type="button" class="btn ghost xs" data-a="dismissSync">${k('goodsWork.dismiss')}</button></div>`; }, anim() ? 700 : 0);
  },
  dismissSync: () => { $('#syncNote').innerHTML = ''; },
  importGoods: () => dialog(k('goodsWork.importTitle'), k('goodsWork.importDescription'), `<div class="empty" style="padding:24px;background:color-mix(in srgb,var(--muted) 30%,transparent)">${I.upload}<div><b>${k('goodsWork.importDrop')}</b><p>${k('goodsWork.importHint')}</p></div><button type="button" class="btn outline xs" data-a="demoOnly">${k('goodsWork.importChoose')}</button></div>`, `<button type="button" class="btn outline" data-a="close">${k('goodsWork.cancel')}</button><button type="button" class="btn primary" disabled>${k('goodsWork.importSubmit')}</button>`),
  editGood: d => {
    const g = S.catalog.find(x => x.id === d.id);
    dialog(k('goodsWork.editTitle'), k('goodsWork.editDescription'), `<p style="font-weight:600">${esc(g.name)}</p><label class="field"><span>${k('goodsWork.fields.hsCode')}</span><input class="input mono" id="gHs" value="${esc(g.hsCode)}"><small>${k('goodsWork.hsCodeHint')}</small></label><label class="field"><span>${k('goodsWork.fields.originCountry')}</span><select class="input" id="gOrigin">${Object.entries(COUNTRIES).map(([c, n]) => `<option value="${c}" ${g.origin === c ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="field"><span>${k('goodsWork.fields.unit1')}</span><input class="input" id="gU1" value="${esc(g.unit1)}"></label><label class="field"><span>${k('goodsWork.fields.unit2')}</span><input class="input" id="gU2" value="${esc(g.unit2)}"></label></div>`,
      `<button type="button" class="btn outline" data-a="close">${k('goodsWork.cancel')}</button><button type="button" class="btn primary" data-a="saveGood" data-id="${g.id}">${k('goodsWork.save')}</button>`);
  },
  saveGood: d => {
    const g = S.catalog.find(x => x.id === d.id), hs = $('#gHs').value.trim();
    if (hs && !/^(\d{4}|\d{6}|\d{8}|\d{10})$/.test(hs.replace(/[\s.]/g, ''))) { $('#gHs').classList.add('err'); $('#gHs').insertAdjacentHTML('afterend', `<small class="err" role="alert">${k('goodsWork.hsCodeInvalid')}</small>`); return; }
    const next = { hsCode: hs, origin: $('#gOrigin').value, unit1: $('#gU1').value.trim(), unit2: $('#gU2').value.trim() };
    const changed = Object.keys(next).some(x => g[x] !== next[x]);
    Object.assign(g, next, changed ? { edited: true } : {}); save(); closeOverlay(); render(); toast(k(changed ? 'goodsWork.saved' : 'goodsWork.nothingChanged'), '', changed ? 'success' : '');
  },
  deleteGood: d => { const g = S.catalog.find(x => x.id === d.id); confirmDialog(k('goodsWork.deleteTitle'), k('goodsWork.deleteDescription', { name: g.name }), k('goodsWork.deleteConfirm'), () => { S.catalog = S.catalog.filter(x => x !== g); save(); render(); toast(k('goodsWork.deleted'), '', 'success'); }, { danger: true }); },
};

/* ---------- hints for scenarios ---------- */
function showHint(sel, text) {
  const el = $(sel);
  if (!el) return;
  el.scrollIntoView({ block: 'nearest', behavior: anim() ? 'smooth' : 'auto' });
  el.classList.remove('hint-flash'); void el.offsetWidth; el.classList.add('hint-flash');
  const app = $('#app').getBoundingClientRect(), r = el.getBoundingClientRect();
  const tip = document.createElement('div');
  tip.className = 'tour'; tip.setAttribute('role', 'note'); tip.textContent = text;
  tip.style.left = Math.max(8, Math.min(r.left - app.left, app.width - 300)) + 'px';
  tip.style.top = (r.bottom - app.top + 10) + 'px';
  $('.tour')?.remove();
  $('#app').append(tip);
  if (anim()) gsap.from(tip, { y: -4, autoAlpha: 0, duration: .2 });
  const kill = () => { tip.remove(); document.removeEventListener('pointerdown', kill, true); };
  setTimeout(() => document.addEventListener('pointerdown', kill, true), 50);
  setTimeout(() => $('#main').addEventListener('scroll', kill, { once: true }), 800);
  setTimeout(kill, 6000);
}

/* ---------- events ---------- */
function applyPrefs() { $('#main').querySelectorAll('.page').forEach(p => p.classList.toggle('full', P.layout === 'full' || V.route === 'shipments' || (V.route === 'ship'))); render(); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  const o = $('#overlay');
  if (o.querySelector('.pop') && !e.target.closest('.pop') && !(el && el.getAttribute('aria-expanded') !== null)) closeOverlay();
  if (!el || el.disabled) return;
  const fn = A[el.dataset.a];
  if (!fn) return;
  if (el.tagName === 'A' || el.tagName === 'TR' || el.closest('a')) e.preventDefault();
  if (el.dataset.a === 'selftest') e.preventDefault();
  e.stopPropagation();
  fn(el.dataset, el, e);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'palIn') { V.palSel = 0; drawPalette(el.value); return; }
  if (el.dataset.in === 'listQ') { V.listQ = el.value; refreshList(); return; }
  if (el.dataset.in === 'hsQ') { V.hsQ = el.value; $('#hsBody').innerHTML = hsBodyHTML(); return; }
  if (el.dataset.in === 'goodsQ') { V.goodsQ = el.value; $('#goodsBody').innerHTML = goodsBodyHTML(); return; }
  if (el.dataset.f && V.form && el.closest('#newForm')) { V.form[el.dataset.f] = el.value; if (['origin', 'dest'].includes(el.dataset.f)) { const at = el.dataset.f; render(); $(`[data-f="${at}"]`)?.focus(); } }
});
document.addEventListener('change', e => { const el = e.target; if (el.dataset.f && V.form && el.closest('#newForm')) V.form[el.dataset.f] = el.value; });
document.addEventListener('submit', e => {
  e.preventDefault();
  const id = e.target.id;
  if (id === 'newForm') {
    const f = V.form;
    const r = createShipment({ ...f, clientId: f.newClient ? '' : f.clientId, clientName: f.newClient ? f.clientName : '' });
    if (r.errors) { V.formErr = r.errors; render(); $('#newForm [aria-invalid="true"], #newForm .err')?.focus(); return; }
    if (r.err) return toast(k('errors.forbidden'), '', 'error');
    V.form = null; V.formErr = null; save(); markDone('create');
    openShip(r.ship.id); go('ship');
    toast(k('shipments.createdToast', { code: r.ship.code }), '', 'success');
  }
  if (id === 'chatForm') { const v = $('#chatIn').value; askHs(v); }
  if (id === 'qaForm') { const v = $('#qaIn').value; askDoc(v); }
  if (id === 'noteForm') A.confirmDismiss();
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (e.key === '/' && !e.target.closest('input, textarea, select') && !$('#overlay').childElementCount) { e.preventDefault(); openPalette(); return; }
  if (e.key === 'Escape' && $('#overlay').childElementCount) { e.preventDefault(); closeOverlay(); return; }
  if ($('#palIn') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && e.target.id === 'palIn') {
    e.preventDefault();
    if (e.key === 'Enter') { const it = V.palItems[V.palSel]; closeOverlay(); it?.run(); return; }
    V.palSel = (V.palSel + (e.key === 'ArrowDown' ? 1 : -1) + V.palItems.length) % Math.max(1, V.palItems.length);
    drawPalette($('#palIn').value);
  }
  // Trap focus inside a modal.
  if (e.key === 'Tab') {
    const box = $('#overlay .dialog, #overlay .sheet, #overlay .palette, #overlay .preview');
    if (!box) return;
    const f = $$('button:not(:disabled), input:not(:disabled), select, textarea, [tabindex="0"], a[href]', box).filter(x => x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
document.addEventListener('pointermove', e => { if (V.route === 'dashboard' && e.target.closest?.('#chart')) chartHover(e); else if ($('#tip') && !$('#tip').hidden) $('#tip').hidden = true; });
window.onDone = () => { const p = $('#panel'); const s = p.scrollTop; p.innerHTML = panelHTML(); p.scrollTop = s; };
onSync(render);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (P.theme === 'system') render(); });
let resizeT;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (V.collapsed === null) render(); }, 120); });

addEventListener('DOMContentLoaded', () => {
  tStatic();
  const qs = new URLSearchParams(location.search);
  const r = qs.get('screen');
  if (r && VIEWS[r]) V.route = r;
  render();
});
