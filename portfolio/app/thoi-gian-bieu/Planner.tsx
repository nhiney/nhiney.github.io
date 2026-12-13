"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Navbar } from "@/components/layout/Navbar";
import s from "./planner.module.css";
import { SEP, parseMeal, searchFoods, type Item } from "./foods";

type Tag = "thesis" | "code" | "learn" | "life";
type Slot = { id: string; start: string; end: string; label: string; note: string; tag: Tag; after?: { label: string; note: string; tag: Tag } };
type Cup = { time: string; ml: number; note: string };
type Milestone = { from: string; to: string; title: string; note: string };
// Every personal string (labels, dates, categories) lives in the encrypted vault, never in this file.
type Data = {
  start: string; defense: string; event: string; phases: [string, string]; tags: Record<Tag, string>; planFields: [string, string][];
  kcal: string; slots: Slot[]; water: Cup[]; milestones: Milestone[];
};
type Expense = { n: string; a: number; k: string };
type Eat = { n: string; q: string; k: number; m: number };
// t = text, d = done, at = "HH:MM" when the line starts with a time, hi = marked important with "!".
type Todo = { t: string; d: boolean; at?: string; hi?: boolean };
// food / todo are optional: days saved before those tabs existed have none.
type Day = { done: Record<string, boolean>; water: Record<string, boolean>; exp: Expense[]; plan: Record<string, string>; food?: Eat[]; todo?: Todo[] };
type Vault = { v: number; iter: number; salt: string; iv: string; data: string };

const PASS_KEY = "lich24h:pass";
const DAYS_KEY = "lich24h:days";
const MEALS = ["Sáng", "Trưa", "Phụ", "Tối"];
const TABS = [
  ["plan", "Lịch"],
  ["todo", "Việc"],
  ["water", "Nước"],
  ["food", "Ăn uống"],
  ["tomorrow", "Ngày mai"],
  ["stats", "Thống kê"],
] as const;
type TabId = (typeof TABS)[number][0];

// ---------- helpers ----------
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDate = (x: string) => { const [y, m, d] = x.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (x: string, n: number) => { const d = parseDate(x); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a: string, b: string) => Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 864e5);
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const span = (a: number, b: number) => (b - a + 1440) % 1440;
const inSlot = (sl: Slot, min: number) => { const a = toMin(sl.start), b = toMin(sl.end); return a < b ? min >= a && min < b : min >= a || min < b; };
const fmtDur = (m: number) => { const h = Math.floor(m / 60), r = m % 60; return h && r ? `${h} giờ ${r} phút` : h ? `${h} giờ` : `${r} phút`; };
const shortDur = (m: number) => { const h = Math.floor(m / 60), r = m % 60; return h && r ? `${h}g${String(r).padStart(2, "0")}` : h ? `${h} giờ` : `${r} phút`; };
const emptyDay = (): Day => ({ done: {}, water: {}, exp: [], plan: {} });
const WEEKDAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const dayLabel = (x: string) => { const d = parseDate(x); return `${WEEKDAYS[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`; };

function store(key: string, value?: string | null) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* storage blocked: the page still works for this visit */ }
  return null;
}

const fromB64 = (x: string) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0));
async function openVault(v: Vault, pass: string): Promise<Data> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: fromB64(v.salt), iterations: v.iter, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(v.iv) }, key, fromB64(v.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

function slotsFor(data: Data, date: string): Slot[] {
  const after = date > data.defense;
  return data.slots.map((sl) => (after && sl.after ? { ...sl, ...sl.after } : sl));
}

// ---------- icons ----------
const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const I = {
  todo: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  clock: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", flag: "M5 21V4M5 4h12l-2.5 4.5L17 13H5",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", history: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  spark: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z", down: "M6 9l6 6 6-6",
  left: "M15 18l-6-6 6-6", right: "M9 18l6-6-6-6", check: "M5 12.5l4.5 4.5L19 7.5", x: "M6 6l12 12M18 6L6 18", plus: "M12 5v14M5 12h14",
  lock: "M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z", save: "M12 3v12M7 10l5 5 5-5M5 21h14",
  plan: "M3 6h18v15H3zM3 10h18M8 3v4M16 3v4", water: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  food: "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 0-4 2.5-4 6.5S14.5 14 17 14", tomorrow: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01", stats: "M4 20V10M10 20V4M16 20v-7M22 20H2",
};

// One glyph per category, so a block reads at a glance even without its colour.
const TAG_ICON: Record<Tag, string> = {
  thesis: "M22 9L12 4 2 9l10 5 10-5zM6 11v5c3 2.5 9 2.5 12 0v-5",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
  learn: "M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z",
  life: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
};

const noSub = () => () => {};

// ---------- root ----------
export function Planner({ vault }: { vault: Vault }) {
  const [data, setData] = useState<Data | null>(null);
  const [checking, setChecking] = useState(true);
  // true only in the browser: the page portals into <body>, which does not exist during prerender
  const mounted = useSyncExternalStore(noSub, () => true, () => false);
  // Follow the site theme (the Navbar's toggle flips the "dark" class on <html>), so this page and the rest of the site always match.
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setDark(html.classList.contains("dark"));
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const saved = store(PASS_KEY);
    (saved ? openVault(vault, saved).then(setData) : Promise.resolve())
      .catch(() => store(PASS_KEY, null))
      .finally(() => setChecking(false));
  }, [vault]);

  // Portal to <body>: the layout's <main> is its own stacking context, so the site navbar would otherwise sit on top.
  if (!mounted) return null;
  return createPortal(
    <div className={cx(s.root, dark && s.dark, "ph-no-capture")}>
      {/* The site's own header, same as the home page; the wrapper keeps it from sticking so the date bar below can. */}
      <div className={s.siteNav}><Navbar /></div>
      {data ? (
        <App data={data} onLock={() => { store(PASS_KEY, null); setData(null); }} />
      ) : (
        <Lock vault={vault} checking={checking} onOpen={setData} />
      )}
    </div>,
    document.body,
  );
}

