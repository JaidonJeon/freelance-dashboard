import { CURRENCIES, STATUS_ORDER, type Job, type JobInput } from "./types";

export const LIMITS = { title: 100, client: 50, memo: 1000, amountMax: 10_000_000_000 };

export type FieldErrors = Partial<Record<keyof JobInput, string>>;

/** 폼 입력 검증. 오류가 없으면 빈 객체를 돌려준다. */
export function validateJobInput(input: JobInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.title.trim()) errors.title = "일감 이름을 입력해 주세요.";
  else if (input.title.length > LIMITS.title) errors.title = `${LIMITS.title}자 이하로 입력해 주세요.`;

  if (!input.client.trim()) errors.client = "클라이언트를 입력해 주세요.";
  else if (input.client.length > LIMITS.client) errors.client = `${LIMITS.client}자 이하로 입력해 주세요.`;

  if (!Number.isFinite(input.amount) || input.amount <= 0) errors.amount = "0보다 큰 금액을 입력해 주세요.";
  else if (input.amount > LIMITS.amountMax) errors.amount = "금액이 너무 큽니다.";

  if (!CURRENCIES.includes(input.currency)) errors.currency = "지원하지 않는 통화입니다.";
  if (!Number.isFinite(input.rateToKRW) || input.rateToKRW <= 0) errors.rateToKRW = "환율을 입력하거나 불러와 주세요.";
  if (!STATUS_ORDER.includes(input.status)) errors.status = "상태를 선택해 주세요.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date)))
    errors.date = "날짜를 선택해 주세요.";
  if (input.memo.length > LIMITS.memo) errors.memo = `${LIMITS.memo}자 이하로 입력해 주세요.`;
  return errors;
}

/** 백업 파일이나 localStorage에서 읽은 값이 올바른 일감인지 확인 */
export function isJob(value: unknown): value is Job {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== "string" || typeof v.createdAt !== "string") return false;
  const input: JobInput = {
    title: String(v.title ?? ""),
    client: String(v.client ?? ""),
    amount: Number(v.amount),
    currency: v.currency as JobInput["currency"],
    rateToKRW: Number(v.rateToKRW),
    status: v.status as JobInput["status"],
    date: String(v.date ?? ""),
    memo: typeof v.memo === "string" ? v.memo : "",
  };
  return Object.keys(validateJobInput(input)).length === 0;
}
