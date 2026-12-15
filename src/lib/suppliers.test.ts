import { describe, it, expect } from "vitest";
import {
  aggregateSuppliers,
  suppliersByCountry,
  domesticPartCoverage,
} from "./suppliers";
import { partCategories, type PartCategory } from "@/data/parts";

function cat(id: string, nameKo: string, vendors: PartCategory["vendors"]): PartCategory {
  return {
    id,
    name: id,
    nameKo,
    icon: "🔧",
    description: "d",
    keySpecs: [],
    vendors,
    purchaseSites: [],
  };
}

const vendor = (name: string, products: string[] = []): PartCategory["vendors"][number] => ({
  name,
  country: "KR",
  website: "https://example.com",
  description: "d",
  products,
});

describe("aggregateSuppliers", () => {
  it("여러 부품에 걸친 같은 업체를 하나로 병합하고 parts·products 를 합친다", () => {
    const result = aggregateSuppliers([
      cat("a", "액추에이터", [vendor("Acme", ["X1"])]),
      cat("b", "감속기", [vendor("Acme", ["Y1"])]),
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].parts).toEqual(["액추에이터", "감속기"]);
    expect(result[0].products).toEqual(["X1", "Y1"]);
  });

  it("이름순으로 정렬한다", () => {
    const result = aggregateSuppliers([
      cat("a", "액추에이터", [vendor("Zeta"), vendor("Alpha")]),
    ]);
    expect(result.map((s) => s.name)).toEqual(["Alpha", "Zeta"]);
  });

  it("실제 데이터: 중복 없는 업체 목록을 만든다", () => {
    const result = aggregateSuppliers(partCategories);
    const names = result.map((s) => s.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    expect(result.length).toBeGreaterThan(0);
    for (const s of result) expect(s.parts.length).toBeGreaterThan(0);
  });
});

// 국가가 지정된 vendor 빌더(집계 테스트용).
const vc = (
  name: string,
  country: PartCategory["vendors"][number]["country"],
): PartCategory["vendors"][number] => ({
  name,
  country,
  website: "https://example.com",
  description: "d",
  products: [],
});

describe("suppliersByCountry", () => {
  it("국가별로 집계하고 많은 순 → 국가코드순으로 정렬한다", () => {
    const suppliers = aggregateSuppliers([
      cat("a", "액추에이터", [vc("A", "KR"), vc("B", "JP"), vc("C", "KR")]),
      cat("b", "감속기", [vc("D", "JP"), vc("E", "US")]),
    ]);
    const tally = suppliersByCountry(suppliers);
    expect(tally).toEqual([
      { country: "JP", count: 2 },
      { country: "KR", count: 2 },
      { country: "US", count: 1 },
    ]);
  });

  it("빈 목록은 빈 집계를 반환한다", () => {
    expect(suppliersByCountry([])).toEqual([]);
  });

  it("실제 데이터: 합계가 전체 공급사 수와 일치한다", () => {
    const suppliers = aggregateSuppliers(partCategories);
    const total = suppliersByCountry(suppliers).reduce((n, c) => n + c.count, 0);
    expect(total).toBe(suppliers.length);
  });
});

describe("domesticPartCoverage", () => {
  it("부품별 국산(KR) 공급사 존재 여부를 표시한다", () => {
    const cov = domesticPartCoverage([
      cat("a", "액추에이터", [vc("A", "KR"), vc("B", "JP")]),
      cat("b", "감속기", [vc("C", "JP")]),
    ]);
    expect(cov).toEqual([
      { id: "a", nameKo: "액추에이터", hasDomestic: true },
      { id: "b", nameKo: "감속기", hasDomestic: false },
    ]);
  });

  it("실제 데이터: 모든 부품 카테고리를 빠짐없이 다룬다", () => {
    const cov = domesticPartCoverage(partCategories);
    expect(cov.length).toBe(partCategories.length);
  });
});
