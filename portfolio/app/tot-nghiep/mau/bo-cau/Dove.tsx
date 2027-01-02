"use client";
/* eslint-disable @next/next/no-img-element -- static export, already sized */

import { Undo2 } from "lucide-react";
import { Abril_Fatface, Barlow, Corinthia, EB_Garamond, Old_Standard_TT, Pacifico, Pinyon_Script, Quicksand, Shantell_Sans } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import type { GraduationEvent } from "../../event";
import { useAlone } from "../../useAlone";
import { gsap, still, useGSAP } from "../motion";
import { invite } from "../parts";
import { createBird, PICTURE, type Bird, type LetterAt, type Pose } from "./bird";
import s from "./dove.module.css";
import { Letter, type Design } from "./Letter";

const garamond = EB_Garamond({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: ["500", "600"] });
const signature = Corinthia({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "700" });
// The letter's own faces: round for reading, a fat one and a book one for the few large lines.
const quicksand = Quicksand({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: ["500", "600"] });
// Abril has no Vietnamese letters: only for "From" and the hours.
const abril = Abril_Fatface({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const oldStandard = Old_Standard_TT({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "400" });
const pacifico = Pacifico({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "400" });
// The second letter: a copperplate hand for the name, plain capitals for the rest.
const pinyon = Pinyon_Script({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "400" });
const barlow = Barlow({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: ["500", "700"], style: ["normal", "italic"] });
// The notebook: a marker pen.
const shantell = Shantell_Sans({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: ["500", "700"], style: "italic" });
const FACES = { script: signature.className, fat: abril.className, book: oldStandard.className, text: quicksand.className, formal: pinyon.className, caps: barlow.className, hand: shantell.className };
const art = (name: string) => `/images/tot-nghiep/bo-cau/${name}.webp`;

const INSIDE = ["giay", "mu", "bang", "hoa-tren", "hoa-duoi", "pb-nap", "pb-nap-trong", "pb-trong", "pb-tui", "the-trang", "the-hong", "lan", "xanh-nap", "xanh-nap-trong", "xanh-trong", "xanh-tui", "giay-nham", "nhi-doi-mu"];

/** Nothing but white, then a dove comes out of the distance with the letter, and lets go of it when asked. */
export default function Dove({ event, onAgain }: { event: GraduationEvent; onAgain: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flight = useRef<Pose | null>(null);
  const letterAt = useRef<() => LetterAt | null>(() => null);
  const open = useRef<HTMLButtonElement>(null);
  const inside = useRef<Promise<unknown> | null>(null);
  const [from, setFrom] = useState<LetterAt | "nowhere" | null>(null); // open once set
  const [design, setDesign] = useState<Design>(1); // kept when the letter is folded and opened again
  const [flat, setFlat] = useState(false); // no WebGL: the picture itself
  const v = invite(event);
  // The two words she goes by are written larger.
  const [, family, given] = event.name.match(/^(.*) (\S+ \S+)$/) ?? ["", "", event.name];
  useAlone(root);

  useGSAP(
    () => {
      const ask = gsap.utils.selector(root)("[data-ask] > *");
      let bird: Bird;
      try {
        bird = createBird(canvas.current!, art);
      } catch {
        setFlat(true);
        return;
      }
      const calm = still();
      const pose: Pose = calm ? { flown: 1, rate: 0, beat: 0, glide: 0, yaw: 0, pitch: 0, roll: 0, fan: 0, leave: 0, holds: true } : { flown: -1, rate: 3.3, beat: 0.95, glide: 0, yaw: 0.25, pitch: 0.1, roll: -0.36, fan: -0.25, leave: 0, holds: true };
      flight.current = pose;
      letterAt.current = bird.letterAt;
      const look = { x: 0, y: 0 }; // the bird turns a little to whoever is watching
      let gone = false;
      const frame = (_: number, ms: number) => {
        if (pose.leave < 1) bird.draw({ ...pose, yaw: pose.yaw + look.x, pitch: pose.pitch + look.y }, Math.min(ms, 50) / 1000);
      };
      const resize = () => { bird.resize(); if (calm) frame(0, 0); };
      const lookX = gsap.quickTo(look, "x", { duration: 0.9, ease: "power3" });
      const lookY = gsap.quickTo(look, "y", { duration: 0.9, ease: "power3" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        lookX((e.clientX / innerWidth - 0.5) * 0.7);
        lookY((e.clientY / innerHeight - 0.5) * 0.35);
      };

      const tl = gsap.timeline({ paused: true });
      if (!calm) {
        // Slowed to about half a pigeon's real beat, or the eye only sees a blur.
        // Once round: across the distance, out past the left edge, then down and in.
        tl.to(pose, { flown: 0, duration: 2.7, ease: "none" }, 0)
          .to(pose, { flown: 1, duration: 4.2, ease: "sine.out" }, 2.7)
          // A few strokes, then a glide, the way pigeons cross open ground.
          .to(pose, { glide: 1, duration: 0.45, ease: "sine.inOut" }, 1)
          .to(pose, { glide: 0, duration: 0.4, ease: "sine.inOut" }, 2)
          .to(pose, { glide: 1, duration: 0.5, ease: "sine.inOut" }, 3.2)
          .to(pose, { glide: 0, duration: 0.45, ease: "sine.inOut" }, 4.15)
          // To land it rears up, spreads its tail and takes bigger strokes against the air.
          .to(pose, { yaw: -0.25, pitch: -0.4, roll: 0.12, fan: 0.14, beat: 1.12, duration: 1.2, ease: "sine.inOut" }, 4)
          .to(pose, { rate: 2.9, duration: 1 }, 4)
          .to(pose, { yaw: 0, pitch: 0, roll: 0, fan: 0, duration: 1.6, ease: "sine.inOut" }, 5.3)
          .to(pose, { rate: 1.7, beat: 0.8, duration: 1.8, ease: "sine.inOut" }, 5.4)
          .from(ask, { y: 18, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.12 }, 5.9);
      }

      void bird.ready.catch(() => setFlat(true)).then(() => {
        if (gone) return;
        if (calm) return frame(0, 0);
        gsap.ticker.add(frame);
        tl.play(0.2); // already on its way in
      });
      addEventListener("resize", resize);
      if (!calm) addEventListener("pointermove", move);
      return () => {
        gone = true;
        gsap.ticker.remove(frame);
        removeEventListener("resize", resize);
        removeEventListener("pointermove", move);
        bird.dispose();
      };
    },
    { scope: root },
  );
  // Everything inside the envelope is fetched while the dove is still on its way.
  const fetchInside = () => (inside.current ??= Promise.all(INSIDE.map((name) => { const img = new Image(); img.src = art(name); return img.decode().catch(() => {}); })));
  useEffect(() => { void fetchInside(); }, []);

  const openLetter = async () => {
    await fetchInside();
    const pose = flight.current;
    const at = still() ? null : letterAt.current();
    setFrom(at ?? "nowhere");
    if (!at || !pose) return;
    gsap.delayedCall(0.1, () => { pose.holds = false; }); // once the envelope on the page covers it
    gsap.to(pose, { leave: 1, rate: 3, beat: 1, roll: 0.25, duration: 1.9, ease: "power2.in", overwrite: true });
  };
  const fold = () => {
    setFrom(null);
    open.current?.focus(); // the letter gives it back by itself, except after a change of design
    const pose = flight.current;
    if (!pose || still()) return;
    Object.assign(pose, { holds: true });
    gsap.to(pose, { leave: 0, rate: 1.7, beat: 0.8, roll: 0, duration: 1.6, ease: "power2.out", overwrite: true });
  };

  return (
    <div ref={root} className={`${s.root} ${garamond.className}`} lang="vi">
      <h1 className={s.name}><span className={s.unseen}>Thư mời lễ tốt nghiệp của </span><span>{family} </span><b className={signature.className}>{given}</b></h1>
      <canvas ref={canvas} className={s.sky} hidden={flat} role="img" aria-label="Chim bồ câu trắng ngậm lá thư niêm sáp đỏ bay tới" />
      {flat && <img className={s.picture} src={art("bo-cau")} width={PICTURE.w} height={PICTURE.h} alt="Chim bồ câu trắng ngậm lá thư niêm sáp đỏ" />}
      <button type="button" className={s.again} onClick={onAgain}><Undo2 size={17} strokeWidth={1.8} aria-hidden="true" />Bay lại</button>
      <div className={s.ask} data-ask>
        <p>
          <span className={`${s.loa} ${pacifico.className}`}>loa loa</span>
          <span className={s.news}>Có thư gửi từ <b className={pacifico.className}>Yến Nhi</b> xinh iuuuu ạ</span>
        </p>
        <button ref={open} type="button" onClick={openLetter}>Mở thư</button>
      </div>
      {from && <Letter key={design} design={design} invite={v} from={from === "nowhere" ? null : from} faces={FACES} art={art} onDesign={(next) => { setDesign(next); setFrom("nowhere"); }} onFold={fold} />}
    </div>
  );
}
