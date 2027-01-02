"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Undo2 } from "lucide-react";
import dynamic from "next/dynamic";
import { createContext, useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { GraduationEvent } from "../../event";
import { PhotoFrame } from "../../duoi-thiep/PhotoFrame";
import { TONES, type BoardTone, type Tone } from "../../tones";
import { useAlone } from "../../useAlone";
import { beVietnam, patrick, paytone } from "../fonts";
import { gsap, PHI, still, useGSAP } from "../motion";
import { CalendarButton, CopyAddress, dayParts, invite, MapCredit, MapsLink, RouteMap } from "../parts";
import s from "./design.module.css";
import { isLoud, loudIntro, loudOpen, LoudScene, LoudStickers, MagazineCover } from "./openings";

gsap.registerPlugin(Draggable, InertiaPlugin);

const Dove = dynamic(() => import("../bo-cau/Dove"), { ssr: false });

// A pin board that arrives by post: satin curtains part on foil balloons and a lace envelope, its wax seal lets go, caps,
// confetti and butterflies fly out, the scrapbook card inside becomes the biggest pin, and the board drops in round it.
// She likes the lace, wax, curtains and butterflies, but the card itself must say graduation: no plain red velvet cover.

const art = (name: string) => `/images/tot-nghiep/bang-ghim/${name}.webp`;

/** The foil stickers on each cover. */
const BITS = {
  hong: ["sao", "cuc", "mayanh", "tim", "bang", "2027"],
  troi: ["sao", "laptop", "mayanh", "tim", "bang", "2027"],
} as const satisfies Partial<Record<BoardTone, readonly StickerName[]>>;
const ToneContext = createContext<BoardTone>("hong");
/** What each tone has its own picture of; everything else is shared. */
const DYED = new Set(["rem", "dien", "pb-back", "pb-front", "pb-flap", "pb-in", "canh", "sa-ban", "sap", "no", "dan/n", "dan/i", "dan/2027", "dan/tim", "dan/bang", "dan/mayanh"]);
const CHROMED = new Set(["dan/n", "dan/h", "dan/i", "dan/sao", "dan/tim", "dan/2027"]);
function useArt() {
  const tone = useContext(ToneContext);
  return (name: string) => {
    if (tone === "crom" && CHROMED.has(name)) return art(`crom/${name}`);
    const blue = tone === "troi" ? DYED.has(name) : tone === "tap-chi" && (name === "sa-ban" || name === "dan/mayanh");
    return art(blue ? `troi/${name}` : name);
  };
}

const PHOTOS = {
  studio: { src: art("chan-dung"), w: 900, h: 1135, alt: "Yến Nhi mặc áo cử nhân đen, khăn đỏ rượu, đội mũ tua vàng", says: "Tân cử nhân Kỹ thuật Phần mềm" },
  sea: { src: art("bien"), w: 820, h: 820, alt: "Yến Nhi tóc bay trước biển lúc hoàng hôn", says: "Nhi hồi chưa có áo cử nhân" },
  class: { src: art("bang-trang"), w: 820, h: 1025, alt: "Yến Nhi mặc áo cử nhân, cười tươi, chỉ lên bảng trắng ghi HUIT 2027", says: "Bốn năm, xong rồi nè!" },
} as const;
type Photo = keyof typeof PHOTOS;

const STICKERS = {
  n: [300, 360], h: [300, 360], i: [105, 360], "2027": [1110, 360], mu: [725, 360], bang: [587, 360], laptop: [360, 360], mayanh: [510, 360], trasua: [192, 360], huongduong: [381, 360], cuc: [365, 360], sao: [376, 360], tim: [378, 360],
} as const;
type StickerName = keyof typeof STICKERS;
/** The order on the sheet at the end. Object keys that look like numbers do not keep theirs. */
const SHEET: StickerName[] = ["n", "h", "i", "tim", "mu", "bang", "cuc", "laptop", "trasua", "huongduong", "mayanh", "sao", "2027"];

function Sticker({ name, className }: { name: StickerName; className?: string }) {
  const art = useArt();
  const [w, h] = STICKERS[name];
  return <img className={`${s.sticker} ${className ?? ""}`} src={art(`dan/${name}`)} width={w} height={h} alt="" draggable={false} data-sticker />;
}

/** Two stiff paper wings on one fold. */
function Butterfly({ className, ...rest }: { className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  const art = useArt();
  const wing = <img src={art("canh")} width={160} height={240} alt="" />;
  return <span className={`${s.butterfly} ${className ?? ""}`} aria-hidden="true" {...rest}><i>{wing}</i><i>{wing}</i></span>;
}

const CAPS = [0, 1, 2, 3, 4, 5, 6];
/** Letters cut out of different papers, the way a scrapbook title is made. */
const CUT = ["TỐT", "NGHIỆP"];
const CONFETTI = Array.from({ length: 36 }, (_, i) => i);

export default function Design({ event }: { event: GraduationEvent }) {
  const [tone, setTone] = useState<Tone>(() => {
    const asked = new URLSearchParams(window.location.search).get("tone");
    return asked && Object.hasOwn(TONES, asked) ? (asked as Tone) : "bo-cau";
  });
  // For trying the looks out; a guest's link shows the invitation alone.
  const [picking] = useState(() => process.env.NODE_ENV === "development" || new URLSearchParams(window.location.search).has("tone"));
  const [round, setRound] = useState(0); // a new round is a fresh board: closed, curtains drawn, stickers back in place
  const choose = (next: Tone) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tone", next);
    window.history.replaceState(null, "", url); // so the look on screen is the one that gets copied
    setTone(next);
  };
  const board = tone === "bo-cau" ? <Dove key={round} event={event} onAgain={() => setRound(round + 1)} /> : (
    <ToneContext value={tone}>
      <Board key={`${tone}${round}`} event={event} tone={tone} again={round > 0} />
      <button type="button" className={`${s.again} ${beVietnam.className}`} onClick={() => setRound(round + 1)}><Undo2 size={17} strokeWidth={1.8} aria-hidden="true" />Đóng thiệp</button>
    </ToneContext>
  );
  return (
    <>
      {board}
      {picking && <div className={`${s.tones} ${beVietnam.className}`} role="group" aria-label="Chọn kiểu thiệp">
        {(Object.keys(TONES) as Tone[]).map((key) => (
          <button key={key} type="button" onClick={() => choose(key)} aria-pressed={key === tone} aria-label={TONES[key].name} title={TONES[key].name}><i style={{ background: TONES[key].dot }} /></button>
        ))}
        <span>{TONES[tone].name}</span>
      </div>}
    </>
  );
}

function Board({ event, tone, again }: { event: GraduationEvent; tone: BoardTone; again: boolean }) {
  const art = useArt();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<Photo | null>(null);
  const loud = isLoud(tone) ? tone : null;
  const v = invite(event);
  const { day, month, year } = dayParts(v);
  useAlone(root);

  // Curtain up on the balloons and the envelope. The wax breathes, so it asks to be touched.
  useGSAP(
    () => {
      if (still()) return;
      const q = gsap.utils.selector(root);
      const tl = (intro.current = gsap.timeline({ paused: true }));
      if (loud) loudIntro(loud, tl, q);
      else {
        const gap = innerWidth < 820 ? 0.05 : 0.1; // what stays in view of each curtain
        const aside = (side: number) => ({ x: side * innerWidth * (0.52 - gap), scaleX: 0.45, transformOrigin: side < 0 ? "100% 0" : "0 0", duration: 1.9, ease: "power2.inOut" });
        tl.to(q("[data-rem='trai']"), aside(-1), 0.35)
          .to(q("[data-rem='phai']"), aside(1), 0.35)
          .from(q("[data-env]"), { y: 60, scale: 0.9, duration: PHI.xl, ease: "power3.out" }, 0.9)
          .from(q("[data-balloon]"), { y: () => innerHeight, rotation: (i) => (i % 2 ? 16 : -16), duration: 1.7, ease: "power3.out", stagger: 0.1 }, 0.8)
          .from(q("[data-ask]"), { y: 16, autoAlpha: 0, duration: PHI.m }, 2)
          .to(q("[data-seal]"), { scale: 1.06, duration: PHI.l, ease: "sine.inOut", yoyo: true, repeat: 60 }, 2.2)
          .to(q("[data-balloon]"), { y: (i) => (i % 2 ? 9 : -9), rotation: (i) => (i % 2 ? -4 : 4), duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: 40 }, 3);
      }
      // Nothing moves before its picture is there, and a slow line does not hold it up for ever.
      const ready = q("[data-rem] img, img[data-rem], [data-balloon], [data-piece], [data-mag] img, [data-env] img, img[data-env]").map((img) => (img as HTMLImageElement).decode?.().catch(() => {}));
      const late = new Promise((go) => setTimeout(go, 3000));
      void Promise.race([Promise.all(ready), late]).then(() => tl.play());
    },
    { scope: root },
  );

  useGSAP(
    (_, contextSafe) => {
      if (!open) return;
      const el = root.current!;
      const q = gsap.utils.selector(el);
      let top = 5;
      // One each: contextSafe drops `this`, so the handlers close over their own sticker.
      (q("[data-sticker]") as HTMLElement[]).forEach((sticker) => {
        const rest = Number(gsap.getProperty(sticker, "rotation"));
        Draggable.create(sticker, {
          inertia: true,
          bounds: el,
          zIndexBoost: true,
          onPress: contextSafe!(() => {
            const pin = sticker.closest<HTMLElement>("[data-pin], [data-sheet]");
            if (pin) pin.style.zIndex = String(++top); // so it can leave its own pin and land on another
            gsap.to(sticker, { scale: 1.14, rotation: rest + 6, duration: 0.2, overwrite: "auto" });
          }),
          onRelease: contextSafe!(() => { gsap.to(sticker, { scale: 1, rotation: rest, duration: PHI.s, ease: "back.out(3)", overwrite: "auto" }); }),
        });
      });
      const card = q("[data-card]")[0] as HTMLElement;
      card.focus({ preventScroll: true }); // the button that had it is gone
      if (still()) return void gsap.set(q("[data-env], [data-cover], [data-balloon], [data-rem], [data-loud]"), { display: "none" });
      if (intro.current && intro.current.time() < 3) intro.current.time(3); // touched before everything had landed
      intro.current?.pause();

      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      tl.set(q("[data-stuck], [data-pin]"), { autoAlpha: 0 }, 0);
      if (loud) {
        loudOpen(loud, tl, q, card);
        tl.set(q("[data-loud]"), { display: "none" });
      } else {
        const env = q("[data-back]")[0].getBoundingClientRect();
        const at = card.getBoundingClientRect();
        // The card starts inside the pocket at the envelope's own size; what hangs below the pocket is cut off.
        const scale = (env.width * 0.72) / at.width;
        const start = env.top + env.height * 0.12;
        const floor = env.top + env.height * 0.9;
        const tall = at.height * scale;
        const x = env.left + env.width / 2 - (at.left + at.width / 2);
        const y = (to: number) => to + tall / 2 - (at.top + at.height / 2);
        const cut = (to: number) => `inset(0% 0% ${Math.max(0, 100 - ((floor - to) / tall) * 100)}% 0%)`;
        const up = floor - tall * 0.78;

        tl.set(card, { x, y: y(start), scale, clipPath: cut(start), autoAlpha: 0 })
          .to(q("[data-ask]"), { autoAlpha: 0, duration: 0.2 }, 0)
          .to(q("[data-seal]"), { keyframes: { scale: [1, 0.9, 1.25], rotation: [0, -4, 14] }, duration: PHI.s, ease: "power2.out" }, 0)
          .to(q("[data-seal]"), { y: innerHeight * 0.75, x: 90, rotation: 130, duration: PHI.l, ease: "power2.in" }, PHI.s)
          .to(q("[data-flap]"), { rotationX: 180, duration: PHI.l, ease: "power2.inOut" }, PHI.s)
          .set(q("[data-flap]"), { zIndex: 0 }, PHI.s + PHI.l / 2)
          .set(card, { autoAlpha: 1 }, PHI.s + PHI.l / 2)
          .to(card, { y: y(up), clipPath: cut(up), duration: PHI.l, ease: "power2.inOut" }, PHI.s + PHI.l * 0.8)
          .to(q("[data-env]"), { y: innerHeight, duration: PHI.l, ease: "power2.in" }, ">-0.1")
          .to(card, { clipPath: "inset(0% 0% 0% 0%)", duration: PHI.l, ease: "power2.in" }, "<")
          .to(card, { x: 0, y: 0, scale: 1, duration: PHI.l, clearProps: "all" }, "<0.45")
          .set(q("[data-env]"), { display: "none" })
          // The folded card opens on its left edge.
          .to(q("[data-cover]"), { rotationY: -172, duration: 1.5, ease: "power2.inOut" }, "-=0.35")
          .to(q("[data-cover] > *"), { autoAlpha: 0, duration: PHI.s }, "-=0.3") // the faces, not the hinge: opacity there would flatten it
          .set(q("[data-cover]"), { display: "none" })
          .addLabel("cards", "-=0.3");
        tl.to(q("[data-balloon]"), { y: -innerHeight, rotation: (i) => (i % 2 ? 14 : -14), duration: 1.9, ease: "power2.in", stagger: 0.06 }, 0.3)
          .set(q("[data-balloon]"), { display: "none" });
        tl.to(q("[data-rem='trai']"), { x: -innerWidth * 0.6, duration: PHI.l, ease: "power2.in" }, 0.2)
          .to(q("[data-rem='phai']"), { x: innerWidth * 0.6, duration: PHI.l, ease: "power2.in" }, 0.2)
          .to(q("[data-rem='dien']"), { yPercent: -115, duration: PHI.l, ease: "power2.in" }, 0.2);
        // Butterflies were waiting under the flap.
        q("[data-fly]").forEach((fly, i) => {
          const side = i % 2 ? 1 : -1;
          const far = innerWidth * (0.2 + 0.07 * i);
          tl.fromTo(fly,
            { x: 0, y: 0, scale: 0.2, rotation: 0, autoAlpha: 1 },
            { keyframes: [
                { x: side * far * 0.45, y: -innerHeight * (0.12 + 0.03 * i), scale: 1, rotation: side * 28, ease: "sine.out" },
                { x: side * far * 0.7, y: -innerHeight * (0.2 + 0.02 * i), rotation: side * -8, ease: "sine.inOut" },
                { x: side * far * 1.7, y: -innerHeight * 0.75, scale: 0.8, rotation: side * 40, ease: "sine.in" },
              ], duration: 3 + i * 0.22 }, PHI.s + PHI.l * 0.7 + i * 0.09)
            .set(fly, { display: "none" });
        });
      }
      // The whole class throws their caps: up out of the pocket, over, and down past the bottom of the screen.
      const toss = (it: Element, at: number, x: number, peak: number, turn: number, up: number, down: number) =>
        tl.set(it, { autoAlpha: 1 }, at)
          .to(it, { x, duration: up + down, ease: "none" }, at)
          .to(it, { rotation: turn, duration: up + down, ease: "none" }, at)
          .to(it, { y: -innerHeight * peak, duration: up, ease: "power2.out" }, at)
          .to(it, { y: innerHeight * 0.75, duration: down, ease: "power2.in" }, at + up)
          .set(it, { display: "none" }, at + up + down);
      const out = loud ? 0.3 : PHI.s + PHI.l * 0.7;
      const { random } = gsap.utils;
      q("[data-cap]").forEach((cap, i) => toss(cap, out + i * 0.07, (i - (CAPS.length - 1) / 2) * innerWidth * 0.15, random(0.3, 0.46), random(-420, 420), 1.05, 1.15));
      q("[data-bit]").forEach((bit) => toss(bit, out + random(0, 0.35), innerWidth * random(-0.55, 0.55), random(0.2, 0.5), random(-900, 900), random(0.8, 1.1), random(1.5, 2.4)));
      // Stuck on by hand: from just above the paper, hard down, one after another.
      tl.fromTo(q("[data-stuck]"), { scale: 1.35, rotation: "+=9", autoAlpha: 0 }, { scale: 1, rotation: "-=9", autoAlpha: 1, duration: PHI.s, ease: "back.out(1.6)", stagger: 0.16, clearProps: "all" }, "cards");
      tl.fromTo(q("[data-pin]"), { y: 110, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: PHI.l, ease: "power3.out", stagger: 0.07, clearProps: "all" }, "cards+=0.2");

      // From here the card is a thing in the hand: it follows the mouse, and sways by itself where there is none.
      const leaf = q("[data-leaf]")[0];
      const sway = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { duration: 3.4, ease: "sine.inOut" } }).fromTo(leaf, { rotationY: 0, rotationX: 0 }, { rotationY: -7, rotationX: 2 }).to(leaf, { rotationY: 7, rotationX: -2, duration: 5 });
      let ready = false;
      let seen = true;
      const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (ready) sway.paused(!seen); });
      eye.observe(card);
      tl.call(() => { ready = true; sway.paused(!seen); });
      const turnY = gsap.quickTo(leaf, "rotationY", { duration: 0.6, ease: "power3" });
      const turnX = gsap.quickTo(leaf, "rotationX", { duration: 0.6, ease: "power3" });
      const move = contextSafe!((e: PointerEvent) => {
        if (!ready || e.pointerType !== "mouse") return;
        sway.pause();
        const r = card.getBoundingClientRect();
        turnY(((e.clientX - r.left) / r.width - 0.5) * 22);
        turnX(((e.clientY - r.top) / r.height - 0.5) * -16);
      });
      const leave = contextSafe!(() => { if (ready) { turnY(0); turnX(0); } });
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => { eye.disconnect(); card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); };
    },
    { scope: root, dependencies: [open] },
  );

  /** The photo grows out of its pin where the browser can do it, and simply opens where it cannot. */
  const turn = (next: Photo | null, from: Photo) => {
    const swap = () => {
      flushSync(() => setShown(next));
      if (next) dialog.current?.showModal();
      else dialog.current?.close();
    };
    const pin = root.current?.querySelector<HTMLElement>(`[data-photo="${from}"]`);
    if (!document.startViewTransition || still() || !pin) return swap();
    if (next) pin.style.viewTransitionName = "nhi-photo";
    const run = document.startViewTransition(() => {
      pin.style.viewTransitionName = next ? "" : "nhi-photo";
      swap();
    });
    void run.finished.finally(() => (pin.style.viewTransitionName = ""));
  };

  const photo = (key: Photo, look: string, extra?: React.ReactNode) => (
    <figure className={look} data-pin>
      <button type="button" onClick={() => turn(key, key)} aria-label={`Phóng to ảnh: ${PHOTOS[key].says}`}>
        <img data-photo={key} src={PHOTOS[key].src} width={PHOTOS[key].w} height={PHOTOS[key].h} alt={PHOTOS[key].alt} />
      </button>
      {extra}
      <figcaption>{PHOTOS[key].says}</figcaption>
    </figure>
  );

  return (
    <div ref={root} className={`${s.root} ${beVietnam.className}`} data-tone={tone} style={{ "--display": paytone.style.fontFamily, "--hand": patrick.style.fontFamily } as React.CSSProperties} data-open={open || undefined} lang="vi">
      <h1 className={s.unseen}>Thiệp mời lễ tốt nghiệp của {event.name}, {v.date}</h1>

      <div className={s.scene} data-done={open || undefined}>
        {loud ? (
          <button type="button" className={s.loud} data-loud autoFocus={again} onClick={() => setOpen(true)} aria-label={`Mở thiệp mời gửi ${v.who}`} disabled={open}>
            <LoudScene tone={loud} />
          </button>
        ) : (<>
        <div className={`${s.rem} ${s.trai}`} data-rem="trai"><img src={art("rem")} width={620} height={1142} alt="" /></div>
        <div className={`${s.rem} ${s.phai}`} data-rem="phai"><img src={art("rem")} width={620} height={1142} alt="" /></div>
        <img className={s.dien} data-rem="dien" src={art("dien")} width={1500} height={330} alt="" />
        <div className={s.bunch} aria-hidden="true">
          {(["n", "h", "i"] as const).map((name) => <img key={name} data-balloon src={art(`dan/${name}`)} width={STICKERS[name][0]} height={360} alt="" />)}
        </div>
        <div className={s.bunch} aria-hidden="true">
          <img data-balloon src={art("dan/2027")} width={STICKERS["2027"][0]} height={360} alt="" />
        </div>
        <img className={s.back} data-env data-back src={art("pb-back")} width={1100} height={795} alt="" />
        <img className={s.front} data-env src={art("pb-front")} width={1100} height={795} alt="" />
        <div className={s.lift} data-env>
          <div className={s.flap} data-flap>
            <img src={art("pb-in")} width={1100} height={558} alt="" />
            <img src={art("pb-flap")} width={1100} height={558} alt="" />
          </div>
        </div>
        <button type="button" className={s.touch} data-env autoFocus={again} onClick={() => setOpen(true)} aria-label={`Mở thiệp mời gửi ${v.who}`} disabled={open}>
          <img className={s.seal} data-seal src={art("sap")} width={420} height={420} alt="" />
        </button>
        </>)}
        <div className={s.to} data-ask>
          <p>Gửi {v.who}</p>
          <span>{loud ? { phong: "Chạm vào chữ cho nó bung", "tap-chi": "Chạm vào tạp chí để lật", crom: "Chạm vào đĩa để phát" }[loud] : "Chạm vào phong bì để mở"}</span>
        </div>
        {open && !loud && [0, 1, 2, 3, 4, 5, 6].map((i) => <Butterfly key={i} className={s.fly} data-fly />)}
        {open && CONFETTI.map((i) => <i key={i} className={s.bit} data-bit />)}
        {open && CAPS.map((i) => <img key={i} className={s.cap} data-cap src={art("dan/mu")} width={STICKERS.mu[0]} height={360} alt="" />)}
      </div>

      <main className={s.board} inert={!open}>
        <section className={s.card} data-card tabIndex={-1} aria-label="Thiệp mời">
          <div className={s.leaf} data-leaf>
          <p className={s.kind}>Thư mời lễ tốt nghiệp{day && ` ${year}`}</p>
          <h2 className={s.name}><span>Nguyễn Thị Yến Nhi</span> Tốt nghiệp rồi!</h2>
          <p className={s.major}>{event.major}</p>
          <p className={s.message}>{v.message}</p>
          <div className={s.when}>
            {v.weekday && <span>{v.weekday}</span>}
            {day ? <strong className={s.day}>{day}/{month}</strong> : <strong>Tháng {month}</strong>}
            {!day && <span>năm {year}</span>}
            <span className={s.hours}>{v.hours}</span>
          </div>
          <address className={s.where}>
            <strong>{event.hall || "Trường HUIT"}</strong>
            {v.street}
            <br />
            {v.ward}, {v.city}
          </address>
          <img className={s.nhi} data-stuck src={art("nhi-cuoi")} width={855} height={1100} alt="Yến Nhi mặc áo cử nhân, cười tươi, chỉ tay về phía ngày giờ" />
          {loud ? <LoudStickers tone={loud} /> : <>
          <img className={s.bow} data-stuck src={art("no")} width={760} height={675} alt="" />
          <Butterfly className={s.perch} data-stuck />
          <img className={s.sun} data-stuck src={art("dan/huongduong")} width={STICKERS.huongduong[0]} height={360} alt="" />
          </>}
          {(!loud || loud === "tap-chi") && <div className={s.cover} data-cover aria-hidden="true">
            {loud ? <div className={s.outside}><MagazineCover /></div> : (
            <div className={s.outside}>
              <div className={s.sheetPaper} />
              <div className={s.nhiFoil}>{(["n", "h", "i"] as const).map((name) => <img key={name} src={art(`dan/${name}`)} width={STICKERS[name][0]} height={360} alt="" />)}</div>
              <div className={s.snap}><img src={PHOTOS[tone === "hong" ? "studio" : "class"].src} alt="" /></div>
              <div className={s.letters}>{CUT.map((word) => <p key={word}>{[...word].map((letter, i) => <b key={i}>{letter}</b>)}</p>)}</div>
              {BITS[tone as keyof typeof BITS].map((name) => <img key={name} className={s[`on-${name}`]} src={art(`dan/${name}`)} width={STICKERS[name][0]} height={360} alt="" />)}
            </div>
            )}
            <div className={s.inside} />
          </div>}
          </div>
        </section>

        <div className={s.left}>
          {photo("sea", s.polaroid, <Sticker name="cuc" className={s.corner} />)}
          <div className={s.lookout} data-pin>
            <div className={s.velvet}>
              <p>{v.note}</p>
              <img src={art("huou")} width={760} height={1578} alt="" />
            </div>
          </div>
          <div className={s.hat} data-pin aria-hidden="true"><img src={art("dan/mu")} width={STICKERS.mu[0]} height={360} alt="" /></div>
        </div>

        <div className={s.right}>
          {photo("studio", s.photo, <Sticker name="2027" className={s.year} />)}
          {photo("class", s.polaroid, <Sticker name="bang" className={s.corner} />)}
          <div className={s.posy} data-pin aria-hidden="true">
            {(["huongduong", "cuc", "cuc", "huongduong", "huongduong"] as const).map((name, i) => <img key={i} src={art(`dan/${name}`)} width={STICKERS[name][0]} height={360} alt="" />)}
          </div>
        </div>

        <section className={s.way} data-pin aria-labelledby="duong-di">
          <div className={s.plan}>
            {/* The relief is rendered from the same plan and frame, so the names drawn over it land on their streets. */}
            <img src={art("sa-ban")} width={1400} height={1100} alt="" />
            <RouteMap id="ghim" view="386 166 560 440" />
            <MapCredit className={s.credit} />
          </div>
          <img className={s.guide} src={art("nhi-chi-duong")} width={750} height={1000} alt="" />
          <div className={s.words}>
            <h2 id="duong-di">Trường Nhi ở chỗ này</h2>
            <p>{event.school}, {event.address}</p>
            <div className={s.ways} role="group" aria-label="Mở Google Maps chỉ đường">
              <MapsLink invite={v} mode="two-wheeler">Đi xe máy</MapsLink>
              <MapsLink invite={v} mode="driving">Đi ô tô</MapsLink>
              <MapsLink invite={v} mode="transit">Đi xe buýt</MapsLink>
            </div>
            <div className={s.more}>
              <CopyAddress invite={v} />
              <CalendarButton invite={v} />
            </div>
          </div>
        </section>

        <div className={s.booth} data-pin>
          <PhotoFrame event={event} look={s} />
          <Sticker name="mayanh" className={s.corner} />
        </div>

        <footer className={s.end}>
          <div className={s.sheet} data-sheet>
            <h2>Hộp sticker của Nhi</h2>
            <p>Lấy ra, đặt lên đâu cũng được.</p>
            <div className={s.cells}>
              {SHEET.map((name) => (
                <span key={name} className={s.cell} data-wide={name === "2027" || undefined}>
                  <img src={art(`dan/${name}`)} width={STICKERS[name][0]} height={STICKERS[name][1]} alt="" />
                  <Sticker name={name} />
                </span>
              ))}
            </div>
          </div>
          <p>Hẹn gặp {v.who} ở trường nhé!</p>
          <a href="/" target="_blank" rel="noopener">Trang web của Nhi</a>
        </footer>
      </main>

      <dialog ref={dialog} className={s.zoom} aria-label={shown ? PHOTOS[shown].says : undefined} onCancel={(e) => { e.preventDefault(); if (shown) turn(null, shown); }} onClick={() => shown && turn(null, shown)}>
        {shown && (
          <>
            <img src={PHOTOS[shown].src} width={PHOTOS[shown].w} height={PHOTOS[shown].h} alt={PHOTOS[shown].alt} />
            <button type="button" autoFocus>Đóng</button>
          </>
        )}
      </dialog>
    </div>
  );
}
