'use strict';
/* StravaOps demo — language, sample data and the scoring engine.
   The engine is a port of app/core/engine/rules.ts and app/core/engine/recompute.ts from the StravaOps repo.
   Everything is simulated in the browser and kept in localStorage, so open tabs stay in sync. */

/* ---------- language (vi | en) ----------
   Vietnamese is the source text; t() looks it up in EN when the page runs in English.
   ?lang= wins (the portfolio passes its locale), then the visitor's last choice. Switching reloads the page,
   because sample data is built in the active language when the page starts. */
const LANG_KEY = 'stravaops-demo-lang';
const LANG = (() => {
  let l = new URLSearchParams(location.search).get('lang');
  try { l = l || localStorage.getItem(LANG_KEY); if (l) localStorage.setItem(LANG_KEY, l); } catch { /* storage blocked: default language */ }
  return l === 'en' ? 'en' : 'vi';
})();
document.documentElement.lang = LANG;
const EN = {}; // Vietnamese source text -> English. app.js adds the UI strings.
function t(s, vars) {
  const out = LANG === 'en' && Object.hasOwn(EN, s) ? EN[s] : s;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : out;
}
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* the URL still carries it */ }
  // Same message type as the ICare demo, so the portfolio's DemoEmbed keeps the pick.
  if (window.parent !== window) window.parent.postMessage({ type: 'icare-lang', lang: l }, location.origin);
  const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u.href);
}
const langSwitch = (cls = '') => `<div class="lang-switch ${cls}" role="group" aria-label="${LANG === 'en' ? 'Language' : 'Ngôn ngữ'}">${['vi', 'en'].map(l => `<button type="button" data-lang="${l}" aria-pressed="${LANG === l}" lang="${l}" title="${l === 'en' ? 'English' : 'Tiếng Việt'}">${l.toUpperCase()}</button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang); });
/* Static markup: [data-t] gets its text translated, [data-t-aria] its aria-label. Use data-t on leaf elements only. */
function tStatic(root = document) {
  root.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.textContent.trim()); });
  root.querySelectorAll('[data-t-aria]').forEach(el => el.setAttribute('aria-label', t(el.getAttribute('aria-label'))));
  if (root === document) document.title = t(document.title);
}
// Another tab switched language: follow it, so open tabs never mix languages.
addEventListener('storage', e => { if (e.key === LANG_KEY && e.newValue && e.newValue !== LANG) setLang(e.newValue); });

Object.assign(EN, {
  // sport groups and activity names
  'Chạy bộ buổi sáng': 'Morning Run', 'Chạy bộ buổi tối': 'Evening Run', 'Đạp xe buổi sáng': 'Morning Ride', 'Đạp xe cuối tuần': 'Weekend Ride',
  'Bơi buổi trưa': 'Lunch Swim', 'Đi bộ buổi tối': 'Evening Walk', 'Yoga buổi sáng': 'Morning Yoga', 'Tập tạ': 'Weight Training',
  'Bài tập HIIT': 'HIIT Workout', 'Cầu lông': 'Badminton', 'Đi bộ thư giãn': 'Easy Walk', 'Chạy nhẹ hồi phục': 'Recovery Run',
});

const ST_KEY = 'stravaops-demo-v2:' + LANG; // each language keeps its own sample data

