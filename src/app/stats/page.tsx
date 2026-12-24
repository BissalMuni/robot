import { getTranslations } from "next-intl/server";
import { getAllRobots } from "@/lib/robots/store";
import Link from "next/link";
import {
  tally,
  decadeBucket,
  maxCount,
  statFilterHref,
  commercialShare,
  numericDistribution,
  statusByCategory,
  type Tally,
} from "@/lib/robots/stats";
import { StatBar } from "@/components/StatBar";
import { countryWithFlag } from "@/lib/robots/country";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "카탈로그 통계 | 휴머노이드 로봇",
  description:
    "수집된 휴머노이드 로봇 카탈로그를 국가·용도·상태·연대별로 집계해 한눈에 보여줍니다. 데이터가 늘어나면 통계도 자동으로 갱신됩니다.",
  path: "/stats",
});

// 한 집계 섹션(제목 + 막대 목록)을 렌더한다.
function StatSection({
  title,
  tallies,
  label,
  href,
}: {
  title: string;
  tallies: Tally[];
  label: (key: string) => string;
  // 선택: 집계 항목을 필터링된 카탈로그로 연결하는 URL. 없으면 정적 막대.
  href?: (key: string) => string;
}) {
  if (tallies.length === 0) return null;
  const max = maxCount(tallies);
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
        {title}
      </h2>
      <div className="flex flex-col gap-2">
        {tallies.map((t) => (
          <StatBar
            key={t.key}
            label={label(t.key)}
            count={t.count}
            max={max}
            href={href?.(t.key)}
          />
        ))}
      </div>
    </section>
  );
}

export default async function StatsPage() {
  const t = await getTranslations();
  const robots = await getAllRobots();

  const byCountry = tally(robots, (r) => r.country);
  const byManufacturer = tally(robots, (r) => r.manufacturer);
  const byCategory = tally(robots, (r) => r.category);
  const byStatus = tally(robots, (r) => r.status);
  const byDecade = tally(robots, (r) => decadeBucket(r.year));
  const share = commercialShare(robots);
  // 용도×상태 교차표 — 어느 세그먼트가 상용화됐는지(경쟁) vs 연구·컨셉(진입 여지).
  const catStatus = statusByCategory(robots);

  // 수치형 스펙 분포(값이 있는 로봇만) — 제품 설계 시 현존 휴머노이드 벤치마크용.
  const specStats = [
    { label: "키", unit: "cm", dist: numericDistribution(robots.map((r) => r.height)) },
    { label: "무게", unit: "kg", dist: numericDistribution(robots.map((r) => r.weight)) },
    { label: "자유도", unit: "DoF", dist: numericDistribution(robots.map((r) => r.dof)) },
  ].filter((s) => s.dist !== null);

  const decadeLabel = (key: string) => (key === "unknown" ? "미상" : key);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          카탈로그 통계
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          현재 카탈로그에 담긴 로봇{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            {robots.length}
          </strong>
          종을 국가·용도·상태·연대별로 집계했습니다. 데이터가 늘어나면 이 통계도
          자동으로 갱신됩니다.
        </p>
        {/* 시장 성숙도 한눈에: 지금 구매·배치 가능한(상용) 비중. 클릭 시 해당 목록으로. */}
        <Link
          href="/?status=commercial"
          className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70"
        >
          <span className="text-zinc-500 dark:text-zinc-400">지금 구매·배치 가능(상용)</span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            {share.commercial} / {share.total}종 ({share.pct}%)
          </span>
        </Link>
      </header>

      <div className="space-y-10">
        <StatSection
          title="국가별"
          tallies={byCountry}
          label={(k) => countryWithFlag(k)}
          href={(k) => statFilterHref("country", k)}
        />
        {/* 제조사별 — 시장 주요 플레이어 파악용. 제조사 전용 필터(?manufacturer=)로 정확히 연결한다. */}
        <StatSection
          title="제조사별"
          tallies={byManufacturer}
          label={(k) => k}
          href={(k) => statFilterHref("manufacturer", k)}
        />
        <StatSection
          title="용도별"
          tallies={byCategory}
          label={(k) => t(`category.${k}`)}
          href={(k) => statFilterHref("category", k)}
        />
        <StatSection
          title="상태별"
          tallies={byStatus}
          label={(k) => t(`status.${k}`)}
          href={(k) => statFilterHref("status", k)}
        />

        {/* 용도별 상용화 현황(용도×상태 교차표) — 상용 비중이 높은 세그먼트는 경쟁이,
            연구·컨셉이 많은 세그먼트는 진입 여지가 크다는 신호. 용도명은 해당 필터로 연결. */}
        {catStatus.length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
              용도별 상용화 현황
            </h2>
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <th scope="col" className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">용도</th>
                    <th scope="col" className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{t("status.commercial")}</th>
                    <th scope="col" className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">{t("status.research")}</th>
                    <th scope="col" className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">{t("status.concept")}</th>
                    <th scope="col" className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">합계</th>
                  </tr>
                </thead>
                <tbody>
                  {catStatus.map((row) => (
                    <tr key={row.category} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
                      <td className="px-4 py-2">
                        <Link
                          href={statFilterHref("category", row.category)}
                          className="text-zinc-700 underline-offset-2 hover:underline dark:text-zinc-300"
                        >
                          {t(`category.${row.category}`)}
                        </Link>
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-300">
                        {row.commercial || "·"}
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        {row.research || "·"}
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        {row.concept || "·"}
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
                        {row.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {/* 연대(decade)별 — 홈 카탈로그의 ?decade= 필터로 연결한다.
            단, 연도 미상("unknown")은 대응 필터 값이 없어 링크를 걸지 않는다. */}
        <StatSection
          title="연대별"
          tallies={byDecade}
          label={decadeLabel}
          href={(k) => (k === "unknown" ? "" : statFilterHref("decade", k))}
        />

        {/* 사양 분포 — 값이 공개된 로봇 기준 최소·중앙값·최대. 제품 스펙 벤치마크용. */}
        {specStats.length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
              사양 분포
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {specStats.map(({ label, unit, dist }) => (
                <div
                  key={label}
                  className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {label}
                    </h3>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      {dist!.count}종
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
                    <span className="text-zinc-400 dark:text-zinc-500">최소 </span>
                    {dist!.min}
                    <span className="mx-1 text-zinc-300 dark:text-zinc-600">·</span>
                    <span className="text-zinc-400 dark:text-zinc-500">중앙 </span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {dist!.median}
                    </span>
                    <span className="mx-1 text-zinc-300 dark:text-zinc-600">·</span>
                    <span className="text-zinc-400 dark:text-zinc-500">최대 </span>
                    {dist!.max}
                    <span className="ml-1 text-xs text-zinc-400 dark:text-zinc-500">
                      {unit}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
