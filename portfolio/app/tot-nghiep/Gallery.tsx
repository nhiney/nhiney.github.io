"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { GraduationEvent } from "./event";
import { fromLink } from "./usePage";
import styles from "./gallery.module.css";

const Design = dynamic(() => import("./mau/bang-ghim/Design"), { ssr: false });
const GuestLink = dynamic(() => import("./GuestLink"), { ssr: false });

/** The invitation over the whole site; at `?gui` with no name after it, the place to write one. */
export function Gallery({ event }: { event: GraduationEvent }) {
  const [told, setTold] = useState<GraduationEvent | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the guest and the day are in the address, which only the browser has
  useEffect(() => setTold(fromLink(event)), [event]);

  if (told && new URLSearchParams(window.location.search).get("gui")?.trim() === "") return <GuestLink />;
  return (
    <div className={styles.page} lang="vi">
      <div className={styles.card}>
        {told && <Design event={told} />}
      </div>
    </div>
  );
}