/* ---------- small utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const DAY = 864e5;
// Dates are 'YYYY-MM-DD' keys on the UTC axis, like Strava's start_date_local ("wall time as UTC").
const D = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const K = d => d.toISOString().slice(0, 10);
const addD = (k, n) => K(new Date(D(k).getTime() + n * DAY));
const isoDow = k => D(k).getUTCDay() || 7;
const mondayOf = k => addD(k, 1 - isoDow(k));
function isoWeek(k) {
  const th = D(k); th.setUTCDate(th.getUTCDate() + 4 - (th.getUTCDay() || 7));
  const y = th.getUTCFullYear();
  return { y, w: Math.ceil(((th - Date.UTC(y, 0, 1)) / DAY + 1) / 7) };
}
const wLabel = mon => { const { y, w } = isoWeek(mon); return `${y}-W${pad(w)}`; };
const wShort = mon => 'W' + pad(isoWeek(mon).w);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ddmm = k => { const d = D(k); return LANG === 'en' ? `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` : `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`; };
const WD = LANG === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const money = n => LANG === 'en' ? n.toLocaleString('en-US') + ' VND' : n.toLocaleString('vi-VN') + 'đ';
const km = m => (m / 1000).toFixed(1);
const hm = s => { const mm = Math.round(s / 60), h = Math.floor(mm / 60), r = mm % 60; return h ? (r ? `${h}h ${pad(r)}'` : `${h}h`) : `${r}'`; };
const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function rng(seed) { let s = hash(seed); return () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- rule sets (shape: app/core/domain/rules/schema.ts) ---------- */
// v1: config/rule-set.default.json from the repo (labels kept as-is) — counts valid activities, one rule per sport group.
const RULES_V1 = () => ({
  schemaVersion: 1, weekStartDay: 1, countingUnit: 'activities', minValidActivitiesPerWeek: 4,
  perSportRules: [
    { label: 'Run / Walk / Hike / TrailRun ≥ 1km', sportTypes: ['Run', 'Walk', 'Hike', 'TrailRun', 'VirtualRun'], metric: 'distance_m', multiplier: 1, threshold: 1000 },
    { label: 'Swim ≥ 250m (×4 distance equivalent)', sportTypes: ['Swim'], metric: 'distance_m', multiplier: 4, threshold: 1000 },
    { label: 'Bike ≥ ~2.2km (×0.45 distance equivalent)', sportTypes: ['Ride', 'VirtualRide', 'EBikeRide', 'MountainBikeRide', 'GravelRide'], metric: 'distance_m', multiplier: 0.45, threshold: 1000 },
    { label: 'Gym / Yoga / Workout / Badminton ≥ 30 minutes', sportTypes: ['WeightTraining', 'Yoga', 'Workout', 'Badminton', 'Crossfit', 'HighIntensityIntervalTraining', 'Pilates'], metric: 'moving_time_s', multiplier: 1, threshold: 1800, distanceEquivalentMeters: 4000 },
  ],
  penaltyAmount: 100000, penaltyCurrency: 'VND', effectiveFrom: '2026-01-05T00:00:00.000Z', effectiveTo: null,
});
// v2: the live club's mode (countingUnit 'days', see /rules): 4 active days a week, any sport with 30+ moving minutes.
const RULES_V2 = () => ({
  schemaVersion: 1, weekStartDay: 1, countingUnit: 'days', minValidActivitiesPerWeek: 4,
  perSportRules: [{ label: 'Any sport ≥ 30 min moving', sportTypes: ['*'], metric: 'moving_time_s', multiplier: 1, threshold: 1800 }],
  penaltyAmount: 100000, penaltyCurrency: 'VND', effectiveFrom: '2026-01-05T00:00:00.000Z', effectiveTo: null,
});

/* Validation mirrors the zod schema (RuleSetSchema.safeParse); English like the server errors the ops console shows. */
function validateRuleSet(text) {
  let o;
  try { o = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { return { ok: false, errors: ['Invalid JSON: ' + e.message] }; }
  const errs = [], req = p => errs.push(p + ': Required'), bad = (p, w) => errs.push(`${p}: expected ${w}`);
  const num = v => typeof v === 'number' && Number.isFinite(v), int = v => Number.isInteger(v), str = v => typeof v === 'string' && v.length > 0;
  const isoDT = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z$/.test(v) && !isNaN(Date.parse(v));
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, errors: ['Invalid JSON: object expected'] };
  const v = clone(o);
  if (v.schemaVersion !== 1) bad('schemaVersion', '1');
  v.weekStartDay ??= 1; if (!int(v.weekStartDay) || v.weekStartDay < 1 || v.weekStartDay > 7) bad('weekStartDay', 'an integer from 1 to 7');
  v.countingUnit ??= 'activities'; if (!['activities', 'days'].includes(v.countingUnit)) bad('countingUnit', '"activities" | "days"');
  v.minValidActivitiesPerWeek ??= 4; if (!int(v.minValidActivitiesPerWeek) || v.minValidActivitiesPerWeek < 0) bad('minValidActivitiesPerWeek', 'an integer ≥ 0');
  if (!Array.isArray(v.perSportRules) || !v.perSportRules.length) bad('perSportRules', 'an array with at least 1 item');
  else v.perSportRules.forEach((r, i) => {
    const p = `perSportRules[${i}]`;
    if (!r || typeof r !== 'object') return bad(p, 'object');
    if (!str(r.label)) bad(p + '.label', 'a non-empty string');
    if (!Array.isArray(r.sportTypes) || !r.sportTypes.length || !r.sportTypes.every(str)) bad(p + '.sportTypes', 'an array with at least 1 item');
    if (!['distance_m', 'moving_time_s', 'elapsed_time_s'].includes(r.metric)) bad(p + '.metric', '"distance_m" | "moving_time_s" | "elapsed_time_s"');
    r.multiplier ??= 1; if (!num(r.multiplier) || r.multiplier <= 0) bad(p + '.multiplier', 'a number > 0');
    if (r.threshold === undefined) req(p + '.threshold'); else if (!num(r.threshold) || r.threshold < 0) bad(p + '.threshold', 'a number ≥ 0');
    if (r.distanceEquivalentMeters !== undefined && (!num(r.distanceEquivalentMeters) || r.distanceEquivalentMeters < 0)) bad(p + '.distanceEquivalentMeters', 'a number ≥ 0');
  });
  v.penaltyAmount ??= 0; if (!num(v.penaltyAmount) || v.penaltyAmount < 0) bad('penaltyAmount', 'a number ≥ 0');
  v.penaltyCurrency ??= 'VND'; if (typeof v.penaltyCurrency !== 'string') bad('penaltyCurrency', 'a non-empty string');
  if (v.effectiveFrom === undefined) req('effectiveFrom'); else if (!isoDT(v.effectiveFrom)) bad('effectiveFrom', 'an ISO-8601 datetime');
  if (v.effectiveTo === undefined) req('effectiveTo'); else if (v.effectiveTo !== null && !isoDT(v.effectiveTo)) bad('effectiveTo', 'an ISO-8601 datetime or null');
  return errs.length ? { ok: false, errors: errs } : { ok: true, value: v };
}

