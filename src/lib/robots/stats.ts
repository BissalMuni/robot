import type { Robot } from "./types";

// 그룹별 집계 한 줄.
export type Tally = { key: string; count: number };

// 시장 성숙도 지표: 전체 중 상용(commercial) 비중 (순수 함수).
// 창업자가 "지금 실제로 구매·배치 가능한 모델이 얼마나 되는가"를 한눈에 보도록 돕는다.
export function commercialShare(robots: Robot[]): {
  commercial: number;
  total: number;
  pct: number;
} {
  const total = robots.length;
  const commercial = robots.filter((r) => r.status === "commercial").length;
  const pct = total === 0 ? 0 : Math.round((commercial / total) * 100);
  return { commercial, total, pct };
}

// 주어진 셀렉터로 그룹별 개수를 세고, 많은 순 → 키 순으로 정렬해 반환한다 (순수 함수).
export function tally(robots: Robot[], select: (r: Robot) => string): Tally[] {
  const counts = new Map<string, number>();
  for (const robot of robots) {
    const key = select(robot);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

// 연도를 10년 단위 버킷 키로 변환한다. year 가 없으면 "unknown".
export function decadeBucket(year: number | undefined): string {
  if (year === undefined) return "unknown";
  return `${Math.floor(year / 10) * 10}s`;
}

// 집계 목록에서 가장 큰 count (막대 폭 정규화용). 비어 있으면 0.
export function maxCount(tallies: Tally[]): number {
  return tallies.reduce((m, t) => (t.count > m ? t.count : m), 0);
}

// 수치형 스펙(키·무게·자유도)의 분포 요약. 값이 있는 항목만 집계한다.
// 창업자가 "현존 휴머노이드의 전형적 크기·복잡도"를 벤치마크하도록 돕는다.
export type SpecDistribution = {
  count: number; // 값이 존재하는 로봇 수
  min: number;
  median: number;
  max: number;
};

// 선택적 수치 배열에서 최소/중앙값(짝수 개면 가운데 두 값 평균, 반올림)/최대를 구한다 (순수 함수).
// 유효한 숫자가 하나도 없으면 null.
export function numericDistribution(
  values: Array<number | undefined>,
): SpecDistribution | null {
  const nums = values
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (nums.length === 0) return null;
  const mid = Math.floor(nums.length / 2);
  const median =
    nums.length % 2 === 0 ? Math.round((nums[mid - 1] + nums[mid]) / 2) : nums[mid];
  return { count: nums.length, min: nums[0], median, max: nums[nums.length - 1] };
}

// 집계 한 줄을 홈 카탈로그의 해당 필터로 연결하는 URL 을 만든다.
// 홈(page.tsx)의 parseRobotFilters 가 읽는 쿼리키(country/category/status)와 1:1 로 맞춘다.
// key 는 공백·특수문자가 있는 국가명(예: "United States")일 수 있어 인코딩한다.
export function statFilterHref(
  param: "country" | "category" | "status" | "decade" | "manufacturer",
  key: string,
): string {
  return `/?${param}=${encodeURIComponent(key)}`;
}

// 집계 한 줄을 홈 카탈로그의 자유 텍스트 검색(?q=)으로 연결하는 URL 을 만든다.
// 제조사처럼 전용 필터 파라미터가 없는 차원에 쓴다(검색은 제조사도 매칭하므로 해당 제조사 로봇만 걸러진다).
export function statQueryHref(query: string): string {
  return `/?q=${encodeURIComponent(query)}`;
}

// 용도(category)별 상태(상용/연구/컨셉) 교차 집계 한 줄.
export type CategoryStatusRow = {
  category: string;
  commercial: number;
  research: number;
  concept: number;
  total: number;
};

// 용도별로 상태 분포를 교차 집계한다 (순수 함수). 총합 많은 순 → 용도명 순으로 정렬.
// 창업자가 "어느 용도 세그먼트가 이미 상용화됐고(경쟁 치열), 어디가 아직 연구·컨셉 단계인가(진입 여지)"를
// 한눈에 보도록 돕는다.
export function statusByCategory(robots: Robot[]): CategoryStatusRow[] {
  const map = new Map<string, CategoryStatusRow>();
  for (const r of robots) {
    const row =
      map.get(r.category) ??
      { category: r.category, commercial: 0, research: 0, concept: 0, total: 0 };
    if (r.status === "commercial") row.commercial += 1;
    else if (r.status === "research") row.research += 1;
    else if (r.status === "concept") row.concept += 1;
    row.total += 1;
    map.set(r.category, row);
  }
  return [...map.values()].sort(
    (a, b) => b.total - a.total || a.category.localeCompare(b.category),
  );
}
