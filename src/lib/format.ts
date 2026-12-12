import type { Job } from "./types";

const krw = new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW", maximumFractionDigits: 0 });

export function formatKRW(value: number): string {
  return krw.format(Math.round(value));
}

export function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" || currency === "JPY" ? 0 : 2,
  }).format(value);
}

/** 원화 환산 금액 */
export function toKRW(job: Pick<Job, "amount" | "rateToKRW">): number {
  return job.amount * job.rateToKRW;
}

/** 만원 단위 축약 (차트 축 레이블용) */
export function formatShortKRW(value: number): string {
  if (value >= 100_000_000) return `${+(value / 100_000_000).toFixed(1)}억`;
  if (value >= 10_000) return `${Math.round(value / 10_000).toLocaleString("ko-KR")}만`;
  return value.toLocaleString("ko-KR");
}

export function todayISO(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function monthKey(date: string): string {
  return date.slice(0, 7); // YYYY-MM
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split("-");
  return `${y}.${m}.${d}`;
}
