/**
 * A jump is a scroll the page makes itself: a nav link, or a chosen question. Sections that change with the scroll
 * hear where it will end ("jump") and when it has ("landed"), so they can go straight there instead of flicking
 * through everything on the way.
 */
type Go = (y: number, duration?: number) => void;
let go: Go | undefined;
export const setScroller = (fn?: Go) => { go = fn; };
export const jumpTo: Go = (y, duration) => go?.(y, duration);
export const headerHeight = () => document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
export const topOf = (el: Element) => Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight());
