// 일감 데이터 타입 정의

export type JobStatus = "in_progress" | "unpaid" | "done";

export const STATUS_LABEL: Record<JobStatus, string> = {
  in_progress: "진행중",
  unpaid: "미수금",
  done: "완료",
};

export const STATUS_ORDER: JobStatus[] = ["in_progress", "unpaid", "done"];

export type Currency = "KRW" | "USD" | "EUR" | "JPY";

export const CURRENCIES: Currency[] = ["KRW", "USD", "EUR", "JPY"];

export interface Job {
  id: string;
  title: string;
  client: string;
  amount: number; // 원래 통화 기준 금액
  currency: Currency;
  rateToKRW: number; // 1 단위당 원화 환율 (KRW는 1)
  status: JobStatus;
  date: string; // 마감일/완료일 (YYYY-MM-DD) — 월별 수입 집계 기준
  memo: string;
  createdAt: string; // ISO 시각
}

export type JobInput = Omit<Job, "id" | "createdAt">;
