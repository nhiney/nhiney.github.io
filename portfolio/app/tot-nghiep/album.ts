import names from "./album.json"; // written by scripts/graduation-album.mjs
import { zip } from "./zip";

export interface Shot { full: string; small: string }

const at = "/images/tot-nghiep/";
export const ALBUM = (names as string[]).map((name): Shot => ({ full: `${at}album/${name}.jpg`, small: `${at}album/nho/${name}.webp` }));
/** What the album is like before there are photos of the day: always on this machine, elsewhere with `?album=thu`. */
const SAMPLE = ["chan-dung", "bien", "nhi-cuoi", "bang-trang", "nhi-chi-duong"].map((name): Shot => ({ full: `${at}bang-ghim/${name}.webp`, small: `${at}bang-ghim/${name}.webp` }));

export const album = (trying: boolean) => (ALBUM.length || !(trying || process.env.NODE_ENV === "development") ? ALBUM : SAMPLE);

const TYPES: Record<string, string> = { jpg: "image/jpeg", webp: "image/webp" };
export const fileName = (shot: Shot, i: number) => `tot-nghiep-yen-nhi-${String(i + 1).padStart(2, "0")}.${shot.full.split(".").pop()}`;

/** Fetches the photos, four at a time. `first` is the number of the first one in the album. */
export async function gather(shots: Shot[], first: number, onOne: (done: number) => void) {
  const files: File[] = [];
  let next = 0, done = 0;
  const work = async () => {
    while (next < shots.length) {
      const i = next++;
      const answer = await fetch(shots[i].full);
      if (!answer.ok) throw new Error(`${shots[i].full}: ${answer.status}`);
      const name = fileName(shots[i], first + i);
      files[i] = new File([await answer.blob()], name, { type: TYPES[name.split(".").pop()!] });
      onOne(++done);
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  return files;
}

// An iPhone puts downloads in Files; its share sheet is the way into Photos ("Lưu hình ảnh").
const iphone = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Hands the files over. "again" means the phone wants a fresh tap first: too long has passed since the last one. */
export async function hand(files: File[]): Promise<"done" | "again"> {
  if (iphone() && navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
    } catch (e) {
      if ((e as Error).name === "NotAllowedError") return "again";
      if ((e as Error).name !== "AbortError") throw e; // closing the sheet is not a failure
    }
    return "done";
  }
  const one = files.length === 1;
  const url = URL.createObjectURL(one ? files[0] : await zip(files));
  const a = document.createElement("a");
  a.href = url;
  a.download = one ? files[0].name : "album-tot-nghiep-yen-nhi.zip";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return "done";
}
