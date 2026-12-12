# 프리랜서 일감 대시보드

프리랜서를 위한 일감·수입 관리 웹앱입니다. 『뚝딱 바이브코딩 가이드』의 실습 예제("프리랜서 일감 관리 대시보드")를 과제로 구현했습니다.

**배포 주소:** https://jaidonjeon.github.io/freelance-dashboard/

## 주요 기능

| 기능 | 설명 |
| --- | --- |
| 일감 등록·수정·삭제 | 이름, 클라이언트, 금액, 통화, 마감일, 메모. 삭제는 되돌리기 가능 |
| 상태 관리 | 진행중 / 미수금 / 완료를 목록에서 바로 변경, 상태별 필터와 검색 |
| 월별 수입 차트 | 최근 6개월 완료 일감 수입을 막대 차트로 표시 (호버 툴팁, 표로 보기) |
| 클라이언트별 히스토리 | 클라이언트별 받은 금액, 미수금, 작업 타임라인 |
| 외화 일감 환산 | Frankfurter 환율 API로 USD·EUR·JPY 최신 환율을 불러와 원화 환산 (실패 시 직접 입력) |
| 백업·복원 | JSON 파일로 내보내기/가져오기, 예시 데이터, 전체 삭제 |

데이터는 서버 없이 **브라우저 localStorage에만 저장**됩니다. 다른 기기와 공유되지 않으니 설정 화면에서 가끔 백업하세요.

## 가이드 장별 적용 내용

- **5장 CLAUDE.md** — 프로젝트 개요·스택·명령어·규칙을 [`CLAUDE.md`](CLAUDE.md)에 정리
- **6장 설계/MVP** — 핵심 기능 3가지(일감·상태 관리, 월별 수입 차트, 클라이언트 히스토리)
- **7장 초기화와 Git** — Next.js + TypeScript + Tailwind, `.gitignore`에 `.env*` 포함
- **8장 핵심 기능** — 일감 CRUD (Supabase 대신 localStorage: GitHub Pages는 정적 호스팅이라 서버가 없음)
- **9장 외부 API** — 키가 필요 없는 Frankfurter 환율 API (브라우저에서 호출해도 노출될 비밀값 없음)
- **10장 에러 처리** — API 타임아웃·네트워크 오류 메시지, 손상된 저장 데이터 감지, 폼 검증
- **11장 UI/UX** — 카드형 목록, 빈 상태 안내, 등록 후 목록 이동, 토스트·되돌리기, 모바일·다크 모드
- **12장 보안 점검** — 비밀값 없음, 입력·백업 파일 검증(크기 제한), `dangerouslySetInnerHTML` 미사용, `npm audit` 0건
- **13장 배포** — Vercel 대신 GitHub Pages + GitHub Actions 자동 배포
- **14장 SEO** — 타이틀 템플릿, 메타 디스크립션, Open Graph/Twitter 카드, `sitemap.xml`, `robots.txt`

## 로컬 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # out/ 폴더에 정적 사이트 생성
```

## 배포

`main` 브랜치에 push하면 GitHub Actions가 빌드해서 GitHub Pages에 자동 배포합니다 (`.github/workflows/deploy.yml`).
