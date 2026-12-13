import { describe, it, expect } from "vitest";
import { specBenchmark } from "./benchmark";
import type { Robot } from "./types";

function robot(p: Partial<Robot> & Pick<Robot, "id" | "name">): Robot {
  return {
    manufacturer: "M",
    country: "US",
    category: "general",
    status: "concept",
    description: "",
    images: [],
    sources: [],
    ...p,
  };
}

const data: Robot[] = [
  robot({ id: "1", name: "A", height: 100, weight: 40, dof: 20 }),
  robot({ id: "2", name: "B", height: 200, weight: 60, dof: 30 }),
  robot({ id: "3", name: "C", height: 180 }), // weight/dof 없음
];

describe("specBenchmark", () => {
  it("중앙값과 상대 비율(%)을 계산한다", () => {
    // height 표본: [100, 180, 200] → 중앙값 180
    const b = specBenchmark(data, "height", 200);
    expect(b).not.toBeNull();
    expect(b!.median).toBe(180);
    expect(b!.above).toBe(true);
    // (200-180)/180 = 11.1% → 반올림 11
    expect(b!.deltaPct).toBe(11);
  });

  it("중앙값보다 작으면 above=false 이고 delta 는 음수", () => {
    const b = specBenchmark(data, "height", 90);
    expect(b!.above).toBe(false);
    expect(b!.deltaPct).toBe(Math.round(((90 - 180) / 180) * 100)); // -50
  });

  it("값이 중앙값과 같으면 above=true, delta 0", () => {
    const b = specBenchmark(data, "height", 180);
    expect(b!.above).toBe(true);
    expect(b!.deltaPct).toBe(0);
  });

  it("값이 없으면(undefined) null 을 반환한다", () => {
    expect(specBenchmark(data, "weight", undefined)).toBeNull();
  });

  it("표본이 하나도 없으면 null 을 반환한다", () => {
    const noDof: Robot[] = [robot({ id: "x", name: "X" })];
    expect(specBenchmark(noDof, "dof", 25)).toBeNull();
  });

  it("값이 있는 로봇만 표본에 넣는다(결측 무시)", () => {
    // weight 표본: [40, 60] → 중앙값 50
    const b = specBenchmark(data, "weight", 60);
    expect(b!.median).toBe(50);
  });
});
