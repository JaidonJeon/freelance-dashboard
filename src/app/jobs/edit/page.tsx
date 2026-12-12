import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { EditJob } from "./EditJob";

export const metadata: Metadata = { title: "일감 수정", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <EditJob />
    </Suspense>
  );
}
