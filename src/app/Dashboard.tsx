"use client";
import Link from "next/link";
import { useMemo } from "react";
import { IncomeChart, type MonthDatum } from "@/components/IncomeChart";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, ErrorBanner, Loading, PageHeader } from "@/components/ui";
import { formatDate, formatKRW, monthKey, toKRW, todayISO } from "@/lib/format";
import { sampleJobs } from "@/lib/sample";
import { jobStore, useJobs } from "@/lib/store";
import { showToast } from "@/components/Toast";

const MONTHS = 6;

function recentMonths(n: number): string[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "warn" }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`mt-1 text-lg font-bold tabular-nums sm:text-2xl ${tone === "warn" ? "text-amber-700 dark:text-amber-400" : "text-ink"}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </Card>
  );
}

export function Dashboard() {
  const snap = useJobs();

  const stats = useMemo(() => {
    if (!snap) return null;
    const jobs = snap.jobs;
    const thisMonth = monthKey(todayISO());
    const done = jobs.filter((j) => j.status === "done");
    const unpaid = jobs.filter((j) => j.status === "unpaid");
    const inProgress = jobs.filter((j) => j.status === "in_progress");
    const months: MonthDatum[] = recentMonths(MONTHS).map((m) => {
      const inMonth = done.filter((j) => monthKey(j.date) === m);
      return { month: m, total: inMonth.reduce((s, j) => s + toKRW(j), 0), count: inMonth.length };
    });
    return {
      thisMonth: done.filter((j) => monthKey(j.date) === thisMonth).reduce((s, j) => s + toKRW(j), 0),
      total: done.reduce((s, j) => s + toKRW(j), 0),
      unpaidSum: unpaid.reduce((s, j) => s + toKRW(j), 0),
      unpaidCount: unpaid.length,
      inProgress: [...inProgress].sort((a, b) => a.date.localeCompare(b.date)),
      unpaid,
      months,
      count: jobs.length,
    };
  }, [snap]);

  if (!snap || !stats) return <Loading />;

  if (stats.count === 0) {
    return (
      <>
        <PageHeader title="대시보드" description="일감과 수입을 한눈에 확인하세요." />
        <ErrorBanner message={snap.error} />
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <p className="text-lg font-semibold text-ink">아직 등록된 일감이 없습니다</p>
          <p className="mt-1 text-sm text-muted">첫 일감을 등록하거나, 예시 데이터로 먼저 둘러보세요.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/jobs/new/" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong">
              첫 일감 등록하기
            </Link>
            <button
              onClick={() => {
                sampleJobs().reverse().forEach((j) => jobStore.add(j));
                showToast("예시 데이터를 불러왔습니다. 설정에서 언제든 지울 수 있어요.");
              }}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              예시 데이터로 둘러보기
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="대시보드" description="일감과 수입을 한눈에 확인하세요." />
      <ErrorBanner message={snap.error} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="이번 달 수입" value={formatKRW(stats.thisMonth)} />
        <Stat label="누적 수입" value={formatKRW(stats.total)} />
        <Stat label="미수금" value={formatKRW(stats.unpaidSum)} sub={`${stats.unpaidCount}건`} tone={stats.unpaidSum > 0 ? "warn" : undefined} />
        <Stat label="진행중" value={`${stats.inProgress.length}건`} />
      </div>

      <Card className="mt-6">
        <IncomeChart data={stats.months} />
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold text-ink">마감 임박 · 진행중</h2>
          <JobMiniList jobs={stats.inProgress.slice(0, 5)} empty="진행중인 일감이 없습니다." />
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold text-ink">받아야 할 돈 · 미수금</h2>
          <JobMiniList jobs={stats.unpaid.slice(0, 5)} empty="미수금이 없습니다. 👏" />
        </Card>
      </div>
    </>
  );
}

function JobMiniList({ jobs, empty }: { jobs: ReturnType<typeof jobStore.get>[]; empty: string }) {
  if (jobs.length === 0) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {jobs.map((j) =>
        j ? (
          <li key={j.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <Link href={`/jobs/edit/?id=${encodeURIComponent(j.id)}`} className="block truncate text-sm font-medium text-ink hover:text-brand">
                {j.title}
              </Link>
              <p className="text-xs text-muted">
                {j.client} · {formatDate(j.date)}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums text-ink">{formatKRW(toKRW(j))}</span>
              <StatusBadge status={j.status} />
            </div>
          </li>
        ) : null,
      )}
    </ul>
  );
}
