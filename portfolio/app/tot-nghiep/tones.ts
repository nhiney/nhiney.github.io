/** The looks of the invitation, opened with `?tone=<key>`. The first is what a plain link opens. */
export const TONES = {
  "bo-cau": { name: "Bồ câu đưa thư", dot: "radial-gradient(circle at 50% 50%, #b3261e 34%, #fff 38%)" },
  hong: { name: "Scrapbook hồng", dot: "#f08fa8" },
  troi: { name: "Xanh trời", dot: "#8fbbe8" },
  phong: { name: "Chữ phồng", dot: "linear-gradient(135deg, #e0301e 50%, #ff9cc8 50%)" },
  "tap-chi": { name: "Tạp chí", dot: "linear-gradient(135deg, #2340d8 50%, #ffd52e 50%)" },
  crom: { name: "Y2K chrome", dot: "linear-gradient(135deg, #15101c 50%, #d9dcea 50%)" },
} as const;
export type Tone = keyof typeof TONES;
/** The ones on the pin board (mau/bang-ghim). The dove is a page of its own (mau/bo-cau). */
export type BoardTone = Exclude<Tone, "bo-cau">;
