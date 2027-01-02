"use client";

import { useEffect, useRef, useState } from "react";
import type { GraduationEvent } from "../event";
import { invite } from "../mau/parts";

const W = 1080;
const H = 1350;
/** The opening in the paper where the photo sits. */
const HOLE = { x: 72, y: 72, w: 936, h: 960 };
/** Longest side kept from the photo: enough for the print, light enough for a phone. */
const KEEP = 2000;

const picture = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

async function open(file: File) {
  const raw = await createImageBitmap(file);
  const k = Math.min(1, KEEP / Math.max(raw.width, raw.height));
  if (k === 1) return raw;
  const small = await createImageBitmap(raw, { resizeWidth: Math.round(raw.width * k), resizeHeight: Math.round(raw.height * k), resizeQuality: "high" });
  raw.close();
  return small;
}

/** A paper mount for a photo the reader picks; `look` is the page's stylesheet. Everything happens in this browser; the photo is sent nowhere. */
export function PhotoFrame({ event, look: s }: { event: GraduationEvent; look: Record<string, string> }) {
  const v = invite(event);
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [stock, setStock] = useState<{ paper: HTMLImageElement; flower: HTMLImageElement; book: string; script: string; ink: string } | null>(null);
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [at, setAt] = useState(50);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const style = getComputedStyle(canvas.current!);
    const book = style.getPropertyValue("--print-words").trim() || "Georgia, serif";
    const script = style.getPropertyValue("--print-name").trim() || "cursive";
    const ink = style.getPropertyValue("--print-ink").trim() || "#6e1228";
    Promise.all([
      picture("/images/tot-nghiep/card-tall.webp"),
      picture("/images/tot-nghiep/bang-ghim/dan/huongduong.webp"),
      document.fonts.load(`40px ${book}`, "Chạm để đặt ảnh vào").catch(() => {}),
      document.fonts.load(`90px ${script}`, event.name).catch(() => {}),
    ]).then(([paper, flower]) => live && setStock({ paper, flower, book, script, ink }), () => {}); // no paper, no frame: the words still stand
    return () => void (live = false);
  }, [event.name]);

  const line = `Lễ tốt nghiệp, HUIT, ${v.dated ? v.date : v.date.toLowerCase()}`;
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !stock) return;
    const { x, y, w, h } = HOLE;
    // The sheet's torn edge falls outside the print.
    ctx.drawImage(stock.paper, -50, -50, W + 100, (W + 100) * (stock.paper.height / stock.paper.width));
    if (photo) {
      const k = Math.max(w / photo.width, h / photo.height);
      const [sw, sh] = [w / k, h / k];
      ctx.drawImage(photo, ((photo.width - sw) * at) / 100, ((photo.height - sh) * at) / 100, sw, sh, x, y, w, h);
    } else {
      ctx.fillStyle = "#ecd2d0";
      ctx.fillRect(x, y, w, h);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = stock.ink;
    if (!photo) {
      ctx.font = `52px ${stock.book}`;
      ctx.fillText("Chạm để đặt ảnh vào", x + w / 2, y + h / 2);
    }
    // The bevel where the paper is cut.
    ctx.strokeStyle = "rgb(39 70 95 / 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
    ctx.font = `104px ${stock.script}`;
    ctx.fillText(event.name, W / 2, 1186, 900);
    ctx.font = `42px ${stock.book}`;
    ctx.fillText(line, W / 2, 1268, 900);
    ctx.save();
    ctx.translate(150, 150);
    ctx.rotate(0.35);
    ctx.drawImage(stock.flower, -130, -123, 260, 246);
    ctx.restore();
  }, [stock, photo, at, event.name, line]);

  const choose = async (file?: File) => {
    if (!file) return;
    try {
      const next = await open(file);
      photo?.close();
      setPhoto(next);
      setAt(50);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  const save = () =>
    canvas.current?.toBlob(
      async (blob) => {
        if (!blob) return;
        const file = new File([blob], "le-tot-nghiep-yen-nhi.jpg", { type: "image/jpeg" });
        // On a phone the share sheet is the way into the photo album.
        if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file] }).catch(() => {}); // closing the sheet is not an error
          return;
        }
        const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: file.name });
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      },
      "image/jpeg",
      0.92,
    );

  // Only one side of the photo runs past the opening; that is the side to slide.
  const spare = photo && Math.abs(photo.width / photo.height - HOLE.w / HOLE.h) > 0.02;

  return (
    <section className={s.table} aria-labelledby="anh-chung">
      {/* Tapping the empty frame is the short way; the button beside it does the same for keyboards. */}
      <canvas ref={canvas} className={s.mount} data-empty={!photo || undefined} onClick={() => !photo && input.current?.click()} width={W} height={H} role="img" aria-label={photo ? `Ảnh đã lồng khung, ghi: ${event.name}, ${line}` : "Khung ảnh giấy đang để trống"} />
      <div className={s.photoWords}>
        <h2 id="anh-chung" className={s.title}>Ai có ảnh chụp chung với Nhi không?</h2>
        <p>Chọn một tấm, ảnh sẽ nằm gọn trong khung tốt nghiệp này để mọi người lưu về. Hôm lễ chụp xong cũng lồng được luôn.</p>
        <p className={s.small}>Ảnh chỉ mở trên máy của mọi người, không gửi đi đâu cả.</p>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
        {spare && (
          <label className={s.slide}>
            <span>Canh ảnh trong khung</span>
            <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} />
          </label>
        )}
        <div className={s.ways}>
          {/* One button before and after, so keyboard focus stays put. */}
          <button type="button" className={s.slip} data-quiet={photo ? true : undefined} onClick={() => input.current?.click()}>{photo ? "Đổi ảnh khác" : "Chọn ảnh"}</button>
          {photo && <button type="button" className={s.slip} onClick={save}>Lưu ảnh</button>}
        </div>
        <p role="status" className={s.small}>{failed && "Máy không mở được tấm này. Mọi người thử một ảnh JPG hoặc PNG khác nhé."}</p>
      </div>
    </section>
  );
}
