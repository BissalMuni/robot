import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import {
  companyFundings,
  sortByValuation,
  fundingForRobot,
  fundingSummary,
  type CompanyFunding,
} from "./funding";

// 카탈로그(seed + collected)의 로봇 id 집합. robotId 참조 무결성 검증용.
function catalogIds(): Set<string> {
  const ids = new Set<string>();
  for (const file of ["data/robots.seed.json", "data/robots.collected.json"]) {
    try {
      const list = JSON.parse(readFileSync(file, "utf-8")) as { id: string }[];
      for (const r of list) ids.add(r.id);
    } catch {
      // collected 는 선택적 — 없으면 건너뛴다.
    }
  }
  return ids;
}

describe("funding 데이터 정합성", () => {
  it("id 는 중복이 없다", () => {
    const ids = companyFundings.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("핵심 문자열 필드는 비어 있지 않다", () => {
    for (const e of companyFundings) {
      for (const key of ["company", "country", "totalRaisedLabel", "valuationLabel", "latestRound", "summary"] as const) {
        expect(e[key].trim().length, `${e.id}.${key}`).toBeGreaterThan(0);
      }
      expect(e.leadInvestors.length, `${e.id}.leadInvestors`).toBeGreaterThan(0);
      expect(e.leadInvestors.every((v) => v.trim().length > 0), e.id).toBe(true);
    }
  });

  it("valuationUsdB 는 있으면 양수여야 한다", () => {
    for (const e of companyFundings) {
      if (e.valuationUsdB !== undefined) {
        expect(e.valuationUsdB, e.id).toBeGreaterThan(0);
      }
    }
  });

  it("모든 항목은 최소 1개의 유효한(http) 출처를 가지며, 하나 이상은 verified 다", () => {
    for (const e of companyFundings) {
      expect(e.sources.length, e.id).toBeGreaterThan(0);
      for (const s of e.sources) {
        expect(() => new URL(s.url), `${e.id} url`).not.toThrow();
        expect(s.url.startsWith("http"), `${e.id} url`).toBe(true);
        expect(typeof s.verified).toBe("boolean");
      }
      expect(e.sources.some((s) => s.verified), e.id).toBe(true);
    }
  });

  it("robotId 는 카탈로그에 실제 존재하는 로봇을 가리킨다(상세 링크 무결성)", () => {
    const ids = catalogIds();
    for (const e of companyFundings) {
      if (e.robotId) expect(ids.has(e.robotId), `${e.id} → ${e.robotId}`).toBe(true);
    }
  });
});

describe("fundingForRobot", () => {
  it("robotId 로 투자 항목을 찾는다", () => {
    expect(fundingForRobot("figure-03")?.id).toBe("figure-ai");
    expect(fundingForRobot("neo")?.id).toBe("1x-technologies");
  });

  it("투자 정보가 없는 로봇 id 는 undefined", () => {
    expect(fundingForRobot("does-not-exist")).toBeUndefined();
  });
});

describe("sortByValuation", () => {
  it("밸류에이션 내림차순으로 정렬한다", () => {
    const sorted = sortByValuation();
    const vals = sorted.map((e) => e.valuationUsdB ?? -Infinity);
    for (let i = 1; i < vals.length; i++) {
      expect(vals[i - 1]).toBeGreaterThanOrEqual(vals[i]);
    }
    // 입력을 변형하지 않는다(순수 함수).
    expect(sortByValuation(companyFundings)).not.toBe(companyFundings);
  });

  it("valuationUsdB 가 없는 항목은 뒤로 가고, 동점은 회사명순", () => {
    const base = companyFundings[0];
    const input = [
      { ...base, id: "z", company: "Zeta", valuationUsdB: undefined },
      { ...base, id: "a", company: "Alpha", valuationUsdB: 10 },
      { ...base, id: "b", company: "Beta", valuationUsdB: 10 },
    ];
    const order = sortByValuation(input).map((e) => e.company);
    expect(order).toEqual(["Alpha", "Beta", "Zeta"]);
  });
});

describe("fundingSummary", () => {
  const base = companyFundings[0];
  const mk = (p: Partial<CompanyFunding> & Pick<CompanyFunding, "id">) =>
    ({ ...base, company: p.id, ...p }) as CompanyFunding;

  it("기업 수·합산 밸류·공개 수를 집계하고, 밸류 없는 항목은 합산에서 제외한다", () => {
    const input = [
      mk({ id: "a", country: "United States", valuationUsdB: 10 }),
      mk({ id: "b", country: "United States", valuationUsdB: 5 }),
      mk({ id: "c", country: "China", valuationUsdB: undefined }),
    ];
    const s = fundingSummary(input);
    expect(s.companyCount).toBe(3);
    expect(s.valuationKnownCount).toBe(2);
    expect(s.totalValuationUsdB).toBe(15);
  });

  it("국가별로 집계하고 밸류 합 내림차순으로 정렬한다", () => {
    const input = [
      mk({ id: "a", country: "United States", valuationUsdB: 10 }),
      mk({ id: "b", country: "United States", valuationUsdB: 5 }),
      mk({ id: "c", country: "China", valuationUsdB: 20 }),
    ];
    const s = fundingSummary(input);
    expect(s.byCountry.map((c) => c.country)).toEqual(["China", "United States"]);
    const us = s.byCountry.find((c) => c.country === "United States")!;
    expect(us.companyCount).toBe(2);
    expect(us.valuationUsdB).toBe(15);
  });

  it("빈 입력은 0 집계를 반환한다", () => {
    const s = fundingSummary([]);
    expect(s.companyCount).toBe(0);
    expect(s.totalValuationUsdB).toBe(0);
    expect(s.byCountry).toEqual([]);
  });

  it("실제 데이터의 기업 수 합계는 전체와 일치한다(정합성)", () => {
    const s = fundingSummary();
    const perCountry = s.byCountry.reduce((n, c) => n + c.companyCount, 0);
    expect(perCountry).toBe(companyFundings.length);
    expect(s.companyCount).toBe(companyFundings.length);
  });
});