function Lock({ vault, checking, onOpen }: { vault: Vault; checking: boolean; onOpen: (d: Data) => void }) {
  const [pass, setPass] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!pass) return;
    setBusy(true); setError("");
    try {
      const d = await openVault(vault, pass.trim());
      if (remember) store(PASS_KEY, pass.trim());
      onOpen(d);
    } catch {
      setError("Mật khẩu chưa đúng. Kiểm tra lại chữ thường và dấu gạch ngang.");
    } finally { setBusy(false); }
  }

  return (
    <div className={s.lockWrap}>
      <form className={s.lockCard} onSubmit={submit}>
        <span className={s.lockIcon}><Icon d={I.lock} size={22} /></span>
        <h1 className={s.lockTitle}>Trang riêng tư</h1>
        <p className={s.lockText}>Nhập mật khẩu để mở. Nội dung được mã hóa, chỉ giải mã trên máy của bạn.</p>
        <label className={s.field}>
          <span>Mật khẩu</span>
          <input className={s.input} type="password" autoComplete="current-password" autoFocus value={pass}
            onChange={(e) => setPass(e.target.value)} disabled={checking || busy} aria-invalid={!!error} />
        </label>
        <label className={s.remember}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Ghi nhớ trên thiết bị này
        </label>
        {error && <p className={s.error} role="alert">{error}</p>}
        <button className={cx(s.btn, s.btnPrimary, s.block)} disabled={checking || busy || !pass}>
          {checking ? "Đang kiểm tra…" : busy ? "Đang mở…" : "Mở khóa"}
        </button>
      </form>
    </div>
  );
}