/* ---------- engine: port of app/core/engine/rules.ts ---------- */
const findRule = (sport, rs) => rs.perSportRules.find(r => r.sportTypes.includes('*') || r.sportTypes.includes(sport)); // first match wins
const metricOf = (a, r) => r.metric === 'distance_m' ? a.dist : r.metric === 'moving_time_s' ? a.mov : a.ela;
function evaluateActivity(a, rs) {
  const rule = findRule(a.sport, rs);
  if (!rule) return { valid: false, eq: 0 };
  const valid = metricOf(a, rule) * rule.multiplier >= rule.threshold;
  if (!valid) return { valid: false, rule, eq: 0 };
  const eq = rule.distanceEquivalentMeters !== undefined ? rule.distanceEquivalentMeters : rule.metric === 'distance_m' ? a.dist * rule.multiplier : a.dist;
  return { valid: true, rule, eq };
}
const inEffect = (a, rs) => a.day >= rs.effectiveFrom.slice(0, 10) && (!rs.effectiveTo || a.day <= rs.effectiveTo.slice(0, 10));
/** Pure: activities of one athlete -> PASS/FAIL for the ISO week starting on Monday `mon`. */
function applyRulesForWeek(acts, rs, mon) {
  const inScope = acts.filter(a => mondayOf(a.day) === mon && inEffect(a, rs));
  const valid = inScope.filter(a => evaluateActivity(a, rs).valid);
  const eq = valid.reduce((s, a) => s + evaluateActivity(a, rs).eq, 0);
  const validCount = rs.countingUnit === 'days' ? new Set(valid.map(a => a.day)).size : valid.length;
  return { validIds: valid.map(a => a.id), validCount, totalCount: inScope.length, eq, status: validCount >= rs.minValidActivitiesPerWeek ? 'pass' : 'fail' };
}

