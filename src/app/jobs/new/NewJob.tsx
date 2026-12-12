"use client";
import { useRouter } from "next/navigation";
import { JobForm } from "@/components/JobForm";
import { showToast } from "@/components/Toast";
import { Card, Loading, PageHeader } from "@/components/ui";
import { todayISO } from "@/lib/format";
import { jobStore, useJobs } from "@/lib/store";

export function NewJob() {
  const router = useRouter();
  const snap = useJobs();
  if (!snap) return <Loading />;
  const clients = [...new Set(snap.jobs.map((j) => j.client))].sort();

  return (
    <>
      <PageHeader title="일감 등록" description="외화로 받는 일감은 최신 환율을 불러와 원화로 환산합니다." />
      <Card className="max-w-2xl">
        <JobForm
          initial={{ title: "", client: "", amount: 0, currency: "KRW", rateToKRW: 1, status: "in_progress", date: todayISO(), memo: "" }}
          submitLabel="등록하기"
          clientSuggestions={clients}
          onCancel={() => router.back()}
          onSubmit={(input) => {
            jobStore.add(input);
            showToast("일감을 등록했습니다.");
            router.push("/jobs/");
          }}
        />
      </Card>
    </>
  );
}
