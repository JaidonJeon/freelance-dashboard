import type { Metadata } from "next";
import { JobList } from "./JobList";

export const metadata: Metadata = { title: "일감 목록", description: "등록한 일감을 상태별로 보고 관리합니다." };

export default function Page() {
  return <JobList />;
}
