import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { Clients } from "./Clients";

export const metadata: Metadata = { title: "클라이언트별 히스토리", description: "클라이언트별 누적 수입, 미수금, 작업 이력을 확인합니다." };

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Clients />
    </Suspense>
  );
}
