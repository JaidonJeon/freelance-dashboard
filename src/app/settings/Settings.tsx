"use client";
import { useRef, useState } from "react";
import { showToast } from "@/components/Toast";
import { Card, ErrorBanner, Loading, PageHeader } from "@/components/ui";
import { todayISO } from "@/lib/format";
import { sampleJobs } from "@/lib/sample";
import { jobStore, useJobs } from "@/lib/store";
import { isJob } from "@/lib/validate";

const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function Settings() {
  const snap = useJobs();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!snap) return <Loading />;

  function exportJson() {
    const blob = new Blob([JSON.stringify(snap!.jobs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `freelance-jobs-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("백업 파일을 내려받았습니다.");
  }

  async function importJson(file: File) {
    setImportError(null);
    if (file.size > MAX_FILE_BYTES) return setImportError("파일이 너무 큽니다 (최대 2MB).");
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) throw new Error();
      const jobs = parsed.filter(isJob);
      if (jobs.length === 0) return setImportError("불러올 수 있는 일감이 없습니다. 이 앱에서 내보낸 파일인지 확인해 주세요.");
      const before = snap!.jobs;
      jobStore.replaceAll(jobs);
      const skipped = parsed.length - jobs.length;
      showToast(`일감 ${jobs.length}건을 복원했습니다${skipped ? ` (손상된 ${skipped}건 제외)` : ""}.`, {
        label: "되돌리기",
        onClick: () => jobStore.replaceAll(before),
      });
    } catch {
      setImportError("JSON 파일을 읽지 못했습니다. 파일 내용을 확인해 주세요.");
    }
  }

  return (
    <>
      <PageHeader title="설정" description="데이터는 서버가 아닌 이 브라우저(localStorage)에만 저장됩니다." />
      <div className="max-w-2xl space-y-4">
        <Card>
          <h2 className="font-semibold text-ink">백업 / 복원</h2>
          <p className="mt-1 text-sm text-muted">브라우저 데이터를 지우면 일감도 사라집니다. 가끔 백업 파일을 내려받아 두세요.</p>
          <ErrorBanner message={importError} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={exportJson} disabled={snap.jobs.length === 0} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
              백업 파일 내려받기 ({snap.jobs.length}건)
            </button>
            <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-subtle">
              백업 파일로 복원
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importJson(f);
                e.target.value = "";
              }}
            />
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-ink">예시 데이터</h2>
          <p className="mt-1 text-sm text-muted">화면을 체험해볼 수 있도록 예시 일감 9건을 추가합니다.</p>
          <button
            onClick={() => {
              sampleJobs().reverse().forEach((j) => jobStore.add(j));
              showToast("예시 데이터를 추가했습니다.");
            }}
            className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            예시 데이터 추가
          </button>
        </Card>

        <Card className="border-red-200 dark:border-red-900">
          <h2 className="font-semibold text-red-700 dark:text-red-400">전체 삭제</h2>
          <p className="mt-1 text-sm text-muted">모든 일감을 지웁니다. 삭제 직후에는 되돌리기를 누를 수 있습니다.</p>
          {confirmReset ? (
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  const before = snap.jobs;
                  jobStore.replaceAll([]);
                  setConfirmReset(false);
                  showToast("모든 일감을 삭제했습니다.", { label: "되돌리기", onClick: () => jobStore.replaceAll(before) });
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                정말 삭제
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-subtle">
                취소
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              disabled={snap.jobs.length === 0}
              className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
            >
              전체 삭제
            </button>
          )}
        </Card>
      </div>
    </>
  );
}
