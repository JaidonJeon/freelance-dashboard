import type { Metadata } from "next";
import { NewJob } from "./NewJob";

export const metadata: Metadata = { title: "일감 등록", description: "새 일감을 등록합니다. 외화 일감은 최신 환율로 원화 환산됩니다." };

export default function Page() {
  return <NewJob />;
}
