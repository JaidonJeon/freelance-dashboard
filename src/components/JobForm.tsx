"use client";
import { useState } from "react";
import { fetchRateToKRW } from "@/lib/exchange";
import { formatKRW } from "@/lib/format";
import { CURRENCIES, STATUS_LABEL, STATUS_ORDER, type Currency, type JobInput, type JobStatus } from "@/lib/types";
import { LIMITS, validateJobInput, type FieldErrors } from "@/lib/validate";

type Props = {
  initial: JobInput;
  submitLabel: string;
  clientSuggestions: string[];
  onSubmit: (input: JobInput) => void;
  onCancel: () => void;
};

const inputCls =
  "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30 aria-[invalid=true]:border-red-400";

function Field({ label, error, children, hint }: { label: string; error?: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{error}</span> : hint}
    </label>
  );
}

export function JobForm({ initial, submitLabel, clientSuggestions, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState({
    ...initial,
    amount: initial.amount ? String(initial.amount) : "",
    rateToKRW: String(initial.rateToKRW || ""),
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [rateState, setRateState] = useState<{ loading: boolean; message: string | null; isError: boolean }>({
    loading: false,
    message: null,
    isError: false,
  });

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const toInput = (): JobInput => ({
    title: form.title.trim(),
    client: form.client.trim(),
    amount: Number(form.amount.replace(/,/g, "")),
    currency: form.currency,
    rateToKRW: form.currency === "KRW" ? 1 : Number(form.rateToKRW),
    status: form.status,
    date: form.date,
    memo: form.memo.trim(),
  });

  async function loadRate(currency: Currency) {
    setRateState({ loading: true, message: null, isError: false });
    try {
      const { rate, date } = await fetchRateToKRW(currency);
      setForm((f) => ({ ...f, rateToKRW: String(Math.round(rate * 100) / 100) }));
      setRateState({ loading: false, message: `${date || "최신"} 기준 환율을 불러왔습니다.`, isError: false });
    } catch (err) {
      setRateState({ loading: false, message: (err as Error).message, isError: true });
    }
  }

  function changeCurrency(currency: Currency) {
    set("currency", currency);
    if (currency === "KRW") {
      set("rateToKRW", "1");
      setRateState({ loading: false, message: null, isError: false });
    } else {
      set("rateToKRW", "");
      void loadRate(currency);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = toInput();
    const errs = validateJobInput(input);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSubmit(input);
  }

  const preview = toInput();
  const showPreview = form.currency !== "KRW" && preview.amount > 0 && preview.rateToKRW > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="일감 이름" error={errors.title}>
        <input
          className={inputCls}
          value={form.title}
          maxLength={LIMITS.title}
          aria-invalid={!!errors.title}
          placeholder="예: 브랜드 로고 디자인"
          onChange={(e) => set("title", e.target.value)}
          autoFocus
        />
      </Field>

      <Field label="클라이언트" error={errors.client}>
        <input
          className={inputCls}
          value={form.client}
          maxLength={LIMITS.client}
          aria-invalid={!!errors.client}
          list="client-suggestions"
          placeholder="예: 온새미로 카페"
          onChange={(e) => set("client", e.target.value)}
        />
        <datalist id="client-suggestions">
          {clientSuggestions.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>

      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <Field label="금액" error={errors.amount}>
          <input
            className={inputCls}
            inputMode="decimal"
            value={form.amount}
            aria-invalid={!!errors.amount}
            placeholder="0"
            onChange={(e) => set("amount", e.target.value.replace(/[^\d.,]/g, ""))}
          />
        </Field>
        <Field label="통화" error={errors.currency}>
          <select className={inputCls} value={form.currency} onChange={(e) => changeCurrency(e.target.value as Currency)}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {form.currency !== "KRW" && (
        <div className="rounded-xl bg-subtle p-4">
          <Field
            label={`환율 (1 ${form.currency} = ? 원)`}
            error={errors.rateToKRW}
            hint={
              rateState.message && (
                <span className={`mt-1 block text-xs ${rateState.isError ? "text-red-600 dark:text-red-400" : "text-muted"}`} role={rateState.isError ? "alert" : undefined}>
                  {rateState.message}
                </span>
              )
            }
          >
            <div className="mt-1 flex gap-2">
              <input
                className={`${inputCls} mt-0`}
                inputMode="decimal"
                value={form.rateToKRW}
                aria-invalid={!!errors.rateToKRW}
                placeholder={rateState.loading ? "불러오는 중…" : "직접 입력"}
                onChange={(e) => set("rateToKRW", e.target.value.replace(/[^\d.]/g, ""))}
              />
              <button
                type="button"
                onClick={() => loadRate(form.currency)}
                disabled={rateState.loading}
                className="whitespace-nowrap rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-subtle disabled:opacity-50"
              >
                {rateState.loading ? "불러오는 중…" : "최신 환율"}
              </button>
            </div>
          </Field>
          {showPreview && <p className="mt-2 text-sm text-muted">원화 환산: <strong className="text-ink">{formatKRW(preview.amount * preview.rateToKRW)}</strong></p>}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="text-sm font-medium text-ink">
          <span id="status-label">상태</span>
          <div className="mt-1 grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="status-label">
            {STATUS_ORDER.map((s: JobStatus) => (
              <button
                type="button"
                key={s}
                role="radio"
                aria-checked={form.status === s}
                onClick={() => set("status", s)}
                className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                  form.status === s ? "border-brand bg-brand-soft text-brand-strong" : "border-line bg-surface text-muted hover:bg-subtle"
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
        <Field label="마감일 / 완료일" error={errors.date}>
          <input type="date" className={inputCls} value={form.date} aria-invalid={!!errors.date} onChange={(e) => set("date", e.target.value)} />
        </Field>
      </div>

      <Field label="메모 (선택)" error={errors.memo}>
        <textarea
          className={`${inputCls} min-h-24`}
          value={form.memo}
          maxLength={LIMITS.memo}
          placeholder="입금 계좌, 요청 사항 등"
          onChange={(e) => set("memo", e.target.value)}
        />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-subtle">
          취소
        </button>
        <button type="submit" className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-strong">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
