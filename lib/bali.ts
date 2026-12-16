"use client";
import { useEffect, useState } from "react";

export const OPEN = 11 * 60;
export const LAST_ORDERS = 23 * 60 + 15;
export const CLOSE = 24 * 60;
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** Minutes since midnight in Bali, kept current. Null on the server, so hydration always matches. */
export function useBaliMinutes() {
  const [m, setM] = useState<number | null>(null);
  useEffect(() => {
    const update = () => {
      const parts = clock.formatToParts(new Date());
      const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
      setM(get("hour") * 60 + get("minute"));
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);
  return m;
}
