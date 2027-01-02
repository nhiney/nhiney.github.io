/* eslint-disable @next/next/no-img-element -- static export, already sized */
import type { BoardTone } from "../../tones";
import { gsap, PHI } from "../motion";
import s from "./design.module.css";

// The three loud looks have no envelope: jelly letters that burst, a magazine that opens, a disc that spins up.

const file = (name: string) => `/images/tot-nghiep/bang-ghim/${name}.webp`;
export type Loud = Exclude<BoardTone, "hong" | "troi">;
export const isLoud = (tone: BoardTone): tone is Loud => tone !== "hong" && tone !== "troi";

const JELLY = [["t", "o", "t"], ["n", "g", "h", "i", "e", "p"], ["r", "oo", "i", "x"]];

export function MagazineCover() {
  return (
    <div className={s.issue}>
      <b className={s.masthead}>Tốt nghiệp</b>
      <img src={file("nhi-cuoi")} width={855} height={1100} alt="" />
      <p className={s.lines}><strong>Yến Nhi</strong> Bốn năm học Kỹ thuật Phần mềm ở HUIT</p>
      <span className={s.burst}>Mời bạn tới!</span>
      <span className={s.bars}><i />Số 2027</span>
    </div>
  );
}

const Chrome = ({ row, className }: { row: string[]; className: string }) => (
  <div className={className}>{row.map((name, i) => <img key={i} data-piece src={file(`crom/${name}`)} alt="" />)}</div>
);

/** What waits on the first screen; every `data-piece` comes in by itself. */
export function LoudScene({ tone }: { tone: Loud }) {
  if (tone === "phong") return <span className={s.jelly}>{JELLY.map((row, y) => <span key={y}>{row.map((name, i) => <img key={i} data-piece src={file(`phong/${name}`)} alt="" />)}</span>)}</span>;
  if (tone === "tap-chi") return <span className={s.mag} data-mag><MagazineCover /></span>;
  return (
    <span className={s.deck}>
      <span className={s.disc} data-disc />
      <Chrome className={s.nhiChrome} row={["n", "h", "i"]} />
      <Chrome className={s.yearChrome} row={["n2", "n0", "n2", "n7"]} />
      {["spark", "fly", "heart", "spark"].map((name, i) => <img key={i} className={s[`bling${i}`]} data-piece src={file(`crom/${name}`)} alt="" />)}
    </span>
  );
}

/** What is stuck on the card in place of the bow, the butterfly and the sunflower. */
export function LoudStickers({ tone }: { tone: Loud }) {
  const names = { phong: ["dan/tim", "dan/sao"], "tap-chi": ["dan/mayanh", "dan/sao"], crom: ["crom/spark", "crom/fly", "crom/heart"] }[tone];
  return names.map((name, i) => <img key={name} className={s[`extra${i}`]} data-stuck src={file(name)} alt="" />);
}

type Pick = (selector: string) => Element[];

export function loudIntro(tone: Loud, tl: gsap.core.Timeline, q: Pick) {
  if (tone === "phong") {
    tl.from(q("[data-piece]"), { y: () => -innerHeight, rotation: () => gsap.utils.random(-50, 50), duration: 1.1, ease: "bounce.out", stagger: 0.07 }, 0.1)
      .to(q("[data-piece]"), { scaleY: 0.9, scaleX: 1.07, duration: PHI.m, ease: "sine.inOut", stagger: { each: 0.09, repeat: 40, yoyo: true } }, 3);
  } else if (tone === "tap-chi") {
    tl.from(q("[data-mag]"), { y: () => -innerHeight, rotation: 40, scale: 1.5, duration: 1.2, ease: "power3.out" }, 0.1)
      .to(q("[data-mag]"), { rotation: "+=3", y: "-=10", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 40 }, 3);
  } else {
    tl.from(q("[data-disc]"), { scale: 0, rotation: -540, duration: PHI.xl, ease: "power3.out" }, 0.1)
      .from(q("[data-piece]"), { scale: 0, rotation: -90, duration: PHI.l, ease: "back.out(1.8)", stagger: 0.07 }, 0.7)
      .to(q("[data-disc]"), { rotation: 360, duration: 9, ease: "none", repeat: 20 }, 1.8)
      .to(q("[data-piece]"), { y: (i) => (i % 2 ? 9 : -9), duration: 2, ease: "sine.inOut", yoyo: true, repeat: 40 }, 3);
  }
  tl.from(q("[data-ask]"), { y: 16, autoAlpha: 0, duration: PHI.m }, 1.7);
}

/** From the touch to the card in its place; ends on the label the board waits for. */
export function loudOpen(tone: Loud, tl: gsap.core.Timeline, q: Pick, card: HTMLElement) {
  const at = card.getBoundingClientRect();
  tl.to(q("[data-ask]"), { autoAlpha: 0, duration: 0.2 }, 0);
  if (tone === "tap-chi") {
    const mag = q("[data-mag]")[0] as HTMLElement;
    const box = mag.getBoundingClientRect(); // of the turned sheet, so only its middle is used
    tl.set(card, { x: box.left + box.width / 2 - at.left - at.width / 2, y: box.top + box.height / 2 - at.top - at.height / 2, scale: mag.offsetWidth / at.width, rotation: Number(gsap.getProperty(mag, "rotation")) }, 0)
      .set(mag, { display: "none" }, 0)
      .to(card, { x: 0, y: 0, scale: 1, rotation: 0, duration: PHI.l, clearProps: "all" }, 0.05)
      .to(q("[data-cover]"), { rotationY: -172, duration: 1.5, ease: "power2.inOut" }, 0.75)
      .to(q("[data-cover] > *"), { autoAlpha: 0, duration: PHI.s }, "-=0.3")
      .set(q("[data-cover]"), { display: "none" });
  } else if (tone === "phong") {
    q("[data-piece]").forEach((piece) => {
      const r = piece.getBoundingClientRect();
      const far = [r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight / 2 - 40];
      const k = Math.max(innerWidth, innerHeight) / Math.max(60, Math.hypot(far[0], far[1]));
      tl.to(piece, { scaleY: 0.6, scaleX: 1.25, duration: 0.22, ease: "power2.out" }, 0)
        .to(piece, { x: far[0] * k, y: far[1] * k, scale: 1.7, rotation: far[0] * 1.2, duration: 0.9, ease: "power2.in" }, 0.22);
    });
    tl.fromTo(card, { y: innerHeight * 1.1, rotation: -14, scale: 0.8 }, { y: 0, rotation: 0, scale: 1, duration: 1.2, ease: "back.out(1.2)", clearProps: "all" }, 0.75);
  } else {
    tl.to(q("[data-piece]"), { scale: 0, rotation: 200, duration: PHI.m, ease: "back.in(1.6)", stagger: 0.03 }, 0)
      .to(q("[data-disc]"), { rotation: "+=1440", scale: 0.5, duration: PHI.l, ease: "power2.in" }, 0)
      .to(q("[data-disc]"), { scale: 5, autoAlpha: 0, duration: PHI.m, ease: "power2.in" }, PHI.l)
      .fromTo(card, { scale: 0.1, rotationY: -200, autoAlpha: 0 }, { scale: 1, rotationY: 0, autoAlpha: 1, duration: 1.5, ease: "power3.out", clearProps: "all" }, PHI.l * 0.9);
  }
  tl.addLabel("cards", "-=0.3");
}
