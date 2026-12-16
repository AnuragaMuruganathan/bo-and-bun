"use client";
import { LAST_ORDERS, OPEN, useBaliMinutes } from "@/lib/bali";

/** Live status in Bali time. The server renders the plain hours. */
export function OpenNow() {
  const m = useBaliMinutes();
  return (
    <span>
      {m === null ? "Open daily, 11 am to midnight" : m < OPEN ? "Opens today at 11 am" : m < LAST_ORDERS ? "Open now until midnight" : "Last orders taken tonight"}
    </span>
  );
}
