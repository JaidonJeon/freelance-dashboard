# 프로젝트 개요

프리랜서 일감 관리 대시보드. 일감을 등록하고 상태(진행중/미수금/완료)를 관리하며,
월별 수입 차트와 클라이언트별 히스토리를 보여준다. 『뚝딱 바이브코딩 가이드』 실습 과제로 만들었다.

@AGENTS.md

## 기술 스택

- Frontend: Next.js 16 (App Router, `output: "export"` 정적 사이트), TypeScript, Tailwind CSS 4
- 데이터: 브라우저 localStorage (`src/lib/store.ts`) — 서버/DB 없음
- 외부 API: Frankfurter 환율 API (키 불필요, `src/lib/exchange.ts`)
- 배포: GitHub Pages (GitHub Actions `.github/workflows/deploy.yml`, main에 push하면 자동 배포)

## 명령어

- 개발 서버: `npm run dev` (http://localhost:3000)
- 빌드: `npm run build` → `out/` 폴더에 정적 파일 생성
- 린트: `npm run lint`
- GitHub Pages와 같은 경로로 빌드: `NEXT_PUBLIC_BASE_PATH=/freelance-dashboard npm run build`

## 구조

- `src/app/` 페이지: `/` 대시보드, `/jobs` 목록, `/jobs/new` 등록, `/jobs/edit?id=` 수정, `/clients?name=` 클라이언트, `/settings` 백업·복원
- `src/components/` 공통 UI (JobForm, IncomeChart, StatusBadge, Toast, Nav)
- `src/lib/` 타입, 저장소, 검증, 포맷, 환율 API

## 코딩 규칙

- 주석과 UI 문구는 한국어로 작성
- 외부 라이브러리 추가 전 반드시 먼저 물어볼 것 (차트도 SVG로 직접 그림)
- 정적 export라서 동적 라우트(`[id]`), 서버 API, 쿠키를 쓰지 않는다 → 쿼리스트링 + `useSearchParams` 사용
- 내부 링크는 `next/link`로 작성하고 끝에 `/`를 붙인다 (`trailingSlash: true`)
- 사용자 입력과 백업 파일은 `src/lib/validate.ts`로 검증한 뒤 저장한다
- API 키나 비밀값은 절대 커밋하지 않는다 (`.env*`는 .gitignore에 포함)
