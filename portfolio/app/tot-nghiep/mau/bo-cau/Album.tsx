"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { gather, hand, type Shot } from "../../album";
import { smooth } from "../motion";
import s from "./album.module.css";

/** One button that saves some photos and says how it is going. */
function Save({ shots, first, className, children }: { shots: Shot[]; first: number; className: string; children: string }) {
  const [says, setSays] = useState("");
  const ready = useRef<File[]>(null);
  const busy = useRef(false);
  const save = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (!ready.current) {
        setSays("Đang lấy ảnh…");
        ready.current = await gather(shots, first, (done) => { if (shots.length > 1) setSays(`Đang lấy ảnh ${done}/${shots.length}`); });
      }
      if (await hand(ready.current) === "again") setSays("Bấm lần nữa để lưu");
      else { ready.current = null; setSays(""); }
    } catch {
      ready.current = null;
      setSays("Chưa tải được, bấm thử lại");
    }
    busy.current = false;
  };
  return <button type="button" className={className} onClick={save} aria-live="polite">{says || children}</button>;
}

const SAME = { viewTransitionName: "anh-nhi" }; // the print and the large photo are one thing to the browser, so it grows from one to the other

/** The photos of the day: all of them, then one at a time. Each can be saved, or the lot. */
export function Album({ shots, face, onClose }: { shots: Shot[]; face: string; onClose: () => void }) {
  const root = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const touch = useRef(0);
  const [last, setLast] = useState(-1); // the print the large photo came from
  const [from, setFrom] = useState(0); // the side a turned photo comes in from
  const [big, setBig] = useState(false);
  const one = at !== null;
  const go = (by: number) => { setBig(false); setFrom(by); setAt((n) => (n === null ? n : (n + by + shots.length) % shots.length)); };
  const spot = useRef<(() => void) | null>(null);
  useLayoutEffect(() => { spot.current?.(); spot.current = null; }, [big]);
  // The spot that was tapped stays in the middle; from the keyboard, the middle of the photo does.
  const enlarge = (e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget, box = button.getBoundingClientRect(), tapped = e.detail > 0;
    const x = tapped ? (e.clientX - box.left) / box.width : 0.5, y = tapped ? (e.clientY - box.top) / box.height : 0.5;
    const view = button.parentElement!;
    // Moved in the same step, or the photo is seen to grow and then jump.
    spot.current = () => view.scrollTo(x * button.offsetWidth - view.clientWidth / 2, y * button.offsetHeight - view.clientHeight / 2);
    smooth(() => { setFrom(0); setBig(!big); });
  };
  const show = (i: number) => {
    root.current!.focus();
    flushSync(() => setLast(i)); // named before the browser looks at the page
    smooth(() => { setFrom(0); setAt(i); });
  };
  const back = () => {
    if (!one) return smooth(() => { root.current!.close(); onClose(); }); // closed first: until then nothing behind it takes the focus
    focus.current = at;
    smooth(() => { setBig(false); setLast(at); setAt(null); });
  };

  const focus = useRef(-1);
  useLayoutEffect(() => {
    if (one || focus.current < 0) return;
    root.current!.querySelector<HTMLElement>(`[data-n="${focus.current}"]`)?.focus();
    focus.current = -1;
  }, [one]);

  useLayoutEffect(() => { root.current!.showModal(); }, []);

  // Outside the letter in the page, so its wheel does not turn the pages; React still passes keys up, hence the stops.
  return createPortal(
    <dialog
      ref={root}
      tabIndex={-1} // takes the focus when the print that had it goes away, so the arrow keys keep working
      className={`${s.album} ${face}`}
      aria-label="Album ngày tốt nghiệp"
      onCancel={(e) => { e.preventDefault(); e.stopPropagation(); back(); }}
      onKeyDown={(e) => { e.stopPropagation(); if (one && e.key === "ArrowRight") go(1); if (one && e.key === "ArrowLeft") go(-1); }}
    >
      <header className={s.bar}>
        <button type="button" onClick={back}>{one ? "Tất cả ảnh" : "Đóng"}</button>
        <p>{one ? `${at + 1} / ${shots.length}` : "Album ngày tốt nghiệp"}</p>
      </header>
      {one ? (
        <div
          className={s.one}
          data-big={big || undefined}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const moved = e.changedTouches[0].clientX - touch.current; if (!big && e.touches.length === 0 && Math.abs(moved) > 45) go(moved < 0 ? 1 : -1); }}
        >
          <button key={at} type="button" className={s.photo} data-from={from || undefined} aria-label={big ? "Thu nhỏ ảnh" : "Phóng to ảnh"} onClick={enlarge}>
            <img src={shots[at].full} style={{ ...SAME, backgroundImage: `url("${shots[at].small}")` }} alt={`Ảnh ${at + 1} ngày tốt nghiệp của Nhi`} />
          </button>
          {!big && shots.length > 1 && <>
            <button type="button" className={`${s.turn} ${s.before}`} aria-label="Ảnh trước" onClick={() => go(-1)}><i /></button>
            <button type="button" className={s.turn} aria-label="Ảnh sau" onClick={() => go(1)}><i /></button>
          </>}
        </div>
      ) : (
        <ul className={s.all}>
          {shots.map((shot, i) => (
            <li key={shot.full}><button type="button" data-n={i} aria-label={`Xem ảnh ${i + 1}`} onClick={() => show(i)}><img style={i === last ? SAME : undefined} src={shot.small} loading="lazy" alt="" /></button><Save shots={[shot]} first={i} className={s.each}>Tải ảnh</Save></li>
          ))}
        </ul>
      )}
      <footer className={s.foot}>
        {one ? <Save key={at} shots={[shots[at]]} first={at} className={s.save}>Tải ảnh này</Save> : <Save shots={shots} first={0} className={s.save}>{`Tải tất cả ${shots.length} ảnh`}</Save>}
        <p>Đang mở trong Zalo hay Messenger mà không tải được thì mở link này bằng Safari hoặc Chrome nhé.</p>
      </footer>
    </dialog>,
    document.body,
  );
}