/* ---------- sample data (all synthetic) ---------- */
const TEAM = { name: 'Morning Pace Club', slug: 'morning-pace', clubId: '4102938', tz: 'Asia/Ho_Chi_Minh', currency: 'VND', weekStart: 1 };
// days = valid days in each of the 7 closed weeks (oldest first), cur = valid days so far this week.
// The visitor plays m5, the portfolio owner; every other person is invented.
const MEMBERS = [
  { id: 'm1', strv: '51230417', name: 'Lan Phạm', sports: ['Run', 'Run', 'Swim'], days: [5, 4, 6, 4, 5, 4, 5], cur: 5 },
  { id: 'm2', strv: '60918342', name: 'Huy Đỗ', sports: ['Ride', 'Run'], days: [4, 4, 3, 4, 5, 4, 4], cur: 4 },
  { id: 'm3', strv: '47702159', name: 'Thảo Ngô', sports: ['Yoga', 'Run', 'Walk'], days: [3, 4, 4, 4, 4, 5, 4], cur: 4 },
  { id: 'm4', strv: '58841206', name: 'Khánh Vũ', sports: ['Swim', 'Run'], days: [4, 2, 4, 4, 3, 4, 4], cur: 3 },
  { id: 'm5', strv: '63307781', name: 'Nguyễn Thị Yến Nhi', sports: ['Run', 'Ride', 'Walk'], days: [4, 4, 3, 4, 4, 2, 4], cur: 3 },
  { id: 'm6', strv: '49920873', name: 'Vy Hoàng', sports: ['Workout', 'Walk', 'WeightTraining'], days: [3, 4, 4, 3, 4, 4, 3], cur: 3 },
  { id: 'm7', strv: '55518024', name: 'Tùng Lý', sports: ['Run'], days: [2, 3, 4, 4, 3, 2, 3], cur: 2 },
  { id: 'm8', strv: '61174590', name: 'Ngọc Trịnh', sports: ['Yoga', 'Walk'], days: [4, 4, 4, 3, 4, 3, 4], cur: 2 },
  { id: 'm9', strv: '52286613', name: 'Sơn Đặng', sports: ['Ride'], days: [1, 2, 3, 2, 2, 1, 2], cur: 1 },
  { id: 'm10', strv: '64490127', name: 'Mai Cao', sports: ['Walk', 'Run'], days: [2, 1, 2, 3, 4, 3, 2], cur: 1 },
];
// Club members who synced once but are not on the curated roster (Members tab).
const CANDIDATES = [{ id: 'c1', strv: '66012458', name: 'Bảo Lâm', role: 'member' }, { id: 'c2', strv: '57731906', name: 'Quân Hồ', role: 'member' }];
const ME = 'm5';
const SPORT_ICON = { Run: '🏃', TrailRun: '🥾', Ride: '🚴', VirtualRide: '🚴', EBikeRide: '🚴', Swim: '🏊', Walk: '🚶', Hike: '🥾', Workout: '🏋️', WeightTraining: '🏋️', Yoga: '🧘', Rowing: '🚣', Elliptical: '⚙️', StairStepper: '🪜', Pickleball: '🏓' };
const sportIcon = s => SPORT_ICON[s] ?? '🏅'; // app/_components/SportIcons.tsx
const NAME = {
  Run: ['Chạy bộ buổi sáng', 'Chạy bộ buổi tối'], Ride: ['Đạp xe buổi sáng', 'Đạp xe cuối tuần'], Swim: ['Bơi buổi trưa', 'Bơi buổi trưa'],
  Walk: ['Đi bộ buổi tối', 'Đi bộ thư giãn'], Yoga: ['Yoga buổi sáng', 'Yoga buổi sáng'], WeightTraining: ['Tập tạ', 'Tập tạ'], Workout: ['Bài tập HIIT', 'Bài tập HIIT'],
};
function makeAct(id, ath, sport, day, r, mov) {
  const pace = { Run: 330 + r() * 90, Walk: 620 + r() * 100 }[sport]; // s per km
  const dist = pace ? mov / pace * 1000 : sport === 'Ride' ? mov * (22 + r() * 6) / 3.6 : sport === 'Swim' ? mov / (125 + r() * 25) * 100 : 0;
  const am = r() < 0.6;
  return { id, ath, sport, name: t(NAME[sport][am ? 0 : 1]), day, dist: Math.round(dist), mov: Math.round(mov), ela: Math.round(mov + 60 + r() * 400), priv: false };
}
function pickDays(r, n, maxDay) { const all = [0, 1, 2, 3, 4, 5, 6].slice(0, maxDay + 1); const out = []; while (out.length < n && all.length) out.push(all.splice(Math.floor(r() * all.length), 1)[0]); return out.sort(); }
const REACTIONS = ['fire', 'heart', 'muscle', 'rocket', 'clap', 'goat'];

/* ---------- state ---------- */
let S;
const ver = n => S.versions.find(v => v.v === n);
const active = () => ver(S.cur).def;
const member = id => S.members.find(m => m.id === id);
const weekEnded = mon => addD(mon, 6) < S.today; // hasIsoWeekEnded, on demo days
const curMon = () => mondayOf(S.today);

