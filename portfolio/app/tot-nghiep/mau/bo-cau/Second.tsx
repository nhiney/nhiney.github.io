/* eslint-disable @next/next/no-img-element -- static export, already sized */

import type { CSSProperties, RefObject } from "react";
import { MapsLink, type Invite } from "../parts";
import type { Faces } from "./Letter";
import s from "./second.module.css";

/** The second design: a scalloped white card, a pink tag with the guest's name and two blue orchids. */
export function Second({ card, invite: v, faces, art }: { card: RefObject<HTMLDivElement | null>; invite: Invite; faces: Faces; art: (name: string) => string }) {
  return (
    <div className={s.place}>
      <i className={s.beside} data-beside />
      <div ref={card} className={s.card}>
        <img className={s.paper} src={art("the-trang")} width={1000} height={1550} alt="" />
        <div className={s.words}>
          <h2 id="thu-cua-nhi" className={s.title}><span>Lễ tốt nghiệp của</span> <b className={faces.formal}>Yến Nhi</b></h2>
          <p className={s.day}>{v.weekday && <>{v.weekday} </>}{v.date.replaceAll("/", ".")}</p>
          <div>
            <p><b>{v.event.school.replace("Trường Đại học ", "Trường Đại\u00a0học ").replace("Công Thương TP", "Công\u00a0Thương\u00a0TP")}</b></p>
            {v.event.hall && <p>{v.event.hall}</p>}
            <MapsLink invite={v} className={s.map}>Chỉ đường</MapsLink>
            <p><b>{v.hours.replace(/\s*–\s*/, " – ")}</b>{!v.weekday && <><br />(dự kiến)</>}</p>
          </div>
          <p><b>Cảm ơn vì đã</b><br />luôn thương Nhi.</p>
        </div>
      </div>
      <div className={`${s.bloom} ${s.high}`} data-bloom><img src={art("lan")} width={680} height={637} alt="" /></div>
      <div className={`${s.bloom} ${s.low}`} data-bloom><img src={art("lan")} width={680} height={637} alt="" /></div>
      <div className={s.tag} data-tag>
        <img src={art("the-hong")} width={660} height={372} alt="" />
        <p style={{ "--letters": v.who.length } as CSSProperties}>Thân mến gửi <b>{v.who}</b></p>
      </div>
    </div>
  );
}
