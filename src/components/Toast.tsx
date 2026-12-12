"use client";
// 작업 결과를 알려주는 간단한 토스트 (되돌리기 버튼 지원)
import { useSyncExternalStore } from "react";

type ToastItem = { id: number; message: string; actionLabel?: string; onAction?: () => void };

let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();
let seq = 0;
const emit = () => listeners.forEach((l) => l());

export function showToast(message: string, action?: { label: string; onClick: () => void }) {
  const item: ToastItem = { id: ++seq, message, actionLabel: action?.label, onAction: action?.onClick };
  toasts = [...toasts.slice(-2), item];
  emit();
  setTimeout(() => dismiss(item.id), 5000);
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

const empty: ToastItem[] = [];

export function Toaster() {
  const items = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => toasts,
    () => empty,
  );
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-4 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg"
        >
          <span>{t.message}</span>
          {t.onAction && (
            <button
              className="font-semibold text-blue-300 hover:text-blue-200"
              onClick={() => {
                t.onAction?.();
                dismiss(t.id);
              }}
            >
              {t.actionLabel}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
