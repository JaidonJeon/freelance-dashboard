"use client";
// 월별 수입 막대 차트 (단일 시리즈 → 범례 없음, 호버 툴팁 + 표 보기 제공)
import { useEffect, useRef, useState } from "react";
import { formatKRW, formatShortKRW } from "@/lib/format";

export type MonthDatum = { month: string; total: number; count: number };

const PAD = { top: 16, right: 8, bottom: 28, left: 48 };

function niceMax(v: number) {
  if (v <= 0) return 100_000;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * exp;
}

function monthLabel(m: string) {
  return `${Number(m.slice(5, 7))}월`;
}

export function IncomeChart({ data }: { data: MonthDatum[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  // 컨테이너 실제 폭에 맞춰 그려서 모바일에서도 글자가 작아지지 않게 한다
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [showTable]);
  const H = W < 480 ? 200 : 240;

  const max = niceMax(Math.max(...data.map((d) => d.total)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / data.length;
  const barW = Math.min(36, slot * 0.6);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const hasData = data.some((d) => d.total > 0);

  return (
    <div className="viz-root">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-ink">월별 수입 <span className="text-sm font-normal text-muted">(완료 기준, 최근 {data.length}개월)</span></h2>
        <button onClick={() => setShowTable((s) => !s)} className="rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-subtle hover:text-ink">
          {showTable ? "차트 보기" : "표로 보기"}
        </button>
      </div>

      {showTable ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="py-2 font-medium">월</th>
              <th className="py-2 text-right font-medium">건수</th>
              <th className="py-2 text-right font-medium">수입</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.month} className="border-b border-line/60">
                <td className="py-2 text-ink">{d.month.replace("-", ".")}</td>
                <td className="py-2 text-right tabular-nums text-ink">{d.count}</td>
                <td className="py-2 text-right tabular-nums text-ink">{formatKRW(d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative" ref={boxRef}>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="월별 수입 막대 차트">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={t === 0 ? 1 : 0.5} />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                  {formatShortKRW(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = PAD.left + slot * i + slot / 2;
              const h = Math.max(0, y(0) - y(d.total));
              const r = Math.min(4, h);
              const x0 = cx - barW / 2;
              const top = y(d.total);
              // 위쪽 모서리만 둥근 막대 (기준선에 붙어 있음)
              const path = h > 0
                ? `M${x0},${y(0)} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + barW - r} Q${x0 + barW},${top} ${x0 + barW},${top + r} V${y(0)} Z`
                : "";
              return (
                <g key={d.month}>
                  {path && <path d={path} className={`bar ${hover === i ? "opacity-100" : hover === null ? "opacity-100" : "opacity-50"}`} />}
                  <text x={cx} y={H - 8} textAnchor="middle" className="fill-muted text-[11px]">
                    {W < 420 ? monthLabel(d.month).replace("월", "") : monthLabel(d.month)}
                  </text>
                  {/* 막대보다 넓은 호버 영역 */}
                  <rect
                    x={PAD.left + slot * i}
                    y={PAD.top}
                    width={slot}
                    height={innerH}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${d.month} ${formatKRW(d.total)}`}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    className="cursor-default outline-none"
                  />
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-md"
              style={{
                left: `${((PAD.left + slot * hover + slot / 2) / W) * 100}%`,
                top: `${(Math.max(PAD.top, y(data[hover].total) - 52) / H) * 100}%`,
              }}
            >
              <div className="text-muted">{data[hover].month.replace("-", "년 ")}월</div>
              <div className="font-semibold tabular-nums text-ink">{formatKRW(data[hover].total)}</div>
              <div className="text-muted">{data[hover].count}건</div>
            </div>
          )}
          {!hasData && (
            <p className="absolute inset-0 grid place-items-center text-sm text-muted">완료된 일감이 생기면 여기에 수입이 표시됩니다.</p>
          )}
        </div>
      )}
    </div>
  );
}
