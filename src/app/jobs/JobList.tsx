"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { showToast } from "@/components/Toast";
import { Card, EmptyState, ErrorBanner, Loading, PageHeader } from "@/components/ui";
import { formatDate, formatKRW, formatMoney, toKRW } from "@/lib/format";
import { jobStore, useJobs } from "@/lib/store";
import { STATUS_LABEL, STATUS_ORDER, type Job, type JobStatus } from "@/lib/types";

type Filter = "all" | JobStatus;

export function JobList() {
  const snap = useJobs();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, in_progress: 0, unpaid: 0, done: 0 };
    snap?.jobs.forEach((j) => {
      c.all++;
      c[j.status]++;
    });
    return c;
  }, [snap]);

  const visible = useMemo(() => {
    if (!snap) return [];
    const q = query.trim().toLowerCase();
    return snap.jobs
      .filter((j) => filter === "all" || j.status === filter)
      .filter((j) => !q || j.title.toLowerCase().includes(q) || j.client.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [snap, filter, query]);

  if (!snap) return <Loading />;

  function remove(job: Job) {
    jobStore.remove(job.id);
    showToast(`"${job.title}"을(를) 삭제했습니다.`, { label: "되돌리기", onClick: () => jobStore.restore(job) });
  }

  function changeStatus(job: Job, status: JobStatus) {
    jobStore.update(job.id, { status });
    showToast(`상태를 '${STATUS_LABEL[status]}'(으)로 바꿨습니다.`);
  }

  return (
    <>
      <PageHeader
        title="일감"
        description="상태를 바로 바꾸고, 클라이언트나 이름으로 검색할 수 있습니다."
        action={
          <Link href="/jobs/new/" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong">
            + 일감 등록
          </Link>
        }
      />
      <ErrorBanner message={snap.error} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-subtle p-1" role="tablist">
          {(["all", ...STATUS_ORDER] as Filter[]).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                filter === f ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {f === "all" ? "전체" : STATUS_LABEL[f]} <span className="tabular-nums text-muted">{counts[f]}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="일감·클라이언트 검색"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 sm:w-60"
        />
      </div>

      {snap.jobs.length === 0 ? (
        <EmptyState title="등록된 일감이 없습니다" description="첫 일감을 등록해 보세요." cta={{ href: "/jobs/new/", label: "일감 등록하기" }} />
      ) : visible.length === 0 ? (
        <EmptyState title="조건에 맞는 일감이 없습니다" description="필터나 검색어를 바꿔 보세요." />
      ) : (
        <ul className="space-y-3">
          {visible.map((job) => (
            <li key={job.id}>
              <Card className="p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={job.status} />
                      <h3 className="truncate font-semibold text-ink">{job.title}</h3>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      <Link href={`/clients/?name=${encodeURIComponent(job.client)}`} className="hover:text-brand hover:underline">
                        {job.client}
                      </Link>
                      {" · "}
                      {formatDate(job.date)}
                    </p>
                    {job.memo && <p className="mt-1 line-clamp-2 text-sm text-muted">{job.memo}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                    <div className="text-left sm:text-right">
                      <p className="font-bold tabular-nums text-ink">{formatKRW(toKRW(job))}</p>
                      {job.currency !== "KRW" && <p className="text-xs tabular-nums text-muted">{formatMoney(job.amount, job.currency)}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      <label className="sr-only" htmlFor={`status-${job.id}`}>상태 변경</label>
                      <select
                        id={`status-${job.id}`}
                        value={job.status}
                        onChange={(e) => changeStatus(job, e.target.value as JobStatus)}
                        className="rounded-lg border border-line bg-surface px-2 py-1 text-sm text-ink"
                      >
                        {STATUS_ORDER.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </option>
                        ))}
                      </select>
                      <Link href={`/jobs/edit/?id=${encodeURIComponent(job.id)}`} className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-subtle hover:text-ink">
                        수정
                      </Link>
                      <button onClick={() => remove(job)} className="rounded-lg px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950">
                        삭제
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
