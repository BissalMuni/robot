import type { Robot } from "./types";
import { numericDistribution } from "./stats";

// 벤치마크 대상이 되는 수치형 사양 필드.
export type SpecField = "height" | "weight" | "dof";

export type SpecBenchmark = {
  median: number; // 값이 공개된 카탈로그 로봇들의 중앙값
  // 이 로봇 값이 중앙값 대비 몇 % 높/낮은지(정수 %). 중앙값이 0이면 null.
  deltaPct: number | null;
  above: boolean; // value >= median
};

// 특정 사양 필드에 대해 "이 로봇 값 vs 카탈로그 중앙값"을 계산한다 (순수 함수).
// 창업자가 자사 제품 스펙을 현존 휴머노이드 분포와 비교·벤치마크하도록 돕는다.
// value 가 유효 숫자가 아니거나, 카탈로그에 값이 있는 표본이 없으면 null.
export function specBenchmark(
  robots: Robot[],
  field: SpecField,
  value: number | undefined,
): SpecBenchmark | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const dist = numericDistribution(robots.map((r) => r[field]));
  if (dist === null) return null;
  const { median } = dist;
  const deltaPct =
    median > 0 ? Math.round(((value - median) / median) * 100) : null;
  return { median, deltaPct, above: value >= median };
}