/** Port of recomputeWeek(): upsert the weekly summary, then open / keep / auto-cancel the penalty. */
function recompute(ath, mon) {
  const rs = active();
  // Private activities (visibility "only_me") are not verifiable and must not count.
  const ev = applyRulesForWeek(S.acts.filter(a => a.ath === ath && !a.priv), rs, mon);
  S.sums[ath + '|' + mon] = { ath, mon, ...ev, ver: S.cur };
  const existing = S.penalties.find(p => p.ath === ath && p.mon === mon);
  let action = 'none';
  // A penalty only appears once the ISO week has ended: nobody is charged mid-week.
  if (ev.status === 'fail' && weekEnded(mon)) {
    if (existing) action = 'unchanged';
    else if (rs.penaltyAmount > 0) {
      S.penalties.push({ id: 'p' + (++S.seq), ath, mon, amount: rs.penaltyAmount, currency: rs.penaltyCurrency, status: 'pending', ver: S.cur, snapshot: clone(rs), qr: S.qr, createdDay: S.today, paidDay: null });
      action = 'created';
    }
  } else if (ev.status === 'pass' && existing?.status === 'pending') {
    existing.status = 'cancelled'; existing.notes = 'auto-cancelled: week now passes';
    action = 'cancelled';
  }
  return { ...ev, action, existing: existing?.status ?? null };
}
const recomputeTeam = mon => S.roster.map(id => ({ ath: id, ...recompute(id, mon) }));

function seed() {
  const realToday = K(new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())));
  const C = mondayOf(realToday); // the demo clock sits on Saturday of the current ISO week
  S = { v: 2, seedDay: realToday, today: addD(C, 5), seq: 100, members: MEMBERS.map(m => ({ id: m.id, strv: m.strv, name: m.name })),
    roster: MEMBERS.map(m => m.id), acts: [], strava: [], sums: {}, penalties: [], keys: [], versions: [], cur: 1, qr: 1,
    rx: {}, mine: {}, guest: null, penaltyStart: null, done: {} };
  const weeks = [-7, -6, -5, -4, -3, -2, -1].map(n => addD(C, 7 * n));
  S.penaltyStart = isoWeek(weeks[0]);
  // Weeks -7..-4 ran on v1 (the repo default), v2 (the club's day-based rule) was published on Monday of week -3, with a new QR.
  S.versions.push({ v: 1, def: RULES_V1(), day: weeks[0] });
  let n = 0;
  weeks.forEach((mon, wi) => {
    if (wi === 4) { S.versions.push({ v: 2, def: RULES_V2(), day: mon }); S.cur = 2; S.qr = 2; }
    for (const m of MEMBERS) {
      const r = rng(m.id + mon);
      pickDays(r, m.days[wi], 6).forEach(d => S.acts.push(makeAct('a' + (++n), m.id, m.sports[Math.floor(r() * m.sports.length)], addD(mon, d), r, 1900 + r() * 2600)));
      if (wi >= 4 && r() < 0.35) { const d = [0, 1, 2, 3, 4, 5, 6].find(x => !S.acts.some(a => a.ath === m.id && a.day === addD(mon, x))); if (d !== undefined) S.acts.push(makeAct('a' + (++n), m.id, 'Walk', addD(mon, d), r, 900 + r() * 700)); }
    }
    // Week -1 was last recomputed on its Sunday, before it ended, so its penalties appear on the next recompute.
    S.today = wi === 6 ? addD(mon, 6) : addD(mon, 7);
    recomputeTeam(mon);
  });
  S.penalties.forEach(p => { if (p.mon < weeks[4]) { p.status = 'paid'; p.paidDay = addD(p.mon, 9); } });
  S.today = addD(C, 5);
  for (const m of MEMBERS) {
    if (m.id === ME) continue;
    const r = rng(m.id + C);
    pickDays(r, m.cur, 5).forEach(d => S.acts.push(makeAct('a' + (++n), m.id, m.sports[Math.floor(r() * m.sports.length)], addD(C, d), r, 1900 + r() * 2400)));
  }
  // The visitor: 3 active days synced, plus a 29-minute run that does not count.
  const me = (id, sport, d, dist, mov, name, priv = false) => ({ id, ath: ME, sport, name: t(name), day: addD(C, d), dist, mov, ela: mov + 240, priv });
  S.acts.push(me('a' + (++n), 'Run', 0, 5210, 1980, 'Chạy bộ buổi sáng'), me('a' + (++n), 'Ride', 2, 18400, 2460, 'Đạp xe buổi sáng'),
    me('a' + (++n), 'Run', 3, 4630, 1740, 'Chạy nhẹ hồi phục'), me('a' + (++n), 'Walk', 4, 3120, 2100, 'Đi bộ thư giãn'));
  // Still only on Strava: what a sync will pull. The walk is "Only You", so it never counts.
  S.strava = [me('s1', 'Run', 5, 6120, 2190, 'Chạy bộ buổi sáng'), me('s2', 'Walk', 4, 2410, 1980, 'Đi bộ buổi tối', true)];
  recomputeTeam(C);
  // Reactions on recent activities.
  S.acts.filter(a => a.day >= weeks[5] && !a.priv).forEach(a => { const r = rng('rx' + a.id); if (r() < 0.55) { const c = {}; REACTIONS.forEach(k => { if (r() < 0.3) c[k] = 1 + Math.floor(r() * 3); }); if (Object.keys(c).length) S.rx[a.id] = c; } });
  S.keys = [
    { id: 'k1', label: "Lan's extension", prefix: 'sops_Q7fK2mX', day: weeks[0], used: addD(C, 4), revoked: false },
    { id: 'k2', label: 'Club laptop', prefix: 'sops_b81LwZt', day: weeks[1], used: addD(C, 3), revoked: false },
    { id: 'k3', label: 'Staging', prefix: 'sops_Vn0eHqP', day: weeks[0], used: null, revoked: true },
  ];
  return S;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(ST_KEY)); if (s && s.v === 2 && s.seedDay === K(new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())))) return s; } catch { /* corrupt or blocked storage: reseed */ }
  return null;
}
function save() { if (save.off) return; try { localStorage.setItem(ST_KEY, JSON.stringify(S)); } catch { /* private mode: demo still works in memory */ } }
S = load(); if (!S) { seed(); save(); }
function resetDemo() { seed(); save(); }
function onSync(cb) { addEventListener('storage', e => { if (e.key === ST_KEY) { const s = load(); if (s) { S = s; cb(); } } }); }
function markDone(id) { if (S.done[id]) return; S.done[id] = Date.now(); save(); window.onDone?.(id); }

