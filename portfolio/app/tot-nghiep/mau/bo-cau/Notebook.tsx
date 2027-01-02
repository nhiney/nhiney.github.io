"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { useRef } from "react";
import { gsap, still, useGSAP } from "../motion";
import type { Invite } from "../parts";
import { guestPage } from "./guests";
import type { Faces } from "./Letter";
import s from "./notebook.module.css";

const sticker = (name: string) => `/images/tot-nghiep/bang-ghim/${name}.webp`;

/** The page after the letter: an open notebook on rough paper. Her thanks to this guest are on the left;
 *  its right leaf turns over to their photo. `turned` lives in the letter, which also has the keys and the wheel. */
export function Notebook({ invite: v, faces, art, turned, onTurn, onSwipe }: { invite: Invite; faces: Faces; art: (name: string) => string; turned: boolean; onTurn: (turned: boolean) => void; onSwipe: (step: 1 | -1) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const { thanks, photos = [] } = guestPage(v.event.guest);
  const print = (photo?: string) => (
    <figure className={s.print}>
      {photo ? <img src={`/images/tot-nghiep/khach/${photo}`} width={800} height={1000} alt={`Nhi và ${v.who}`} /> : <div />}
      <figcaption>Nhi &amp; {v.who}</figcaption>
    </figure>
  );
  const turn = (to: boolean) => {
    onTurn(to);
    // The button just used goes out of sight with its page: hand the focus to the one that turns it back.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-turn="${to ? "back" : "on"}"]`)?.focus({ preventScroll: true }));
  };

  // The notebook is laid down the first time the page comes into view.
  useGSAP(
    () => {
      if (still()) return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.8, ease: "power3.out" } })
        .from(q("[data-line]"), { y: 22, autoAlpha: 0, stagger: 0.1 }, 0)
        .from(q("[data-book]"), { y: 70, rotation: 2.5, autoAlpha: 0, duration: 0.95 }, 0.2)
        .from(q("[data-nhi]"), { y: 40, rotation: 9, scale: 0.86, autoAlpha: 0, ease: "back.out(1.6)" }, 0.75)
        .from(q("[data-pin], [data-seal]"), { scale: 1.7, autoAlpha: 0, duration: 0.4, ease: "power2.in", stagger: 0.15 }, 0.85);
      const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { tl.play(); seen.disconnect(); } }, { threshold: 0.3 });
      seen.observe(root.current!);
      return () => seen.disconnect();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`${s.page} ${faces.hand}`}>
      <h2 id="so-cua-nhi" className={s.title} lang="en" data-line>Graduation <span>invitation!!</span></h2>
      <p className={s.dear} data-line>Cảm ơn vì đã là một phần tuổi trẻ của Nhi. Ngày Nhi tốt nghiệp, Nhi rất mong được gặp.</p>
      <div
        className={s.book}
        data-book
        data-turned={turned || undefined}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const moved = e.changedTouches[0].clientX - touch.current; if (Math.abs(moved) > 45) onSwipe(moved < 0 ? 1 : -1); }}
      >
        <picture>
          <source media="(min-width: 700px)" srcSet={art("so")} width={1500} height={1230} />
          <img className={s.paper} src={art("so-cao")} width={1200} height={1290} alt="" />
        </picture>
        <div className={`${s.side} ${s.words}`} inert={turned}>
          <p className={s.to}>Thân mến,</p>
          <p className={s.who} data-long={v.who.length > 14 || undefined}>{v.who}</p>
          <p className={s.thanks}>{thanks}</p>
        </div>
        <div className={`${s.side} ${s.right}`} inert={!turned}>{print(photos[0])}</div>
        <div className={s.leaf}>
          <div className={s.face} inert={turned}>
            <img className={s.nhi} data-nhi src={art("nhi-doi-mu")} width={929} height={1100} alt="Yến Nhi mặc áo cử nhân, đội mũ tốt nghiệp đỏ rượu" />
            <p className={s.signed}>{v.event.name}</p>
            <button type="button" className={s.turn} data-turn="on" onClick={() => turn(true)}><span>Lật trang</span><i /></button>
          </div>
          <div className={`${s.face} ${s.behind}`} inert={!turned}>
            {photos[1] ? print(photos[1]) : <><img className={s.bloom} src={art("lan")} width={680} height={637} alt="" /><p className={s.keep}>{photos[0] ? "Có tấm này, Nhi giữ hoài." : "Trang này Nhi để dành cho tấm ảnh mình chụp chung hôm đó."}</p></>}
            <button type="button" className={`${s.turn} ${s.undo}`} data-turn="back" onClick={() => turn(false)}><i /><span>Lật lại</span></button>
          </div>
        </div>
        <img className={s.seal} data-seal src={sticker("sap")} width={420} height={420} alt="" />
        <img className={s.pin} data-pin src={sticker("ghim")} width={180} height={180} alt="" />
        <img className={s.sunflower} data-pin src={sticker("dan/huongduong")} width={381} height={360} alt="" />
      </div>
    </div>
  );
}
