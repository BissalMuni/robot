import { Suspense } from "react";
import Link from "next/link";
import {
  humanoidSpecs,
  statusLabel,
  countryMeta,
  type RobotStatus,
  type RobotCountry,
} from "@/data/compare";
import { sortSpecs } from "@/lib/compare";
import { pageMetadata } from "@/lib/seo";
import { CompareTableView } from "@/components/CompareTableView";
import { CompareCardView } from "@/components/CompareCardView";
import { ViewToggle } from "@/components/ViewToggle";
import { CompareControls } from "@/components/CompareControls";

export const metadata = pageMetadata({
  title: "스펙 비교 | 휴머노이드 로봇",
  description:
    "Tesla Optimus·Figure 02·Unitree H1 등 주요 휴머노이드 로봇 12종의 키·무게·자유도·속도·하중을 한눈에 비교합니다.",
  path: "/compare",
});

const VIEWS = [
  { key: "table", label: "표형" },
  { key: "card", label: "카드형" },
];

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string;
    status?: string;
    sort?: string;
    q?: string;
    country?: string;
  }>;
}) {
  const { view = "table", status, sort = "status", q, country } = await searchParams;

  // 유효한 국가 코드만 필터로 인정한다(알 수 없는 값은 무시 — 동작 보존).
  const activeCountry =
    country && country in countryMeta ? (country as RobotCountry) : undefined;

  // 이름·제조사 검색
  const searched = q
    ? humanoidSpecs.filter((s) => {
        const needle = q.toLowerCase();
        return (
          s.name.toLowerCase().includes(needle) ||
          s.maker.toLowerCase().includes(needle)
        );
      })
    : humanoidSpecs;

  // 상태 필터
  const byStatus = status ? searched.filter((s) => s.status === status) : searched;

  // 국가(지역) 필터 — 경쟁 구도를 지역별로 좁혀 보기 위함.
  const filtered = activeCountry
    ? byStatus.filter((s) => s.country === activeCountry)
    : byStatus;

  // 정렬
  const sorted = sortSpecs(filtered, sort);

  const counts = humanoidSpecs.reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] ?? 0) + 1;
    return acc;
  }, {});

  // 국가별 개수(많은 순 → 코드순). 칩 노출·정렬용.
  const countryCounts = humanoidSpecs.reduce<Record<string, number>>((acc, s) => {
    acc[s.country] = (acc[s.country] ?? 0) + 1;
    return acc;
  }, {});
  const countryKeys = (Object.keys(countryCounts) as RobotCountry[]).sort(
    (a, b) => countryCounts[b] - countryCounts[a] || a.localeCompare(b),
  );

  // 상태 필터 링크 — q·sort·view·country 보존
  const buildStatusHref = (s?: string) => {
    const params = new URLSearchParams();
    if (s) params.set("status", s);
    if (sort !== "status") params.set("sort", sort);
    if (q) params.set("q", q);
    if (view !== "table") params.set("view", view);
    if (activeCountry) params.set("country", activeCountry);
    const qs = params.toString();
    return `/compare${qs ? `?${qs}` : ""}`;
  };

  // 국가 필터 링크 — q·sort·view·status 보존
  const buildCountryHref = (c?: string) => {
    const params = new URLSearchParams();
    if (c) params.set("country", c);
    if (status) params.set("status", status);
    if (sort !== "status") params.set("sort", sort);
    if (q) params.set("q", q);
    if (view !== "table") params.set("view", view);
    const qs = params.toString();
    return `/compare${qs ? `?${qs}` : ""}`;
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
      <header className="mb-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">스펙 비교</h1>
            <p className="mt-2 max-w-2xl text-zinc-500 dark:text-zinc-400">
              주요 휴머노이드 로봇 {humanoidSpecs.length}종 — 키·무게·자유도·속도·하중·배터리를
              한눈에 비교합니다. 숫자 없음(—)은 미공개 스펙입니다.
            </p>
          </div>
          <Suspense fallback={null}>
            <ViewToggle views={VIEWS} />
          </Suspense>
        </div>
      </header>

      {/* 검색·정렬 컨트롤 */}
      <Suspense fallback={null}>
        <CompareControls />
      </Suspense>

      {/* 상태 필터 */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={buildStatusHref()}
          className={`rounded-full border px-3 py-1 text-sm transition-colors ${
            !status
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              : "border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
          }`}
        >
          전체 <span className="ml-1 text-xs text-zinc-500">{humanoidSpecs.length}</span>
        </Link>
        {(["production", "pilot", "prototype"] as RobotStatus[]).map((s) => {
          const { ko, color } = statusLabel[s];
          const active = status === s;
          return (
            <Link
              key={s}
              href={buildStatusHref(s)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                active
                  ? color
                  : "border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              {ko} <span className="ml-1 text-xs opacity-70">{counts[s] ?? 0}</span>
            </Link>
          );
        })}
      </div>

      {/* 국가(지역) 필터 — 경쟁 구도를 지역별로 비교. */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={buildCountryHref()}
          className={`rounded-full border px-3 py-1 text-sm transition-colors ${
            !activeCountry
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              : "border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
          }`}
        >
          전체 지역
        </Link>
        {countryKeys.map((c) => {
          const { flag, name } = countryMeta[c];
          const active = activeCountry === c;
          return (
            <Link
              key={c}
              href={buildCountryHref(c)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                active
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                  : "border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              {flag} {name} <span className="ml-1 text-xs opacity-70">{countryCounts[c]}</span>
            </Link>
          );
        })}
      </div>

      {/* 검색 결과 안내 */}
      {q && (
        <p role="status" aria-live="polite" className="mb-4 text-sm text-zinc-500">
          &ldquo;{q}&rdquo; 검색 결과: {sorted.length}건
        </p>
      )}

      {sorted.length === 0 ? (
        <p role="status" aria-live="polite" className="py-16 text-center text-zinc-500">
          해당하는 로봇이 없습니다.
        </p>
      ) : view === "card" ? (
        <CompareCardView specs={sorted} />
      ) : (
        <CompareTableView specs={sorted} />
      )}

      <p className="mt-8 text-xs text-zinc-500 dark:text-zinc-600">
        ※ 스펙은 각 제조사 공개 자료·발표 기준이며 최종 양산 스펙과 다를 수 있습니다.
      </p>
    </main>
  );
}
