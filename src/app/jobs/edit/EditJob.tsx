"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { JobForm } from "@/components/JobForm";
import { showToast } from "@/components/Toast";
import { Card, EmptyState, Loading, PageHeader } from "@/components/ui";
import { jobStore, useJobs } from "@/lib/store";

export function EditJob() {
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const snap = useJobs();
  if (!snap) return <Loading />;

  const job = snap.jobs.find((j) => j.id === id);
  if (!job) {
    return <EmptyState title="일감을 찾을 수 없습니다" description="삭제되었거나 다른 브라우저에서 만든 일감일 수 있어요." cta={{ href: "/jobs/", label: "일감 목록으로" }} />;
  }
  const clients = [...new Set(snap.jobs.map((j) => j.client))].sort();
  const initial = { title: job.title, client: job.client, amount: job.amount, currency: job.currency, rateToKRW: job.rateToKRW, status: job.status, date: job.date, memo: job.memo };

  return (
    <>
      <PageHeader title="일감 수정" description={job.title} />
      <Card className="max-w-2xl">
        <JobForm
          key={job.id}
          initial={initial}
          submitLabel="저장하기"
          clientSuggestions={clients}
          onCancel={() => router.back()}
          onSubmit={(input) => {
            jobStore.update(job.id, input);
            showToast("변경 내용을 저장했습니다.");
            router.push("/jobs/");
          }}
        />
      </Card>
    </>
  );
}