/* ---------- read models ---------- */
const actsOf = (ath, mon) => S.acts.filter(a => a.ath === ath && !a.priv && (!mon || mondayOf(a.day) === mon));
/** Leaderboard for a week, sorted like db/queries/leaderboard.ts: PASS first, then valid count, distance equivalent, moving time, name. */
function leaderboard(mon) {
  if (!S.roster.some(id => S.sums[id + '|' + mon])) return []; // no weekly summaries yet: the page shows its empty state
  const rows = S.roster.map(member).map(m => {
    const s = S.sums[m.id + '|' + mon] || { validCount: 0, totalCount: 0, eq: 0, status: 'fail', validIds: [] };
    const acts = actsOf(m.id, mon);
    const status = mon === curMon() && s.status !== 'pass' ? 'pending' : s.status;
    return { m, s, status, valid: s.validCount, eq: s.eq, acts: acts.length, dist: acts.reduce((x, a) => x + a.dist, 0), mov: acts.reduce((x, a) => x + a.mov, 0), sports: [...new Set(acts.map(a => a.sport))], streak: streak(m.id, mon) };
  });
  rows.sort((a, b) => (b.s.status === 'pass') - (a.s.status === 'pass') || b.valid - a.valid || b.eq - a.eq || b.mov - a.mov || a.m.name.localeCompare(b.m.name));
  return rows;
}
/** Consecutive PASS weeks up to `mon`. Only a FAIL breaks it; the week still running is skipped unless it already passed. */
function streak(ath, mon) {
  let n = 0;
  for (let w = mon; ; w = addD(w, -7)) {
    const s = S.sums[ath + '|' + w];
    if (!s) { if (w === mon && !weekEnded(w)) continue; return n; }
    if (s.status === 'pass') n++;
    else if (weekEnded(w)) return n;
  }
}
const weeksOf = () => [...new Set(Object.values(S.sums).map(s => s.mon))].sort();
const visiblePenalties = () => S.penalties.filter(p => { const w = isoWeek(p.mon), st = S.penaltyStart; return !st || w.y > st.y || (w.y === st.y && w.w >= st.w); });

