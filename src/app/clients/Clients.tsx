"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, EmptyState, ErrorBanner, Loading, PageHeader } from "@/components/ui";
import { formatDate, formatKRW, toKRW } from "@/lib/format";
import { useJobs } from "@/lib/store";
import type { Job } from "@/lib/types";

type ClientSummary = { name: string; jobs: Job[]; paid: number; unpaid: number; lastDate: string };

export function Clients() {
  const snap = useJobs();
  const router = useRouter();
  const selected = useSearchParams().get("name");

  const clients = useMemo<ClientSummary[]>(() => {
    if (!snap) return [];
    const map = new Map<string, Job[]>();
    snap.jobs.forEach((j) => map.set(j.client, [...(map.get(j.client) ?? []), j]));
    return [...map.entries()]
      .map(([name, jobs]) => ({
        name,
        jobs: jobs.sort((a, b) => b.date.localeCompare(a.date)),
        paid: jobs.filter((j) => j.status === "done").reduce((s, j) => s + toKRW(j), 0),
        unpaid: jobs.filter((j) => j.status === "unpaid").reduce((s, j) => s + toKRW(j), 0),
        lastDate: jobs.reduce((m, j) => (j.date > m ? j.date : m), ""),
      }))
      .sort((a, b) => b.paid - a.paid);
  }, [snap]);

  if (!snap) return <Loading />;
  if (clients.length === 0) {
    return (
      <>
        <PageHeader title="클라이언트" />
        <EmptyState title="아직 클라이언트가 없습니다" description="일감을 등록하면 클라이언트별로 모아서 보여드려요." cta={{ href: "/jobs/new/", label: "일감 등록하기" }} />
      </>
    );
  }

  const active = clients.find((c) => c.name === selected) ?? null;
  const select = (name: string) => router.replace(`/clients/?name=${encodeURIComponent(name)}`, { scroll: false });

  return (
    <>
      <PageHeader title="클라이언트" description="클라이언트를 선택하면 작업 히스토리를 볼 수 있습니다." />
      <ErrorBanner message={snap.error} />
      <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ul className="space-y-2">
          {clients.map((c) => (
            <li key={c.name}>
              <button
                onClick={() => select(c.name)}
                aria-pressed={active?.name === c.name}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  active?.name === c.name ? "border-brand bg-brand-soft" : "border-line bg-surface hover:bg-subtle"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-ink">{c.name}</span>
                  <span className="shrink-0 text-xs text-muted">{c.jobs.length}건</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 text-sm">
                  <span className="tabular-nums text-ink">{formatKRW(c.paid)}</span>
                  {c.unpaid > 0 && <span className="tabular-nums text-amber-700 dark:text-amber-400">미수금 {formatKRW(c.unpaid)}</span>}
                </div>
              </button>
            </li>
          ))}
        </ul>

        <div>
          {active ? (
            <Card>
              <h2 className="text-lg font-bold text-ink">{active.name}</h2>
              <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-muted">총 작업</dt>
                  <dd className="font-semibold tabular-nums text-ink">{active.jobs.length}건</dd>
                </div>
                <div>
                  <dt className="text-muted">받은 금액</dt>
                  <dd className="font-semibold tabular-nums text-ink">{formatKRW(active.paid)}</dd>
                </div>
                <div>
                  <dt className="text-muted">미수금</dt>
                  <dd className="font-semibold tabular-nums text-ink">{formatKRW(active.unpaid)}</dd>
                </div>
              </dl>
              <h3 className="mb-2 mt-6 text-sm font-semibold text-muted">작업 히스토리</h3>
              <ol className="relative space-y-4 border-l border-line pl-5">
                {active.jobs.map((j) => (
                  <li key={j.id} className="relative">
                    <span aria-hidden className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-brand" />
                    <p className="text-xs text-muted">{formatDate(j.date)}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link href={`/jobs/edit/?id=${encodeURIComponent(j.id)}`} className="font-medium text-ink hover:text-brand">
                        {j.title}
                      </Link>
                      <span className="text-sm tabular-nums text-ink">{formatKRW(toKRW(j))}</span>
                    </div>
                    <div className="mt-1"><StatusBadge status={j.status} /></div>
                  </li>
                ))}
              </ol>
            </Card>
          ) : (
            <div className="grid h-full min-h-40 place-items-center rounded-2xl border border-dashed border-line text-sm text-muted">
              왼쪽에서 클라이언트를 선택하세요.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
