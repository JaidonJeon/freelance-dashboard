import type { JobInput } from "./types";

/** 처음 방문한 사용자가 화면을 바로 체험해볼 수 있는 예시 데이터 */
export function sampleJobs(today = new Date()): JobInput[] {
  const d = (monthsAgo: number, day: number) => {
    const date = new Date(today.getFullYear(), today.getMonth() - monthsAgo, day);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}-${String(day).padStart(2, "0")}`;
  };
  return [
    { title: "브랜드 랜딩페이지 디자인", client: "온새미로 카페", amount: 1_800_000, currency: "KRW", rateToKRW: 1, status: "done", date: d(5, 12), memo: "" },
    { title: "상세페이지 리뉴얼", client: "바른식품", amount: 900_000, currency: "KRW", rateToKRW: 1, status: "done", date: d(4, 3), memo: "" },
    { title: "Logo design", client: "Nordic Studio", amount: 1_200, currency: "USD", rateToKRW: 1_380, status: "done", date: d(4, 25), memo: "PayPal 입금" },
    { title: "인스타그램 카드뉴스 10건", client: "온새미로 카페", amount: 500_000, currency: "KRW", rateToKRW: 1, status: "done", date: d(3, 18), memo: "" },
    { title: "앱 아이콘 세트", client: "Nordic Studio", amount: 800, currency: "USD", rateToKRW: 1_390, status: "done", date: d(2, 9), memo: "" },
    { title: "회사 소개서 PPT", client: "하늘건설", amount: 2_500_000, currency: "KRW", rateToKRW: 1, status: "done", date: d(1, 20), memo: "" },
    { title: "메뉴판 디자인", client: "온새미로 카페", amount: 350_000, currency: "KRW", rateToKRW: 1, status: "unpaid", date: d(1, 28), memo: "세금계산서 발행 완료, 입금 대기" },
    { title: "Webtoon cover art", client: "Tokyo Pixel", amount: 120_000, currency: "JPY", rateToKRW: 9.2, status: "unpaid", date: d(0, 5), memo: "" },
    { title: "쇼핑몰 배너 6종", client: "바른식품", amount: 600_000, currency: "KRW", rateToKRW: 1, status: "in_progress", date: d(0, 26), memo: "1차 시안 전달" },
  ];
}