/* ---------- actions ---------- */
/** Pull activities that are only on Strava, then recompute every touched week (POST /api/public/sync). */
function syncFromStrava() {
  const pushed = S.strava.splice(0);
  const dedup = actsOf(ME).filter(a => a.day >= addD(S.today, -30)).length;
  S.acts.push(...pushed);
  const results = [...new Set(pushed.map(a => mondayOf(a.day)))].map(mon => ({ mon, ...recompute(ME, mon) }));
  save();
  return { added: pushed.length, dedup, results };
}
/** Operations > Recompute: POST /api/admin/jobs/recompute-week. */
function recomputeWeek(mon) {
  const res = recomputeTeam(mon);
  save();
  const cnt = k => res.filter(r => r.action === k).length;
  return { mon, n: res.length, res, pass: res.filter(r => r.status === 'pass').length, fail: res.filter(r => r.status === 'fail').length,
    created: cnt('created'), cancelled: cnt('cancelled'), unchanged: cnt('unchanged'), none: cnt('none'), ended: weekEnded(mon) };
}
function publishRuleSet(text) {
  const r = validateRuleSet(text);
  if (!r.ok) return r;
  const v = Math.max(...S.versions.map(x => x.v)) + 1;
  S.versions.push({ v, def: r.value, day: S.today });
  S.cur = v; save();
  return { ok: true, v };
}
function setPenalty(id, status) {
  const p = S.penalties.find(x => x.id === id);
  if (!p) return false;
  p.status = status; p.paidDay = status === 'paid' ? S.today : null;
  save();
  return true;
}
/** API key: the raw value exists only in the return value (shown once); state keeps the prefix. */
function createKey(label) {
  const b = new Uint8Array(32); crypto.getRandomValues(b);
  const raw = 'sops_' + btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const k = { id: 'k' + (++S.seq), label, prefix: raw.slice(0, 12), day: S.today, used: null, revoked: false };
  S.keys.unshift(k); save();
  return { ...k, raw };
}
function revokeKey(id) { const k = S.keys.find(x => x.id === id); if (k && !k.revoked) { k.revoked = true; save(); } }
function uploadQr() { S.qr += 1; save(); return `https://blob.example/qr/${TEAM.slug}-${S.qr}.png`; }
/** Toggle a reaction for a viewer ('me' = the signed-in athlete, 'guest' = the checked-in visitor). */
function react(actId, kind, who) {
  const mine = (S.mine[who] ||= {})[actId] ||= [], c = S.rx[actId] ||= {};
  if (mine.includes(kind)) { mine.splice(mine.indexOf(kind), 1); c[kind] = Math.max(0, (c[kind] || 1) - 1); }
  else { mine.push(kind); c[kind] = (c[kind] || 0) + 1; }
  save();
}

