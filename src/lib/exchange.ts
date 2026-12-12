// 외부 API 연동: Frankfurter 환율 API (무료, API 키 불필요)
// https://frankfurter.dev
import type { Currency } from "./types";

const API_URL = "https://api.frankfurter.dev/v1/latest";
const TIMEOUT_MS = 8000;

export interface RateResult {
  rate: number;
  date: string;
}

export class ExchangeRateError extends Error {}

/** 외화 1단위당 원화 환율을 가져온다. 실패하면 사용자에게 보여줄 메시지를 담아 예외를 던진다. */
export async function fetchRateToKRW(currency: Currency): Promise<RateResult> {
  if (currency === "KRW") return { rate: 1, date: new Date().toISOString().slice(0, 10) };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const url = `${API_URL}?base=${encodeURIComponent(currency)}&symbols=KRW`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new ExchangeRateError(`환율 서버가 응답하지 않습니다 (HTTP ${res.status}).`);
    const data: unknown = await res.json();
    const rate = (data as { rates?: Record<string, unknown> })?.rates?.KRW;
    const date = (data as { date?: unknown })?.date;
    if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
      throw new ExchangeRateError("환율 데이터 형식이 올바르지 않습니다.");
    }
    return { rate, date: typeof date === "string" ? date : "" };
  } catch (err) {
    if (err instanceof ExchangeRateError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ExchangeRateError("환율 서버 응답이 너무 늦습니다. 잠시 후 다시 시도해 주세요.");
    }
    throw new ExchangeRateError("인터넷 연결을 확인해 주세요. 환율을 직접 입력할 수도 있습니다.");
  } finally {
    clearTimeout(timer);
  }
}
