/**
 * Photo silhouettes, drawn in a 100 x 100 box that stretches to the photo.
 * RECT, OVAL and BUN share one structure (four curves from the top left corner round),
 * so every in-between frame stays symmetrical.
 */
export const RECT = "M0,0 C33,0 67,0 100,0 C100,33 100,67 100,100 C67,100 33,100 0,100 C0,67 0,33 0,0 Z";
export const OVAL = "M16.8,25.1 C35.2,10.3 64.8,10.3 83.2,25.1 C101.6,39.9 101.6,64.1 83.2,78.9 C64.8,93.7 35.2,93.7 16.8,78.9 C-1.6,64.1 -1.6,39.9 16.8,25.1 Z";
export const BUN = "M20,48 C34,33 66,32 80,46 C93,53 97,63 88,71 C70,80 30,81 12,72 C3,64 7,54 20,48 Z";
export const BELL = "M42,4 C44,0 56,0 58,4 C62,14 74,26 77,50 C79,70 88,82 97,92 C99,96 1,96 3,92 C12,82 21,70 23,50 C26,26 38,14 42,4 Z";

const radius = (el: HTMLElement) => Math.min(100, (50 * el.offsetWidth) / el.offsetHeight);

/** A round-headed window whose top is a true half circle for the element's own proportions. */
export const arch = (el: HTMLElement) => {
  const r = radius(el);
  const k = r * 0.448;
  const m = (100 - r) / 2 + r;
  // Same eight points as BELL, in the same order.
  return `M50,0 C50,0 50,0 50,0 C77.6,0 100,${k} 100,${r} C100,${m} 100,${m} 100,100 C67,100 33,100 0,100 C0,${m} 0,${m} 0,${r} C0,${k} 22.4,0 50,0 Z`;
};
/** The same window, open only a crack. */
export const ajar = (el: HTMLElement) =>
  arch(el).replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${(50 + (x - 50) * 0.14).toFixed(2)},${y}`);

/** The window beside the menu takes the outline of whatever that page is served in. */
export const VESSEL: Record<string, string> = {
  "small-plates": "M0,17 C0,1 100,1 100,17 V86 C100,102 0,102 0,86 Z", // bamboo steamer
  "noodles-rice-buns": "M0,0 H100 V58 C100,84 78,100 50,100 C22,100 0,84 0,58 Z", // deep bowl
  "over-charcoal": "M50,0 C82,0 100,22 100,50 C100,78 82,100 50,100 C18,100 0,78 0,50 C0,22 18,0 50,0 Z", // platter
  "pho-braises": "M0,6 C0,-2 100,-2 100,6 C100,52 92,78 74,92 V100 H26 V92 C8,78 0,52 0,6 Z", // footed bowl
  "salads-sides": "M50,8 C86,8 100,24 100,50 C100,76 86,92 50,92 C14,92 0,76 0,50 C0,24 14,8 50,8 Z", // round plate
  sweets: "M38,4 C40,0 60,0 62,4 C68,16 84,24 88,48 C90,72 94,86 100,95 C101,101 -1,101 0,95 C6,86 10,72 12,48 C16,24 32,16 38,4 Z", // lamp
  cocktails: "M0,0 H100 C100,34 84,52 66,60 C62,72 64,84 88,100 H12 C36,84 38,72 34,60 C16,52 0,34 0,0 Z", // coupe
  "zero-proof": "M0,0 H100 C98,40 94,70 90,94 C89,101 11,101 10,94 C6,70 2,40 0,0 Z", // highball
  kids: "M0,100 V28 C0,12 22,0 50,0 C78,0 100,12 100,28 V100 Z", // window
};