// ---------- app ----------
function App({ data, onLock }: { data: Data; onLock: () => void }) {
  const [days, setDays] = useState<Record<string, Day>>(() => {
    try { return JSON.parse(store(DAYS_KEY) || "{}"); } catch { return {}; }
  });
  const [now, setNow] = useState(() => new Date());
  const today = ymd(now);
  // Before the plan's first day, open on that day instead of an empty "today".
  const [cur, setCur] = useState(() => { const t = ymd(new Date()); return t < data.start ? data.start : t; });
  const [tab, setTab] = useState<TabId>("plan");

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { store(DAYS_KEY, JSON.stringify(days)); }, [days]);

  const v = days[cur] ?? emptyDay();
  const update = (fn: (d: Day) => Day) => setDays((p) => ({ ...p, [cur]: fn(p[cur] ?? emptyDay()) }));
  const toggleSlot = (id: string, on: boolean) => update((d) => ({ ...d, done: { ...d.done, [id]: on } }));
  const toggleCup = (i: number, on: boolean) => update((d) => ({ ...d, water: { ...d.water, [i]: on } }));

  const isToday = cur === today;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots = slotsFor(data, cur);
  const score = (date: string) => {
    const d = days[date], sl = slotsFor(data, date), tot = sl.length + data.water.length;
    if (!d) return { n: 0, tot };
    return { n: sl.filter((x) => d.done[x.id]).length + data.water.filter((_, i) => d.water[i]).length, tot };
  };
  const sc = score(cur);
  const curIdx = isToday ? slots.findIndex((x) => inSlot(x, nowMin)) : -1;
  const todoLeft = (v.todo ?? []).filter((x) => !x.d).length;
  const [dialOpen, setDialOpen] = useState(false);

  // The current block drives the focus bar (phones) and the sidebar CTA (desktop).
  const c = curIdx >= 0 ? slots[curIdx] : null;
  const cDone = !!c && !!v.done[c.id];
  const cLeft = c ? span(nowMin, toMin(c.end)) : 0;
  const cPct = c ? Math.min(1, span(toMin(c.start), nowMin) / (span(toMin(c.start), toMin(c.end)) || 1)) : 0;
  const nx = curIdx >= 0 ? slots[(curIdx + 1) % slots.length] : null;
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  // Days live only in this browser's localStorage, so offer a plain JSON copy.
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(days, null, 2)], { type: "application/json" }));
    a.download = `lich24h-${today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <>
      <header className={s.top}>
        <div className={s.topIn}>
          <div className={s.dateNav}>
            <button className={s.iconBtn} onClick={() => setCur(addDays(cur, -1))} aria-label="Ngày trước"><Icon d={I.left} /></button>
            <div className={s.dateText}>
              <strong>{isToday && <em className={s.kicker}>Hôm nay</em>}{dayLabel(cur)}</strong>
              <span>
                {cur < data.start
                  ? `Bắt đầu từ ${dayLabel(data.start)}`
                  : `Ngày ${diffDays(data.start, cur) + 1} · ${cur <= data.defense ? data.phases[0] : data.phases[1]}`}
              </span>
            </div>
            <button className={s.iconBtn} onClick={() => setCur(addDays(cur, 1))} aria-label="Ngày sau"><Icon d={I.right} /></button>
            {!isToday && <button className={cx(s.btn, s.btnSm)} onClick={() => setCur(today)}>Hôm nay</button>}
          </div>
          <div className={s.topRight}>
            <div className={s.prog} role="img" aria-label={`${sc.n} trên ${sc.tot} mục đã xong`}>
              <span className={s.progNum}><b>{sc.n}</b>/{sc.tot} mục xong</span>
              <i className={s.progBar}><i style={{ width: `${sc.tot ? (sc.n / sc.tot) * 100 : 0}%` }} /></i>
            </div>
            <button className={s.iconBtn} onClick={backup} aria-label="Tải bản sao lưu dữ liệu" title="Sao lưu dữ liệu (JSON)"><Icon d={I.save} /></button>
            <button className={s.iconBtn} onClick={onLock} aria-label="Khóa trang" title="Khóa trang"><Icon d={I.lock} /></button>
          </div>
        </div>
        {/* Below 1024px the sidebar folds into this bar; the chevron unfolds the full dial. */}
        <div className={cx(s.focus, c ? s[c.tag] : undefined)}>
          <div className={s.focusIn}>
            <span className={s.focusTime}>{isToday ? hhmm : `${sc.n}/${sc.tot}`}</span>
            <span className={s.focusText}>
              <b>{c ? c.label : isToday ? "Ngoài lịch" : "mục đã xong"}</b>
              {c && <small>còn {fmtDur(cLeft)}</small>}
            </span>
            {c && (
              <button className={cx(s.btn, s.btnSm, !cDone && s.btnPrimary)} onClick={() => toggleSlot(c.id, !cDone)} aria-label={cDone ? `Bỏ đánh dấu ${c.label}` : `Xong ${c.label}`}>
                {cDone ? "Bỏ" : <><Icon d={I.check} size={15} />Xong</>}
              </button>
            )}
            <button className={cx(s.iconBtn, s.chev, dialOpen && s.chevOn)} onClick={() => setDialOpen(!dialOpen)}
              aria-expanded={dialOpen} aria-controls="planner-dial" aria-label={dialOpen ? "Thu gọn vòng 24 giờ" : "Mở vòng 24 giờ"}>
              <Icon d={I.down} />
            </button>
          </div>
          {c && <i className={s.focusBar} style={{ width: `${cPct * 100}%` }} aria-hidden="true" />}
        </div>
      </header>

      <main className={s.wrap}>
        <div className={s.layout}>
          <aside id="planner-dial" className={cx(s.left, dialOpen && s.leftOpen)}>
            {c && nx && (
              <section className={cx(s.card, s.nowCard, s[c.tag])}>
                <div className={s.nowTop}>
                  <span className={s.nowTag}><Icon d={TAG_ICON[c.tag]} size={15} />{data.tags[c.tag]}</span>
                  <span className={s.nowRange}>{c.start} – {c.end}</span>
                </div>
                <h2 className={s.nowTitle}>{c.label}</h2>
                {c.note && <p className={s.nowNote}>{c.note}</p>}
                <div className={s.nowProg}>
                  <i className={s.nowBar}><i style={{ width: `${cPct * 100}%` }} /></i>
                  <span>còn <b>{fmtDur(cLeft)}</b></span>
                </div>
                <button className={cx(s.btn, s.block, s.cta, !cDone && s.btnPrimary)} onClick={() => toggleSlot(c.id, !cDone)}>
                  {cDone ? "Bỏ đánh dấu" : <><Icon d={I.check} size={17} /><span>Xong việc này</span></>}
                </button>
                <p className={cx(s.next, s[nx.tag])}><i className={s.dot} />Tiếp theo <b>{nx.start}</b> · {nx.label}</p>
              </section>
            )}
            <section className={s.card}>
              <Dial slots={slots} tags={data.tags} done={v.done} nowMin={isToday ? nowMin : null} score={sc} />
            </section>
            <Countdown data={data} date={cur} />
          </aside>

          <section className={s.right}>
            <nav className={s.tabs} role="tablist" aria-label="Mục">
              {TABS.map(([id, label]) => (
                <button key={id} role="tab" aria-selected={tab === id} className={cx(s.tab, tab === id && s.tabOn)} onClick={() => {
                  setTab(id);
                  // Phones stack the dial above the panel: jump to the panel so the tap shows its content.
                  if (window.innerWidth < 1024) requestAnimationFrame(() => document.getElementById("planner-panel")?.scrollIntoView({ block: "start" }));
                }}>
                  <Icon d={I[id]} size={18} /><span>{label}</span>
                  {id === "todo" && todoLeft > 0 && <b className={s.badge} aria-label={`${todoLeft} việc chưa xong`}>{todoLeft}</b>}
                </button>
              ))}
            </nav>
            <div role="tabpanel" id="planner-panel" className={s.panel}>
              {tab === "plan" && <PlanTab data={data} days={days} cur={cur} slots={slots} v={v} curIdx={curIdx} toggle={toggleSlot} />}
              {tab === "todo" && <TodoTab key={cur} cur={cur} days={days} v={v} isToday={isToday} nowMin={nowMin} update={update} />}
              {tab === "water" && <WaterTab data={data} v={v} isToday={isToday} nowMin={nowMin} toggle={toggleCup} />}
              {tab === "food" && <FoodTab data={data} days={days} cur={cur} v={v} update={update} />}
              {tab === "tomorrow" && <TomorrowTab fields={data.planFields} cur={cur} v={v} update={update} />}
              {tab === "stats" && <StatsTab data={data} days={days} start={data.start} goal={kcalGoals(data.kcal).total} today={today} cur={cur} score={score} onPick={setCur} />}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

// ---------- 24h dial ----------
const C = 150, R = 120, W = 14;
const ang = (m: number) => (m / 1440) * 360 - 90;
const pt = (r: number, deg: number) => { const a = (deg * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
function arc(a0: number, a1: number, r: number) {
  const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

function Dial({ slots, tags, done, nowMin, score }: {
  slots: Slot[]; tags: Record<Tag, string>; done: Record<string, boolean>; nowMin: number | null; score: { n: number; tot: number };
}) {
  const cur = nowMin === null ? null : slots.find((x) => inSlot(x, nowMin)) ?? null;
  const hh = nowMin === null ? "" : `${String(Math.floor(nowMin / 60)).padStart(2, "0")}:${String(nowMin % 60).padStart(2, "0")}`;
  return (
    <div className={s.dial}>
      <div className={s.dialBox}>
      <svg viewBox="0 0 300 300" role="img" aria-label="Vòng 24 giờ, màu theo nhóm việc; phần đậm là việc đã xong">
        <circle cx={C} cy={C} r={R} className={s.dialTrack} strokeWidth={W} />
        {Array.from({ length: 24 }, (_, h) => {
          const len = h % 6 === 0 ? 8 : 4;
          const [x0, y0] = pt(R + W / 2 + 4, ang(h * 60)), [x1, y1] = pt(R + W / 2 + 4 + len, ang(h * 60));
          return <line key={h} x1={x0} y1={y0} x2={x1} y2={y1} className={cx(s.tick, h % 6 === 0 && s.tickMajor)} />;
        })}
        {[0, 6, 12, 18].map((h) => { const [x, y] = pt(R - W / 2 - 14, ang(h * 60)); return <text key={h} x={x} y={y} className={s.hour}>{h}h</text>; })}
        {slots.map((sl) => {
          const m0 = toMin(sl.start); let m1 = toMin(sl.end); if (m1 <= m0) m1 += 1440;
          const isCur = cur?.id === sl.id;
          return <path key={sl.id} d={arc(ang(m0) + 0.7, ang(m1) - 0.7, R)} strokeWidth={isCur ? W + 10 : W}
            className={cx(s.seg, s[sl.tag], done[sl.id] ? s.segDone : s.segTodo, isCur && s.segCur)} />;
        })}
        {nowMin !== null && (() => {
          const [x0, y0] = pt(R - W / 2 - 4, ang(nowMin)), [x1, y1] = pt(R + W / 2 + 14, ang(nowMin)), [x, y] = pt(R + W / 2 + 14, ang(nowMin));
          return <g className={s.hand}><line x1={x0} y1={y0} x2={x1} y2={y1} /><circle cx={x} cy={y} r={3.5} /></g>;
        })()}
      </svg>
      <div className={s.dialCenter}>
        <span className={s.dialTime}>{nowMin === null ? `${score.tot ? Math.round((score.n / score.tot) * 100) : 0}%` : hh}</span>
        <span className={s.dialLeft}>{score.n}/{score.tot} mục xong</span>
      </div>
      </div>
      <div className={s.legend}>
        {(Object.keys(tags) as Tag[]).map((t) => <span key={t}><i className={cx(s.dot, s[t])} />{tags[t]}</span>)}
      </div>
    </div>
  );
}

function Countdown({ data, date }: { data: Data; date: string }) {
  const left = diffDays(date, data.defense);
  if (left < 0) return null;
  const mi = data.milestones.findIndex((m) => date >= m.from && date <= m.to);
  const m = data.milestones[mi];
  const day = parseDate(data.defense);
  return (
    <section className={cx(s.card, s.countdown)}>
      <div className={s.cdTop}>
        <span className={s.cdNum}>{left === 0 ? "Hôm nay" : left}</span>
        <span className={s.cdUnit}>{left === 0 ? data.event : `ngày nữa đến ${data.event} ${day.getDate()}/${day.getMonth() + 1}`}</span>
      </div>
      <div className={s.steps} aria-hidden="true">
        {data.milestones.map((x, k) => <i key={k} className={cx(k === mi && s.stepCur, date > x.to && s.stepPast)} />)}
      </div>
      {m ? <p className={s.cdMs}><b>{m.title}</b>{m.note}</p> : <p className={s.cdMs}>Bám theo lịch bên cạnh.</p>}
    </section>
  );
}

// ---------- tabs ----------
function Head({ title, note }: { title: string; note?: ReactNode }) {
  return <div className={s.head}><h2>{title}</h2>{note && <span>{note}</span>}</div>;
}

function PlanTab({ data, days, cur, slots, v, curIdx, toggle }: {
  data: Data; days: Record<string, Day>; cur: string; slots: Slot[]; v: Day; curIdx: number; toggle: (id: string, on: boolean) => void;
}) {
  const yp = days[addDays(cur, -1)]?.plan ?? {};
  const top3 = [yp.m1, yp.m2, yp.m3].filter(Boolean);
  // Opening the tab lands on the live block instead of 06:00.
  useEffect(() => { document.querySelector("[data-now]")?.scrollIntoView({ block: "center" }); }, []);
  return (
    <>
      <Head title="Lịch trong ngày" note={`Ăn ${data.kcal}`} />
      {top3.length > 0 && <p className={s.top3}><b>3 việc chính hôm nay:</b> {top3.join(" · ")}</p>}
      <ol className={s.tline}>
        {slots.map((sl, i) => {
          const on = !!v.done[sl.id], isNow = i === curIdx, dur = span(toMin(sl.start), toMin(sl.end));
          return (
            <li key={sl.id} className={cx(s.tl, s[sl.tag], on && s.tlDone, isNow && s.tlNow)} data-now={isNow || undefined}>
              <label className={s.tlLabel}>
                <span className={s.tlTime}><b>{sl.start}</b><span>{sl.end}</span></span>
                {/* capsule height grows with the block's length, like a calendar but compact */}
                <span className={s.tlRail}><span className={s.cap} style={{ height: Math.round(Math.min(112, 44 + dur * 0.3)) }}><Icon d={on ? I.check : TAG_ICON[sl.tag]} size={20} /></span></span>
                <span className={s.tlBody}>
                  {isNow && <em className={s.nowChip}>Đang diễn ra</em>}
                  <span className={s.tlTitle}>{sl.label}</span>
                  {sl.note && <span className={s.tlNote}>{sl.note}</span>}
                  <span className={s.tlMeta}><span className={s.tlTag}>{data.tags[sl.tag]}</span> · {shortDur(dur)}</span>
                </span>
                <input type="checkbox" className={s.vh} checked={on} onChange={(e) => toggle(sl.id, e.target.checked)} aria-label={`${sl.start} ${sl.label}`} />
                <span className={s.check} aria-hidden="true"><Icon d={I.check} size={15} /></span>
              </label>
            </li>
          );
        })}
      </ol>
    </>
  );
}

// One task per line. Optional leading bullet / "[ ]" / "[x]", then "!" for important, then a time ("9:00", "14h30", "9h").
function parseTodo(line: string): Todo | null {
  let x = line.replace(/^\s*(?:[-*•+]|\d+[.)])\s+/, "").trim();
  let d = false, hi = false, at: string | undefined;
  const box = x.match(/^\[([ xX]?)\]\s*/);
  if (box) { d = /x/i.test(box[1]); x = x.slice(box[0].length); }
  const bang = () => { const m = x.match(/^!+\s*/); if (m) { hi = true; x = x.slice(m[0].length); } };
  bang();
  const tm = x.match(/^(\d{1,2})[:h](\d{2})?(?:\s+|$)/i);
  if (tm && +tm[1] < 24 && +(tm[2] ?? 0) < 60) { at = `${tm[1].padStart(2, "0")}:${tm[2] ?? "00"}`; x = x.slice(tm[0].length); }
  bang();
  x = x.trim();
  if (!x) return null;
  const todo: Todo = { t: x, d };
  if (at) todo.at = at;
  if (hi) todo.hi = true;
  return todo;
}
const parseTodos = (text: string) => text.split("\n").map(parseTodo).filter((x): x is Todo => !!x);
const todoLine = (x: Todo) => `${x.d ? "[x] " : ""}${x.hi ? "! " : ""}${x.at ? x.at + " " : ""}${x.t}`;
const sameTask = (a: Todo, b: Todo) => a.t.toLowerCase() === b.t.toLowerCase();

function TodoRow({ x, late, onToggle, onRemove }: { x: Todo; late?: boolean; onToggle?: (on: boolean) => void; onRemove?: () => void }) {
  const body = (
    <>
      <span className={s.todoMain}>
        <span className={s.todoText}>{x.t}</span>
        {(x.at || x.hi) && (
          <span className={s.todoMeta}>
            {x.at && <span className={cx(s.chip, late && s.chipLate)}><Icon d={I.clock} size={12} />{x.at}{late && " · trễ"}</span>}
            {x.hi && <span className={cx(s.chip, s.chipHi)}><Icon d={I.flag} size={12} />Quan trọng</span>}
          </span>
        )}
      </span>
    </>
  );
  return (
    <li className={cx(s.todo, x.d && s.todoDone, x.hi && !x.d && s.todoHi, !onToggle && s.todoPreview)}>
      {onToggle ? (
        <label className={s.todoLabel}>
          <input type="checkbox" className={s.vh} checked={x.d} onChange={(e) => onToggle(e.target.checked)} />
          <span className={s.box} aria-hidden="true"><Icon d={I.check} size={13} /></span>
          {body}
        </label>
      ) : (
        <span className={s.todoLabel}><span className={s.box} aria-hidden="true" />{body}</span>
      )}
      {onRemove && <button className={s.todoDel} aria-label={`Xóa ${x.t}`} title="Xóa" onClick={onRemove}><Icon d={I.trash} size={15} /></button>}
    </li>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className={s.ring} role="img" aria-label={`Hoàn thành ${pct}%`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><linearGradient id="todoRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className={s.ringA} /><stop offset="1" className={s.ringB} /></linearGradient></defs>
        <circle cx="32" cy="32" r={r} className={s.ringTrack} />
        <circle cx="32" cy="32" r={r} className={s.ringFill} strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <b>{pct}<small>%</small></b>
    </div>
  );
}

function TodoTab({ cur, days, v, isToday, nowMin, update }: {
  cur: string; days: Record<string, Day>; v: Day; isToday: boolean; nowMin: number; update: (fn: (d: Day) => Day) => void;
}) {
  const list = v.todo ?? [];
  const [editing, setEditing] = useState(list.length === 0);
  const [draft, setDraft] = useState(() => list.map(todoLine).join("\n"));
  const [quick, setQuick] = useState("");
  const [showDone, setShowDone] = useState(true);
  const drafted = parseTodos(draft);

  // Yesterday's unfinished tasks and its "3 việc chính" plan, minus anything already on today's list.
  const prev = days[addDays(cur, -1)];
  const have = editing ? drafted : list;
  const carry = [
    ...[prev?.plan?.m1, prev?.plan?.m2, prev?.plan?.m3].map((t) => (t ? parseTodo(t) : null)),
    ...(prev?.todo ?? []).filter((x) => !x.d),
  ].filter((x, i, a): x is Todo => !!x && a.findIndex((y) => !!y && sameTask(x, y)) === i && !have.some((y) => sameTask(x, y)));

  const setList = (fn: (l: Todo[]) => Todo[]) => update((d) => ({ ...d, todo: fn(d.todo ?? []) }));
  const toggle = (i: number, on: boolean) => setList((l) => l.map((x, j) => (j === i ? { ...x, d: on } : x)));
  const remove = (i: number) => setList((l) => l.filter((_, j) => j !== i));
  const late = (x: Todo) => isToday && !x.d && !!x.at && toMin(x.at) < nowMin;

  function generate() {
    setList(() => drafted);
    if (drafted.length) setEditing(false);
  }
  function startEdit() { setDraft(list.map(todoLine).join("\n")); setEditing(true); }
  function addCarry() {
    if (editing) setDraft((t) => [t.trimEnd(), ...carry.map((x) => todoLine({ ...x, d: false }))].filter(Boolean).join("\n"));
    else setList((l) => [...l, ...carry.map((x) => ({ ...x, d: false }))]);
  }
  function addQuick(e: FormEvent) {
    e.preventDefault();
    const x = parseTodo(quick);
    if (!x) return;
    setList((l) => [...l, x]);
    setQuick("");
  }

  const carryBox = carry.length > 0 && (
    <div className={s.carry}>
      <span className={s.carryIcon}><Icon d={I.history} size={18} /></span>
      <span className={s.carryText}>
        <b>Còn {carry.length} việc từ hôm qua</b>
        <small>{carry.slice(0, 3).map((x) => x.t).join(" · ")}{carry.length > 3 ? " …" : ""}</small>
      </span>
      <button type="button" className={cx(s.btn, s.btnSm)} onClick={addCarry}><Icon d={I.plus} size={15} />Chép sang</button>
    </div>
  );

  if (editing) {
    return (
      <>
        <Head title="Việc cần làm" note={dayLabel(cur)} />
        {carryBox}
        <div className={s.compose}>
          <div className={s.composeIn}>
            <textarea className={s.textarea} value={draft} autoFocus={list.length > 0} aria-label="Danh sách việc, mỗi dòng một việc"
              placeholder={"Mỗi dòng một việc, ví dụ:\n9:00 Họp nhóm\n! Nộp báo cáo chương 2\nĐi chợ mua rau\n20h Gọi điện cho mẹ"}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); generate(); } }} />
            <div className={s.tips}>
              <span><Icon d={I.list} size={14} />Mỗi dòng một việc</span>
              <span><Icon d={I.clock} size={14} /><kbd>9:00</kbd> <kbd>14h30</kbd> ở đầu dòng để ghi giờ</span>
              <span><Icon d={I.flag} size={14} /><kbd>!</kbd> ở đầu dòng là quan trọng</span>
            </div>
          </div>
          <div className={s.preview} aria-live="polite">
            <div className={s.previewHead}>Xem trước<span>{drafted.length} việc</span></div>
            {drafted.length ? (
              <ul className={s.todoList}>{drafted.map((x, i) => <TodoRow key={i} x={x} />)}</ul>
            ) : (
              <p className={s.previewEmpty}>Gõ việc bên cạnh, danh sách sẽ hiện ở đây.</p>
            )}
          </div>
        </div>
        <div className={s.todoActions}>
          <span className={s.kbdHint}><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> để tạo nhanh</span>
          {list.length > 0 && <button type="button" className={s.btn} onClick={() => setEditing(false)}>Hủy</button>}
          <button type="button" className={cx(s.btn, s.btnPrimary)} disabled={!drafted.length && !list.length} onClick={generate}>
            <Icon d={I.check} size={16} />{drafted.length ? `Tạo danh sách · ${drafted.length} việc` : list.length ? "Xóa danh sách" : "Tạo danh sách"}
          </button>
        </div>
      </>
    );
  }

  const doneN = list.filter((x) => x.d).length;
  const leftN = list.length - doneN;
  const pct = list.length ? Math.round((doneN / list.length) * 100) : 0;
  const hiLeft = list.filter((x) => x.hi && !x.d).length;
  const lateN = list.filter(late).length;
  const rows = list.map((x, i) => ({ x, i }));
  const todo = rows.filter((r) => !r.x.d), done = rows.filter((r) => r.x.d);
  const row = ({ x, i }: { x: Todo; i: number }) => <TodoRow key={i} x={x} late={late(x)} onToggle={(on) => toggle(i, on)} onRemove={() => remove(i)} />;

  return (
    <>
      <Head title="Việc cần làm" note={dayLabel(cur)} />
      <div className={s.todoSum}>
        <Ring pct={pct} />
        <div className={s.todoSumText}>
          <strong>{leftN === 0 ? "Hoàn thành tất cả!" : `${doneN}/${list.length} việc đã xong`}</strong>
          <span>
            {leftN === 0 ? "Hôm nay bạn làm rất tốt." : <>Còn {leftN} việc{hiLeft > 0 && <> · <em className={s.sumHi}>{hiLeft} quan trọng</em></>}{lateN > 0 && <> · <em className={s.sumLate}>{lateN} trễ giờ</em></>}</>}
          </span>
        </div>
        <button type="button" className={cx(s.btn, s.btnSm)} onClick={startEdit}><Icon d={I.edit} size={15} /><span className={s.hideXs}>Sửa danh sách</span></button>
      </div>
      {carryBox}

      {todo.length > 0 && <ul className={s.todoList}>{todo.map(row)}</ul>}
      {leftN === 0 && (
        <div className={s.allDone}><Icon d={I.spark} size={20} />Xong hết việc hôm nay. Nghỉ ngơi thôi!</div>
      )}

      <form className={s.todoQuick} onSubmit={addQuick} autoComplete="off">
        <span className={s.quickIcon}><Icon d={I.plus} size={16} /></span>
        <input className={s.quickInput} placeholder="Thêm việc… (Enter để lưu)" aria-label="Thêm việc" value={quick} onChange={(e) => setQuick(e.target.value)} />
        {quick.trim() && <button className={cx(s.btn, s.btnPrimary, s.btnSm)}>Thêm</button>}
      </form>

      {done.length > 0 && (
        <>
          <button type="button" className={s.doneHead} aria-expanded={showDone} onClick={() => setShowDone(!showDone)}>
            <Icon d={showDone ? I.down : I.right} size={14} />Đã xong<span>{done.length}</span>
          </button>
          {showDone && <ul className={s.todoList}>{done.map(row)}</ul>}
        </>
      )}
    </>
  );
}

function WaterTab({ data, v, isToday, nowMin, toggle }: { data: Data; v: Day; isToday: boolean; nowMin: number; toggle: (i: number, on: boolean) => void }) {
  const total = data.water.reduce((a, c) => a + c.ml, 0);
  const drunk = data.water.reduce((a, c, i) => a + (v.water[i] ? c.ml : 0), 0);
  const next = data.water.findIndex((_, i) => !v.water[i]);
  const pct = total ? Math.round((drunk / total) * 100) : 0;
  // Pacing: cups whose time has passed vs cups ticked so far.
  const behind = isToday ? Math.max(0, data.water.filter((c) => toMin(c.time) <= nowMin).length - data.water.filter((_, i) => v.water[i]).length) : 0;
  return (
    <>
      <Head title="Uống nước" note={`Ly cuối ${data.water[data.water.length - 1]?.time}, sau đó ngừng`} />
      <div className={s.meter}>
        <div className={s.meterTop}>
          <div className={s.big}>{drunk.toLocaleString("vi-VN")}<small> / {total.toLocaleString("vi-VN")} ml</small></div>
          <span className={s.meterPct}>{pct}%</span>
        </div>
        <div className={s.cells} aria-hidden="true">{data.water.map((_, i) => <i key={i} className={cx(v.water[i] && s.cellOn)} />)}</div>
        <p className={cx(s.pace, behind > 0 && s.paceLate)}>
          {next < 0 ? "Đủ nước hôm nay rồi." : behind > 0 ? `Đang chậm ${behind} ly so với giờ. Uống bù từ từ, đừng dồn một lúc.` : isToday ? "Đúng nhịp. Giữ đều như vậy nhé." : `${data.water.length} ly trong ngày.`}
        </p>
        <button className={cx(s.btn, s.block, s.btnWater)} disabled={next < 0} onClick={() => toggle(next, true)}>
          {next < 0 ? "Đã đủ nước hôm nay" : <><Icon d={I.water} size={17} />Uống ly {data.water[next].time} · {data.water[next].ml} ml</>}
        </button>
      </div>
      <ul className={s.cups}>
        {data.water.map((c, i) => {
          const on = !!v.water[i], due = isToday && !on && toMin(c.time) <= nowMin;
          return (
            <li key={i}>
              <button className={cx(s.cup, on && s.cupOn, due && s.cupDue, i === next && s.cupNext)} aria-pressed={on} onClick={() => toggle(i, !on)}>
                <span className={s.cupIcon}><Icon d={on ? I.check : I.water} size={16} /></span>
                <span className={s.cupText}><b>{c.time}</b><em>{on ? "Đã uống" : due ? "Đến giờ uống" : c.note}</em></span>
                <span className={s.cupMl}>{c.ml} ml</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// Targets come from the vault's kcal line, shaped like "~2.000 kcal · sáng 500 · trưa 700 · phụ 200 · tối 600".
function kcalGoals(line: string) {
  const num = (x?: string) => Number((x ?? "").replace(/\./g, "")) || 0;
  const meals = MEALS.map((m) => num(line.match(new RegExp(`${m}\\s+([\\d.]+)`, "i"))?.[1]));
  return { total: num(line.match(/([\d.]+)\s*kcal/)?.[1]) || meals.reduce((a, b) => a + b, 0), meals };
}
const eaten = (d?: Day) => (d?.food ?? []).reduce((a, x) => a + x.k, 0);
const mealNow = () => { const h = new Date().getHours(); return h < 10 ? 0 : h < 14 ? 1 : h < 17 ? 2 : 3; };

function FoodTab({ data, days, cur, v, update }: { data: Data; days: Record<string, Day>; cur: string; v: Day; update: (fn: (d: Day) => Day) => void }) {
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [meal, setMeal] = useState(mealNow);
  const [hint, setHint] = useState("");
  const goals = kcalGoals(data.kcal);
  const items = parseMeal(name);
  const auto = items.reduce((a, x) => a + x.k, 0);
  const manual = Number(kcal.replace(/\D/g, ""));
  const unknown = items.filter((x) => !x.ok);
  const last = items[items.length - 1];
  const matches = last && !last.exact ? searchFoods(last.text.split(/\s+/).filter((w) => !last.pre.split(" ").includes(w)).join(" ")) : [];
  const list = v.food ?? [];
  // Distinct foods from the latest days, for one-tap re-adding.
  const recent = Object.keys(days).sort().reverse().flatMap((d) => [...(days[d].food ?? [])].reverse())
    .filter((x, i, a) => a.findIndex((y) => y.n === x.n && y.q === x.q) === i).slice(0, 8);

  const push = (...e: Eat[]) => update((d) => ({ ...d, food: [...(d.food ?? []), ...e] }));
  const qtyLabel = (x: Item) => !x.food ? "" : x.grams ? `${x.grams.toLocaleString("vi-VN")} g` : x.qty === 1 ? x.food.u : `${x.qty.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} × ${x.food.u}`;
  // Swap the last typed food for a picked suggestion, keeping its quantity ("2 trung" -> "2 Trứng gà luộc").
  const pick = (n: string) => { const parts = name.split(SEP); parts[parts.length - 1] = `${last?.pre ? last.pre + " " : ""}${n}`; setName(parts.join("")); setHint(""); };

  function add(e: FormEvent) {
    e.preventDefault();
    if (!items.length) return;
    // A typed calorie number logs the whole line as one entry (for dishes the list does not know).
    if (manual) push({ n: name.trim(), q: "", k: manual, m: meal });
    else if (unknown.length) { setHint(`Chưa nhận ra: ${unknown.map((x) => `“${x.text}”`).join(", ")}. Chọn gợi ý hoặc nhập calo.`); return; }
    else push(...items.map((x) => ({ n: x.food!.n, q: qtyLabel(x), k: x.k, m: meal })));
    setName(""); setKcal(""); setHint("");
  }

  const total = eaten(v);
  const left = goals.total - total;
  const byMeal = MEALS.map((_, i) => list.filter((x) => x.m === i).reduce((a, x) => a + x.k, 0));
  const scale = Math.max(goals.total, total, 1);
  const kc = (n: number) => n.toLocaleString("vi-VN");
  return (
    <>
      <Head title="Ăn uống" note={dayLabel(cur)} />
      <div className={s.kcal}>
        <div className={s.kcalNums}>
          <div><span>Mục tiêu</span><b>{kc(goals.total)}</b></div>
          <div><span>Đã nạp</span><b>{kc(total)}</b></div>
          <div className={left < 0 ? s.over : undefined}><span>{left >= 0 ? "Còn lại" : "Vượt"}</span><b>{kc(Math.abs(left))}</b></div>
        </div>
        {/* one segment per meal, in meal colours, against the day's target */}
        <div className={s.kcalBar} aria-hidden="true">
          {byMeal.map((n, i) => n > 0 && <i key={i} className={s[`k${i}`]} style={{ width: `${(n / scale) * 100}%` }} />)}
        </div>
        <div className={s.kcalKey}>{MEALS.map((m, i) => <span key={m} className={s[`k${i}`]}><i className={s.dot} />{m} <b>{kc(byMeal[i])}</b>{goals.meals[i] ? `/${kc(goals.meals[i])}` : ""}</span>)}</div>
      </div>
      <form className={s.foodForm} onSubmit={add} autoComplete="off">
        <input className={s.input} placeholder="Gõ bữa ăn, vd: 2 trứng, 1 chén cơm, rau luộc" aria-label="Bữa ăn" value={name} onChange={(e) => { setName(e.target.value); setHint(""); }} />
        <div className={cx(s.amt, s.amtWide)}>
          <input className={s.input} inputMode="numeric" placeholder={auto ? String(auto) : "tự tính"} aria-label="Calo (để trống thì tự tính)" value={kcal} onChange={(e) => { setKcal(e.target.value); setHint(""); }} />
          <span>kcal</span>
        </div>
        <div className={s.segCtl} role="radiogroup" aria-label="Bữa">
          {MEALS.map((m, i) => (
            <button type="button" key={m} role="radio" aria-checked={meal === i} className={cx(meal === i && s.segOn)} onClick={() => setMeal(i)}>{m}</button>
          ))}
        </div>
        <button className={cx(s.btn, s.btnPrimary)} disabled={!items.length}><Icon d={I.plus} size={16} />Thêm{manual || auto ? ` ${(manual || auto).toLocaleString("vi-VN")} kcal` : ""}</button>
      </form>
      {items.length > 0 && !manual && (
        <ul className={s.parsed} aria-live="polite">
          {items.map((x, i) => (
            <li key={i} className={x.ok ? undefined : s.parsedMiss}>
              <span>{x.ok && x.food ? <>{x.exact ? "" : "≈ "}{x.food.n}<small>{qtyLabel(x)}</small></> : <>“{x.text}”<small>{x.food === undefined ? "chưa nhận ra" : "món này không tính theo gram"}</small></>}</span>
              <b>{x.ok ? `${x.k} kcal` : "?"}</b>
            </li>
          ))}
        </ul>
      )}
      {matches.length > 0 && (
        <div className={s.chips} aria-label="Gợi ý món">
          {matches.map((f) => <button type="button" key={f.n} onClick={() => pick(f.n)}>{f.n}<small>{f.u} · {f.k}</small></button>)}
        </div>
      )}
      <p className={s.hint}>
        {hint || (manual ? "Sẽ ghi cả dòng thành 1 món với số calo bạn nhập." : items.length ? "≈ là món gần đúng nhất. Sai món thì bấm gợi ý bên dưới, hoặc nhập calo." : "Gõ tự nhiên, không dấu cũng được: 2 trung, 1 chen com, 150g uc ga, tra sua. Calo là ước tính trung bình.")}
      </p>
      {recent.length > 0 && (
        <div className={s.chips} aria-label="Thêm nhanh món gần đây">
          {recent.map((x) => <button type="button" key={x.n + x.q} onClick={() => push({ ...x, m: meal })}><Icon d={I.plus} size={12} />{x.n}<small>{x.k}</small></button>)}
        </div>
      )}

      <div className={s.meals}>
        {MEALS.map((m, mi) => {
          const g = goals.meals[mi], n = byMeal[mi], rows = list.map((x, i) => ({ x, i })).filter((r) => r.x.m === mi);
          return (
            <section key={m} className={cx(s.meal, s[`k${mi}`], mi === meal && s.mealOn)}>
              <header className={s.mealHead}>
                <button type="button" className={s.mealName} onClick={() => setMeal(mi)} aria-pressed={mi === meal} title="Chọn bữa này để thêm món">Bữa {m.toLowerCase()}</button>
                <span className={cx(s.mealKcal, g > 0 && n > g && s.over)}><b>{kc(n)}</b>{g ? ` / ${kc(g)}` : ""} kcal</span>
              </header>
              <div className={cx(s.bar, g > 0 && n > g && s.barOver)}><i style={{ width: `${g ? Math.min(100, Math.round((n / g) * 100)) : n ? 100 : 0}%` }} /></div>
              {rows.length === 0 ? (
                <p className={s.mealEmpty}>Chưa ghi món nào.</p>
              ) : (
                <ul className={s.mealList}>
                  {rows.map(({ x, i }) => (
                    <li key={i}>
                      <span className={s.expName}>{x.n}{x.q && <small>{x.q}</small>}</span>
                      <b>{x.k}</b>
                      <button className={s.del} aria-label={`Xóa ${x.n}`} onClick={() => update((d) => ({ ...d, food: (d.food ?? []).filter((_, j) => j !== i) }))}><Icon d={I.x} size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function TomorrowTab({ fields, cur, v, update }: { fields: [string, string][]; cur: string; v: Day; update: (fn: (d: Day) => Day) => void }) {
  // m1–m3 are the day's "3 việc chính": they show on tomorrow's Lịch tab and feed tomorrow's Việc carry-over.
  const top = fields.filter(([k]) => /^m\d$/.test(k)), rest = fields.filter(([k]) => !/^m\d$/.test(k));
  const set = (k: string, val: string) => update((d) => ({ ...d, plan: { ...d.plan, [k]: val } }));
  const filled = top.filter(([k]) => (v.plan[k] ?? "").trim()).length;
  return (
    <>
      <Head title={`Plan cho ${dayLabel(addDays(cur, 1))}`} note={`${filled}/${top.length} việc chính`} />
      {top.length > 0 && (
        <section className={s.topPlan}>
          <h3 className={s.subHead}>3 việc chính<span>Hiện đầu tab Lịch và được gợi ý chép sang tab Việc của ngày mai</span></h3>
          <ol className={s.topList}>
            {top.map(([k, label], i) => (
              <li key={k}>
                <span className={cx(s.topNo, (v.plan[k] ?? "").trim() && s.topNoOn)}>{i + 1}</span>
                <input className={s.input} value={v.plan[k] ?? ""} placeholder={label.replace(/^\d+\s*·\s*/, "")} aria-label={label} onChange={(e) => set(k, e.target.value)} />
              </li>
            ))}
          </ol>
        </section>
      )}
      {rest.length > 0 && (
        <div className={s.planForm}>
          {rest.map(([k, label]) => (
            <label key={k} className={s.field}>
              <span>{label}</span>
              <input className={s.input} value={v.plan[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
            </label>
          ))}
        </div>
      )}
    </>
  );
}

function StatsTab({ data, days, start, goal, today, cur, score, onPick }: {
  data: Data; days: Record<string, Day>; start: string; goal: number; today: string; cur: string; score: (d: string) => { n: number; tot: number }; onPick: (d: string) => void;
}) {
  const range = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).filter((d) => d >= start);
  if (range.length === 0) {
    return (
      <>
        <Head title="Thống kê" />
        <p className={s.empty}>Thống kê bắt đầu từ {dayLabel(start)}. Tick các mục mỗi ngày, biểu đồ sẽ hiện ở đây.</p>
      </>
    );
  }
  const pct = range.map((d) => { const x = score(d); return x.tot ? x.n / x.tot : 0; });
  const kcal = range.map((d) => eaten(days[d]));
  const maxKcal = Math.max(...kcal, goal, 1);
  const avg = Math.round((pct.reduce((a, b) => a + b, 0) / range.length) * 100);
  // Minutes of ticked blocks per category across the range.
  const mins: Record<Tag, number> = { thesis: 0, code: 0, learn: 0, life: 0 };
  for (const d of range) for (const sl of slotsFor(data, d)) if (days[d]?.done[sl.id]) mins[sl.tag] += span(toMin(sl.start), toMin(sl.end));
  const focusH = (mins.thesis + mins.code + mins.learn) / 60;
  const allMin = Object.values(mins).reduce((a, b) => a + b, 0);
  const waterDays = range.filter((d) => data.water.every((_, i) => days[d]?.water[i])).length;
  const fed = kcal.filter((k) => k > 0);
  const avgKcal = fed.length ? Math.round(fed.reduce((a, b) => a + b, 0) / fed.length) : 0;
  const hrs = (m: number) => (m / 60).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
  return (
    <>
      <Head title={`${range.length} ngày gần nhất`} note={`${dayLabel(range[0])} – ${dayLabel(range[range.length - 1])}`} />
      <div className={s.kpis}>
        <div className={cx(s.kpi, s.learn)}><span>Hoàn thành TB</span><b>{avg}%</b></div>
        <div className={s.kpi}><span>Giờ tập trung</span><b>{focusH.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}<small> giờ</small></b></div>
        <div className={cx(s.kpi, s.k0)}><span>Ngày đủ nước</span><b>{waterDays}<small>/{range.length}</small></b></div>
        <div className={cx(s.kpi, s.thesis)}><span>Kcal TB/ngày</span><b>{avgKcal ? avgKcal.toLocaleString("vi-VN") : "–"}</b></div>
      </div>
      <h3 className={s.chartTitle}>Thời gian theo nhóm <span>{hrs(allMin)} giờ đã tick</span></h3>
      <div className={s.alloc}>
        {(Object.keys(mins) as Tag[]).map((g) => (
          <div key={g} className={cx(s.allocRow, s[g])}>
            <span><i className={s.dot} />{data.tags[g]}</span>
            <div className={s.bar}><i style={{ width: `${allMin ? (mins[g] / allMin) * 100 : 0}%` }} /></div>
            <b>{hrs(mins[g])} giờ<small>{allMin ? ` · ${Math.round((mins[g] / allMin) * 100)}%` : ""}</small></b>
          </div>
        ))}
      </div>
      <h3 className={s.chartTitle}>Mức hoàn thành</h3>
      <div className={s.chart}>
        {range.map((d, i) => (
          <button key={d} className={cx(s.col, d === cur && s.colSel, d === today && s.colToday)} onClick={() => onPick(d)} aria-label={`${dayLabel(d)}: ${Math.round(pct[i] * 100)}%`}>
            <i style={{ height: `${Math.max(3, pct[i] * 100)}%` }} /><span>{parseDate(d).getDate()}</span>
          </button>
        ))}
      </div>
      <h3 className={s.chartTitle}>Calo nạp mỗi ngày <span>mục tiêu {goal.toLocaleString("vi-VN")} kcal</span></h3>
      <div className={s.chart}>
        {range.map((d, i) => (
          <button key={d} className={cx(s.col, s.colKcal, goal > 0 && kcal[i] > goal && s.colOver, d === cur && s.colSel)} onClick={() => onPick(d)} aria-label={`${dayLabel(d)}: ${kcal[i]} kcal`}>
            <i style={{ height: `${Math.max(3, (kcal[i] / maxKcal) * 100)}%` }} /><span>{parseDate(d).getDate()}</span>
          </button>
        ))}
      </div>
    </>
  );
}