/* ---------- visual QR (decorative: encodes nothing, deterministic per seed) ---------- */
function qrSvg(seed, label) {
  const N = 25; const r = rng(seed); let d = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const f = [[0, 0], [N - 7, 0], [0, N - 7]].find(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
    let on;
    if (f) { const dx = x - f[0], dy = y - f[1]; on = dx >= 0 && dy >= 0 && dx <= 6 && dy <= 6 && (Math.max(Math.abs(dx - 3), Math.abs(dy - 3)) !== 2); }
    else on = r() < 0.5;
    if (on) d += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg class="qr-svg" viewBox="-1 -1 ${N + 2} ${N + 2}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><path d="${d}" fill="#0F172A"/></svg>`;
}

/* ---------- self-test: open the demo with #selftest ---------- */
function selfTest() {
  const keep = S; save.off = true;
  const ok = (c, m) => { if (!c) throw new Error('selftest: ' + m); };
  const A = (sport, day, mov, dist = 0, x = {}) => ({ id: 't' + Math.random(), ath: 'x', sport, day, dist, mov, ela: mov, priv: false, ...x });
  try {
    const v1 = RULES_V1(), v2 = RULES_V2(), mon = '2026-03-02';
    ok(!evaluateActivity(A('Run', mon, 29 * 60, 4500), v2).valid, '29-minute run does not count');
    ok(evaluateActivity(A('Run', mon, 30 * 60, 4500), v2).valid, '30-minute run counts');
    ok(evaluateActivity(A('Yoga', mon, 31 * 60), v2).valid, 'any sport counts by time');
    const four = [0, 1, 2, 3].map(d => A('Run', addD(mon, d), 2000, 5000));
    ok(applyRulesForWeek(four, v2, mon).status === 'pass', '4 active days = PASS');
    ok(applyRulesForWeek(four.slice(0, 3), v2, mon).status === 'fail', '3 active days = FAIL');
    const sameDay = [0, 0, 1, 1].map(d => A('Run', addD(mon, d), 2000, 5000));
    ok(applyRulesForWeek(sameDay, v2, mon).validCount === 2, 'days mode counts distinct days');
    ok(applyRulesForWeek(sameDay, v1, mon).status === 'pass', 'activities mode counts each activity');
    ok(applyRulesForWeek([...four.slice(0, 3), A('Run', addD(mon, 7), 2000, 5000)], v2, mon).validCount === 3, 'next Monday belongs to the next week');
    ok(evaluateActivity(A('Swim', mon, 600, 250), v1).valid && !evaluateActivity(A('Swim', mon, 600, 240), v1).valid, 'swim ×4 ≥ 1000 m');
    ok(evaluateActivity(A('Ride', mon, 600, 2300), v1).valid && !evaluateActivity(A('Ride', mon, 600, 2000), v1).valid, 'ride ×0.45 ≥ 1000 m');
    ok(!evaluateActivity(A('Run', mon, 600, 999), v1).valid, 'run under 1 km');
    ok(evaluateActivity(A('WeightTraining', mon, 1800), v1).eq === 4000, 'gym counts as 4 km equivalent');
    ok(!evaluateActivity(A('Kitesurf', mon, 9999, 9999), v1).valid, 'no matching rule = not valid');
    ok(validateRuleSet({ ...v2, perSportRules: [] }).ok === false && validateRuleSet({ ...v2, minValidActivitiesPerWeek: -1 }).ok === false, 'schema rejects bad rule sets');
    ok(validateRuleSet(JSON.stringify(v1)).ok && validateRuleSet('{').ok === false, 'schema parses JSON');
    seed();
    const C = curMon(), prev = addD(C, -7);
    ok(!S.penalties.some(p => p.mon === C), 'no penalty while the week is running');
    ok(!S.penalties.some(p => p.mon === prev), 'the just-ended week has no penalty before its recompute');
    ok(S.sums[ME + '|' + C].validCount === 3, 'the 29-minute run is not a 4th day');
    const lb = leaderboard(C);
    ok(lb.every((r, i) => i === 0 || !(r.s.status === 'pass' && lb[i - 1].s.status !== 'pass')), 'PASS rows rank first');
    ok(S.penalties.filter(p => p.ver === 1).every(p => p.snapshot.countingUnit === 'activities'), 'v1 penalties keep the v1 snapshot');
    const cur = recomputeWeek(C);
    ok(cur.created === 0 && !cur.ended, 'recomputing the running week creates no penalty');
    const rw = recomputeWeek(prev);
    ok(rw.created === rw.fail && rw.created > 0 && S.penalties.filter(p => p.mon === prev).every(p => p.status === 'pending' && p.amount === 100000), 'recomputing an ended week opens a 100,000 VND penalty per FAIL');
    ok(recomputeWeek(prev).created === 0, 'recompute is idempotent');
    const sy = syncFromStrava();
    ok(sy.added === 2 && S.sums[ME + '|' + C].validCount === 4 && S.sums[ME + '|' + C].status === 'pass', 'sync makes the 4th day = PASS');
    ok(!S.sums[ME + '|' + C].validIds.includes('s2'), 'private activity does not count');
    const pend = S.penalties.find(p => p.mon === prev && p.status === 'pending');
    const before = JSON.stringify(S.penalties.map(p => [p.id, p.amount, p.snapshot.minValidActivitiesPerWeek]));
    ok(publishRuleSet(JSON.stringify({ ...active(), minValidActivitiesPerWeek: 3, penaltyAmount: 50000 })).ok && S.cur === 3, 'publish creates v3');
    ok(JSON.stringify(S.penalties.map(p => [p.id, p.amount, p.snapshot.minValidActivitiesPerWeek])) === before, 'publishing does not change existing penalties');
    S.acts.push(...[0, 1, 2, 3].map(d => ({ ...A('Run', addD(prev, d), 2000, 5000), ath: pend.ath })));
    ok(recompute(pend.ath, prev).action === 'cancelled' && pend.status === 'cancelled', 'a late sync that passes the week cancels the pending penalty');
    const p2 = S.penalties.find(p => p.status === 'pending');
    ok(setPenalty(p2.id, 'paid') && p2.status === 'paid' && setPenalty(p2.id, 'pending') && p2.status === 'pending', 'mark paid and revert');
    const k = createKey('test');
    ok(/^sops_[\w-]{43}$/.test(k.raw) && k.prefix === k.raw.slice(0, 12) && !JSON.stringify(S).includes(k.raw), 'API key shown once, only the prefix is stored');
    const a = S.acts.find(x => x.ath !== ME); react(a.id, 'fire', 'me'); const c1 = S.rx[a.id].fire; react(a.id, 'fire', 'me');
    ok((S.rx[a.id].fire || 0) === c1 - 1, 'a second tap removes the reaction');
    console.log('%cStravaOps selftest: all checks passed', 'color:#16A34A;font-weight:bold');
  } finally { S = keep; save.off = false; }
}
if (location.hash === '#selftest') addEventListener('load', selfTest);
