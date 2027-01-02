"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { useRef, useState, useSyncExternalStore } from "react";
import { gsap, smooth, still, useGSAP } from "../motion";
import { PLAN } from "../../campusPlan";
import { MapCredit, MapsLink, type Invite } from "../parts";
import { Album } from "./Album";
import type { Faces } from "./Letter";
import s from "./way.module.css";

const sticker = (name: string) => `/images/tot-nghiep/bang-ghim/${name}.webp`;

/** Google's own map from a tablet up. On a phone, the same streets drawn here: sharp, and whole in every browser and preview. */
const ROOMY = "(min-width: 700px) and (min-height: 521px)";
const watchRoom = (tell: () => void) => {
  const room = window.matchMedia(ROOMY);
  room.addEventListener("change", tell);
  return () => room.removeEventListener("change", tell);
};

const LABELS = [
  { name: "Lê Trọng Tấn", d: "M462 420L526 434L600 449", main: true },
  { name: "Dương Đức Hiền", d: "M436 235L442 296L449 372" },
  { name: "Nguyễn Đỗ Cung", d: "M667 262L667 300L669 402" },
];
/** The streets round the school, to scale, from OpenStreetMap. One unit is a metre. */
function Streets() {
  return (
    <svg className={s.streets} viewBox="400 235 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className={s.block} d={PLAN.buildings} />
      <path className={s.school} d={PLAN.campus} />
      {(["edge", "road"] as const).map((layer) => (
        <g key={layer} className={s[layer]}>
          <path className={s.lane} d={PLAN.lanes} />
          <path className={s.street} d={PLAN.streets} />
          <path className={s.avenue} d={PLAN.main} />
        </g>
      ))}
      {LABELS.map(({ name, d, main }, i) => (
        <text key={name} className={main ? s.avenueName : undefined} dy="0.34em">
          <path id={`duong-${i}`} d={d} />
          <textPath href={`#duong-${i}`} startOffset="50%" textAnchor="middle">{name}</textPath>
        </text>
      ))}
    </svg>
  );
}

/** The last page: how to get there on Google Maps, and the album once the day is over. */
export function Way({ invite: v, faces, art }: { invite: Invite; faces: Faces; art: (name: string) => string }) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false); // the map is only asked for once someone gets here
  const roomy = useSyncExternalStore(watchRoom, () => window.matchMedia(ROOMY).matches);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = still() ? null : gsap.timeline({ paused: true, defaults: { duration: 0.8, ease: "power3.out" } })
        .from(q("[data-line]"), { y: 22, autoAlpha: 0, stagger: 0.1 }, 0)
        .from(q("[data-lay]"), { y: 60, rotation: 5, autoAlpha: 0, stagger: 0.16 }, 0.15)
        .from(q("[data-stick]"), { scale: 1.6, autoAlpha: 0, duration: 0.4, ease: "power2.in", stagger: 0.12 }, 0.8)
        .from(q("[data-huou]"), { yPercent: 100, duration: 1.1, ease: "back.out(1.2)" }, 0.5);
      const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); tl?.play(); watch.disconnect(); } }, { threshold: 0.2 });
      watch.observe(root.current!);
      return () => watch.disconnect();
    },
    { scope: root },
  );

  const { album } = v.event;
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const prints = (
    <span className={s.prints}>
      {[2, 1].map((n) => <span key={n} className={s.print}>{album[n] && <img src={album[n].small} alt="" />}</span>)}
      <span className={s.print}>{album[0] ? <img src={album[0].small} alt="" /> : <img className={s.camera} src={sticker("dan/mayanh")} width={510} height={360} alt="" />}</span>
      <img className={s.orchid} data-stick src={art("lan")} width={680} height={637} alt="" />
    </span>
  );
  return (
    <div ref={root} className={`${s.page} ${faces.hand}`}>
      <div className={s.head}>
        <h2 id="duong-toi" className={s.title} data-line>Gặp nhau ở đây nha!</h2>
        <p className={s.address} data-line><b>{v.event.school.replace("Đại học Công Thương TP", "Đại\u00a0học Công\u00a0Thương\u00a0TP")}</b><br />{v.event.address}</p>
      </div>
      <div className={s.map} data-lay>
        {/* The map is a picture here: a finger or a wheel on it still turns the pages, a tap opens the real one. */}
        <div className={s.plan}>
          {seen && (roomy
            ? <iframe src={`https://www.google.com/maps?q=${encodeURIComponent(v.where)}&z=16&hl=vi&output=embed`} title="Bản đồ tới trường" tabIndex={-1} aria-hidden="true" referrerPolicy="no-referrer" />
            : <>
                <Streets />
                <span className={s.here} data-pin>
                  <b>HUIT</b>
                  <svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 2a21 21 0 0 0-21 21c0 15 21 35 21 35s21-20 21-35A21 21 0 0 0 24 2Z" /><circle cx="24" cy="23" r="8" /></svg>
                </span>
              </>)}
        </div>
        <MapsLink invite={v} className={s.go}><span>Mở Google Maps</span></MapsLink>
        {!roomy && <MapCredit className={s.credit} />}
        <img className={s.sunflower} data-stick src={sticker("dan/huongduong")} width={381} height={360} alt="" />
        <img className={s.laptop} data-stick src={sticker("dan/laptop")} width={360} height={360} alt="" />
      </div>
      <div className={s.album} data-lay>
        {album.length
          ? <button ref={opener} type="button" onClick={() => smooth(() => setOpen(true))}>{prints}<b>Xem album ({album.length} ảnh)</b></button>
          : <>{prints}<p><b>Album ngày tốt nghiệp</b><br />Sau lễ, ảnh sẽ ở đây.</p></>}
        {open && <Album shots={album} face={faces.hand} onClose={() => { setOpen(false); opener.current?.focus(); }} />}
      </div>
      <div className={s.giraffe}><img data-huou src={sticker("huou")} width={760} height={1578} alt="Hươu cao cổ đội mũ tốt nghiệp" /></div>
    </div>
  );
}
