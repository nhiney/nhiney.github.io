"use client";

import { useRef, useState } from "react";
import { cardWords, GUEST_MAX, guestName } from "./calendar";
import { EVENT } from "./event";
import { PAGE_URL } from "./links";
import { TONES } from "./tones";
import { useAlone } from "./useAlone";
import s from "./guest-link.module.css";

/** Nhi's side of the page, at `?gui`: write a guest's name on the envelope, take the link to send. */
export default function GuestLink() {
  const root = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [tone, setTone] = useState("");
  const [copied, setCopied] = useState("");
  useAlone(root);

  const guest = guestName(name);
  // Letters with marks are escaped, or chat apps cut the link at the first one.
  const query = `?${tone && `tone=${tone}&`}gui=${encodeURIComponent(guest)}`;
  const link = PAGE_URL + query;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(link);
    } catch {
      out.current?.select(); // the link is on screen: one long press away
    }
  };

  return (
    <div ref={root} className={s.root} lang="vi">
      <form className={s.envelope} onSubmit={(e) => { e.preventDefault(); if (guest) void copy(); }}>
        <h1>Gửi thiệp cho ai?</h1>
        <label className={s.to}>
          <span>Thân gửi</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={GUEST_MAX} placeholder="cô Lan" autoComplete="off" autoFocus />
        </label>
        <p className={s.sample}>Trong thiệp sẽ ghi: “{cardWords({ ...EVENT, guest }).message}”</p>
        <label className={s.pick}>
          <span>Mẫu thiệp</span>
          <select value={tone} onChange={(e) => setTone(e.target.value)}>
            {Object.entries(TONES).map(([key, { name }], i) => <option key={key} value={i ? key : ""}>{name}</option>)}
          </select>
        </label>
        {guest && <input ref={out} className={s.link} readOnly value={link} aria-label="Link thiệp" onFocus={(e) => e.target.select()} />}
        <div className={s.act}>
          <button type="submit" disabled={!guest} aria-live="polite">{copied === link ? "Đã copy, dán gửi thôi" : "Copy link thiệp"}</button>
          {guest && <a href={query} target="_blank" rel="noopener">Xem thử</a>}
        </div>
      </form>
    </div>
  );
}
