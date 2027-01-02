"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, still, useGSAP } from "../motion";
import { CalendarButton, MapsLink, type Invite } from "../parts";
import type { LetterAt } from "./bird";
import s from "./letter.module.css";
import { Notebook } from "./Notebook";
import { Second } from "./Second";
import { Way } from "./Way";

const ENVELOPE = 768 / 1034; // height over width

/** Her own words until the day comes; from then on, what every design says. The guest is already named above it. */
const heartfelt = ({ event, message }: Invite) =>
  event.start && Date.now() >= Date.parse(event.start)
    ? message
    : "Nhi đi được tới ngày này là nhờ có những người luôn thương Nhi. Hôm\u00a0đó được gặp nhau, chụp chung tấm ảnh là Nhi vui lắm rồi.";

export type Design = 1 | 2;
export type Faces = Record<"script" | "fat" | "book" | "text" | "formal" | "caps" | "hand", string>;

/** The letter itself. `from` is where the dove let go of the envelope; without it the letter is simply there.
 *  The notebook and the way there follow it: below on a phone, to the right on a wide screen.
 *  Both designs come out of their envelope the same way; the second has a blue one, on wine red. */
export function Letter({ design, invite: v, from, faces, art, onDesign, onFold }: { design: Design; invite: Invite; from: LetterAt | null; faces: Faces; art: (name: string) => string; onDesign: (design: Design) => void; onFold: () => void }) {
  const first = design === 1;
  const envelopeArt = (part: string) => art(`${first ? "pb" : "xanh"}-${part}`);
  const root = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [turned, setTurned] = useState(false); // the leaf of the notebook
  const turnTo = (n: number) => track.current!.children[n].scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start", inline: "start" });

  useGSAP(
    () => {
      const dialog = root.current!;
      dialog.showModal();
      const q = gsap.utils.selector(root);
      const page = card.current!;
      const envelope = (at: LetterAt) => gsap.set(q("[data-env]"), { x: at.x, y: at.y, xPercent: -50, yPercent: -50, scale: at.width / 400, rotation: at.tilt });
      // The stylesheet decides where the open envelope ends up, so it follows the letter on every screen.
      const beside = (): LetterAt => {
        const mark = q("[data-beside]")[0] as HTMLElement;
        const b = mark.getBoundingClientRect();
        const sheet = track.current!.children[0].getBoundingClientRect(); // it may have been scrolled away
        return { x: b.left - sheet.left + b.width / 2, y: b.top - sheet.top + b.height / 2, width: mark.offsetWidth, tilt: first ? 5 : 0 };
      };
      // What lies on the letter comes last, then keeps stirring a little.
      const trimmings = (at: number) => {
        const stir = { ease: "sine.inOut", yoyo: true, repeat: -1 };
        const out = { duration: 1, ease: "power3.out" };
        if (!first) {
          gsap.from(q("[data-tag]"), { x: 60, y: 30, autoAlpha: 0, rotation: 7, delay: at, ...out });
          gsap.from(q("[data-bloom]"), { scale: 0.4, autoAlpha: 0, rotation: "-=40", delay: at + 0.15, stagger: 0.18, ...out });
          gsap.to(q("[data-bloom] img"), { rotation: 3.5, scale: 1.03, duration: 2.8, delay: at + 1.3, stagger: 0.5, ...stir });
          return;
        }
        gsap.from(q("[data-sash]"), { yPercent: -115, duration: 0.95, ease: "power3.out", delay: at + 0.05 });
        gsap.from(q("[data-top]"), { xPercent: -80, yPercent: -80, rotation: -28, delay: at, ...out });
        gsap.from(q("[data-bottom]"), { xPercent: 80, yPercent: 80, rotation: 24, delay: at + 0.15, ...out });
        // The sash swings itself to rest. It only leans outwards: its right side is cut where the paper ends.
        // The flowers sit slightly past their corners for the same reason.
        gsap.set(q("[data-sash]"), { transformOrigin: "100% 0", rotation: -7 });
        gsap.to(q("[data-sash]"), { keyframes: { rotation: [-7, 0, -3.6, -0.3], easeEach: "sine.inOut" }, duration: 2.1, delay: at + 0.2 });
        gsap.to(q("[data-sash]"), { rotation: -2, duration: 2.2, delay: at + 2.3, ...stir });
        gsap.to(q("[data-top]"), { scale: 1.07, x: -5, y: -5, rotation: 1.4, transformOrigin: "0 0", duration: 2.6, delay: at + 1.1, ...stir });
        gsap.to(q("[data-bottom]"), { scale: 1.07, x: 5, y: 5, rotation: -1.4, transformOrigin: "100% 100%", duration: 3, delay: at + 1.3, ...stir });
      };
      let settled = !from;
      const settle = () => { if (settled) envelope(beside()); };
      window.addEventListener("resize", settle);
      const stop = () => window.removeEventListener("resize", settle);
      if (!from) {
        gsap.set(q("[data-flap]"), { rotationX: 180 });
        gsap.set(q("[data-lid], [data-pocket]"), { zIndex: 1 });
        settle();
        q("[aria-pressed=true]")[0]?.focus();
        if (still()) return stop;
        gsap.from(page, { y: 46, autoAlpha: 0, duration: 0.7, ease: "power3.out" });
        gsap.from(q("[data-env]"), { x: "+=70", autoAlpha: 0, duration: 0.8, delay: 0.12, ease: "power3.out" });
        trimmings(0.35);
        return stop;
      }
      const vw = dialog.clientWidth, vh = dialog.clientHeight;
      const wide = Math.min(vw * 0.8, 430, vh * 0.56);
      const box = page.getBoundingClientRect();
      const small = (wide * 0.88) / box.width;
      const home = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      const tucked = (y: number) => y - (wide * ENVELOPE) / 2 + wide * 0.05 + (box.height * small) / 2;

      // One state for both, since the letter rides inside the envelope until it is out.
      const env = { x: from.x, y: from.y, width: from.width, tilt: from.tilt };
      const sheet = { rise: 0, out: 0 };
      const place = () => {
        envelope(env);
        const scale = gsap.utils.interpolate(small, 1, sheet.out);
        const y = gsap.utils.interpolate(tucked(vh * 0.6) - sheet.rise, home.y, sheet.out);
        const floor = env.y + env.width * ENVELOPE * 0.47; // the bottom of the envelope hides what is still inside
        const hidden = sheet.out ? 0 : Math.max(0, (y + (box.height * scale) / 2 - floor) / scale);
        gsap.set(page, { x: gsap.utils.interpolate(vw / 2, home.x, sheet.out) - home.x, y: y - home.y, scale, clipPath: hidden ? `inset(-5% -5% ${hidden}px -5%)` : "none" });
      };
      gsap.set(page, { autoAlpha: 0 });
      place();

      const rest = beside();
      gsap.timeline({ onUpdate: place, onComplete: () => { settled = true; settle(); }, defaults: { ease: "power2.inOut" } })
        .from(q("[data-white]"), { opacity: 0, duration: 0.9, ease: "none" }, 0.35)
        // It drops, swings back once and settles.
        .to(env, { y: vh * 0.6, duration: 1.15, ease: "power2.in" }, 0)
        .to(env, { x: vw / 2, width: wide, duration: 1.15, ease: "sine.inOut" }, 0)
        .to(env, { tilt: -9, duration: 0.62, ease: "sine.inOut" }, 0)
        .to(env, { tilt: 0, duration: 0.75, ease: "back.out(2)" }, 0.62)
        .to(env, { y: vh * 0.6 - 9, duration: 0.16, ease: "power1.out", yoyo: true, repeat: 1 }, 1.15)
        .set(page, { autoAlpha: 1 }, 1.4)
        .to(q("[data-flap]"), { rotationX: 180, duration: 0.75, ease: "power1.inOut" }, 1.45)
        .set(q("[data-lid]"), { zIndex: 1 }, 1.83) // edge on: from here it lies behind the letter
        // The letter goes up and the envelope down until they are clear of each other; then it slides in behind the letter.
        .to(sheet, { rise: box.height * small * 0.44, duration: 0.85, ease: "power2.inOut" }, 2.05)
        .to(env, { y: vh * 0.6 + wide * 0.3, duration: 0.85, ease: "power2.inOut" }, 2.05)
        .set(q("[data-pocket]"), { zIndex: 1 }, 2.92)
        .to(env, { ...rest, duration: 1.15, ease: "power3.inOut" }, 2.95)
        .to(sheet, { out: 1, duration: 0.95, ease: "power3.inOut" }, 2.95)
        .from(q("[data-fold]"), { autoAlpha: 0, duration: 0.4 }, 4.1);
      if (!first) gsap.to(q("[data-cream]"), { autoAlpha: 0, duration: 0.6, ease: "none", delay: 0.35 }); // the dove's envelope turns blue on its way down
      trimmings(3.4);
      return stop;
    },
    { scope: root },
  );

  // One step on or back: the letter, the notebook, over its leaf, then the way there.
  const step = (by: 1 | -1) => {
    const row = track.current!;
    const away = [...row.children].map((page) => { const { left, top } = page.getBoundingClientRect(); return Math.abs(left) + Math.abs(top); });
    const at = away.indexOf(Math.min(...away));
    if (at === 1 && turned === by < 0) setTurned(by > 0);
    else turnTo(Math.max(0, Math.min(row.children.length - 1, at + by)));
  };
  const latest = useRef(step);
  useEffect(() => { latest.current = step; });

  // Side by side, a mouse wheel turns the page too. React's own wheel listener could not stop the scroll.
  useEffect(() => {
    const row = track.current!;
    let last = 0, resting = 0;
    const wheel = (e: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const n = e.deltaY > 0 ? 1 : -1;
      // One turn per push of the wheel, but the other way is always free.
      if (Math.abs(e.deltaY) < 3 || (n === last && e.timeStamp < resting)) return;
      last = n;
      resting = e.timeStamp + 700;
      latest.current(n);
    };
    row.addEventListener("wheel", wheel, { passive: false });
    return () => row.removeEventListener("wheel", wheel);
  }, []);

  const fold = () => {
    // Closing first gives the focus back to the button that opened it.
    const done = () => { root.current?.close(); onFold(); };
    if (still()) return done();
    gsap.to(root.current, { opacity: 0, duration: 0.4, ease: "power1.in", overwrite: true, onComplete: done });
  };

  return (
    <dialog ref={root} className={`${s.scene} ${first ? faces.text : `${s.wine} ${faces.caps}`}`} aria-labelledby="thu-cua-nhi" onCancel={(e) => { e.preventDefault(); fold(); }} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } }}>
      <div ref={track} className={s.track}>
      <section className={s.sheet} aria-labelledby="thu-cua-nhi">
      <div className={s.white} data-white />
      <img className={s.envelope} style={{ zIndex: 0 }} data-env src={envelopeArt("trong")} width={1034} height={768} alt="" />
      <div className={s.envelope} style={{ zIndex: 4 }} data-env data-lid>
        <div className={s.flap} data-flap>
          <img src={envelopeArt("nap")} width={1034} height={768} alt="" />
          <img src={envelopeArt("nap-trong")} width={1034} height={768} alt="" />
        </div>
      </div>
      <img className={s.envelope} style={{ zIndex: 3 }} data-env data-pocket src={envelopeArt("tui")} width={1034} height={768} alt="" />
      {!first && from && <div className={s.envelope} style={{ zIndex: 5 }} data-env data-cream>
        <img className={s.cream} src={art("pb-tui")} width={1034} height={768} alt="" />
        <img className={s.cream} src={art("pb-nap")} width={1034} height={768} alt="" />
      </div>}
      {!first && <Second card={card} invite={v} faces={faces} art={art} />}
      {first && <div className={s.place}>
        <i className={s.beside} data-beside />
        <div ref={card} className={s.card}>
          <img className={s.paper} src={art("giay")} width={1220} height={1859} alt="" />
          <div className={s.trim} aria-hidden="true">
            <img className={s.top} data-top src={art("hoa-tren")} width={520} height={492} alt="" />
            <img className={s.bottom} data-bottom src={art("hoa-duoi")} width={637} height={558} alt="" />
            <div className={s.sash} data-sash><img src={art("bang")} width={510} height={1374} alt="" /><span className={faces.script}>{v.event.name}</span></div>
          </div>
          <div className={s.words}>
            <div className={s.head}>
              <img className={s.cap} src={art("mu")} width={588} height={468} alt="" />
              <h2 id="thu-cua-nhi" className={`${s.title} ${faces.script}`} lang="en">Graduation</h2>
              <p className={`${s.from} ${faces.fat}`} lang="en">From</p>
              <p className={`${s.name} ${faces.script}`}>Yến Nhi</p>
            </div>
            <p className={`${s.dear} ${faces.book}`} style={{ "--letters": v.who.length } as CSSProperties}>Thân mến: <span>{v.who}</span></p>
            <div className={s.when}>
              <p className={`${s.day} ${faces.book}`}>{v.date.replaceAll("/", "|")}</p>
              <p className={`${s.hours} ${faces.fat}`}>{v.hours.replace(/\s*–\s*/, "-")}</p>
              <p className={s.note}>{v.weekday ?? "(dự kiến)"}</p>
            </div>
            <div className={s.said}>
              <p className={s.where}>{v.event.school.replace("Đại học Công Thương TP", "Đại\u00a0học Công\u00a0Thương\u00a0TP")}{v.event.hall && <><br />{v.event.hall}</>}</p>
              <p>{heartfelt(v)}</p>
            </div>
          </div>
          <p className={`${s.thanks} ${faces.script}`} lang="en">Thank You!</p>
        </div>
      </div>}
      <div className={s.pick} data-fold role="group" aria-label="Chọn mẫu thiệp">
        {([1, 2] as const).map((n) => <button key={n} type="button" aria-label={`Mẫu ${n}`} aria-pressed={n === design} onClick={() => { if (n !== design) onDesign(n); }}>{n}</button>)}
      </div>
      <div className={s.foot} data-fold>
        <button type="button" onClick={fold}>Gấp thư lại</button>
        {first && <MapsLink invite={v}>Chỉ đường</MapsLink>}
        <CalendarButton invite={v} />
      </div>
      <button type="button" className={s.next} data-fold aria-label="Xem trang tiếp theo" onClick={() => turnTo(1)}><i /></button>
      </section>
      <section className={`${s.sheet} ${s.rough} ${faces.text}`} aria-labelledby="so-cua-nhi">
        <Notebook invite={v} faces={faces} art={art} turned={turned} onTurn={setTurned} onSwipe={(by) => { if (turned === by < 0 || track.current!.scrollWidth > track.current!.clientWidth) step(by); }} />
        <button type="button" className={`${s.next} ${s.back}`} aria-label="Về lại thiệp" onClick={() => turnTo(0)}><i /></button>
        <div className={s.foot}>
          <button type="button" className={s.up} onClick={() => turnTo(0)}>Về lại thiệp</button>
          <button type="button" onClick={fold}>Gấp thư lại</button>
        </div>
        <button type="button" className={s.next} aria-label="Xem đường tới trường" onClick={() => turnTo(2)}><i /></button>
      </section>
      <section className={`${s.sheet} ${s.rough} ${s.last} ${faces.text}`} aria-labelledby="duong-toi">
        <Way invite={v} faces={faces} art={art} />
        <button type="button" className={`${s.next} ${s.back}`} aria-label="Về lại cuốn sổ" onClick={() => turnTo(1)}><i /></button>
        <div className={s.foot}>
          <button type="button" className={s.up} onClick={() => turnTo(1)}>Về lại cuốn sổ</button>
          <button type="button" onClick={fold}>Gấp thư lại</button>
        </div>
      </section>
      </div>
    </dialog>
  );
}
