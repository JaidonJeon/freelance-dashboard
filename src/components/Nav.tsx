"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "대시보드" },
  { href: "/jobs/", label: "일감" },
  { href: "/clients/", label: "클라이언트" },
  { href: "/settings/", label: "설정" },
];

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-ink">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">₩</span>
          <span className="hidden sm:inline">프리랜서 일감 대시보드</span>
        </Link>
        <nav className="flex items-center gap-0.5 overflow-x-auto text-sm sm:gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-2.5 py-2 font-medium sm:px-3 transition-colors ${
                isActive(l.href) ? "bg-brand-soft text-brand-strong" : "text-muted hover:bg-subtle hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/jobs/new/"
            aria-label="일감 등록"
            className="ml-1 whitespace-nowrap rounded-lg bg-brand px-3 py-2 font-semibold text-white hover:bg-brand-strong"
          >
            +<span className="hidden sm:inline"> 등록</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
