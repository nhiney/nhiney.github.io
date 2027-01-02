export interface Guest {
  /** Her thank-you to this person. Up to about 160 letters fits the page on a small phone. */
  thanks: string;
  /** Files in public/images/tot-nghiep/khach, upright (4:5) if possible. One is shown on the right page, a second on the left. */
  photos?: string[];
}

const EVERYONE: Guest = {
  thanks: "Nhi không hay nói ra, nhưng những lần được hỏi thăm, động viên, Nhi nhớ hết. Cảm ơn nhiều lắm.",
};

/** One entry per guest, under the name written in their link (`?gui=`). This file is public: write nothing private here. */
const GUESTS: Record<string, Guest> = {
  // "Thuý Mai": { thanks: "…", photos: ["thuy-mai.webp"] },
};

const key = (name: string) => name.normalize("NFC").trim().toLocaleLowerCase("vi");
const byName = new Map(Object.entries(GUESTS).map(([name, guest]) => [key(name), guest]));

export const guestPage = (name = "") => byName.get(key(name)) ?? EVERYONE;
