import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import {
  pricingEntries,
  basisLabel,
  pricingEntryFor,
  cheapestEntry,
  filterByBasis,
  priceStats,
  isKoreaAvailable,
  koreaAvailableCount,
  pricingItemListJsonLd,
  priceTier,
  priceTierLabel,
  filterByTier,
  type PricingEntry,
} from "./pricing";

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

describe("pricing 데이터 정합성", () => {
  it("id 는 중복이 없다", () => {
    const ids = pricingEntries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("핵심 문자열 필드는 비어 있지 않다", () => {
    for (const e of pricingEntries) {
      for (const key of ["model", "maker", "country", "priceLabel", "availability"] as const) {
        expect(e[key].trim().length, `${e.id}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("basis 는 라벨이 정의된 값이어야 한다", () => {
    for (const e of pricingEntries) {
      expect(basisLabel[e.basis], e.id).toBeDefined();
    }
  });

  it("모든 항목은 최소 1개의 유효한(http) 출처를 가진다", () => {
    for (const e of pricingEntries) {
      expect(e.sources.length, e.id).toBeGreaterThan(0);
      for (const s of e.sources) {
        expect(() => new URL(s.url), `${e.id} url`).not.toThrow();
        expect(s.url.startsWith("http"), `${e.id} url`).toBe(true);
        expect(typeof s.verified).toBe("boolean");
      }
    }
  });

  it("출처 중 최소 하나는 직접 확인(verified)된 것이어야 한다", () => {
    for (const e of pricingEntries) {
      expect(e.sources.some((s) => s.verified), e.id).toBe(true);
    }
  });

  it("robotId 는 카탈로그에 실제 존재하는 로봇을 가리킨다(상세 링크 무결성)", () => {
    const ids = catalogIds();
    for (const e of pricingEntries) {
      if (e.robotId) expect(ids.has(e.robotId), `${e.id} → ${e.robotId}`).toBe(true);
    }
  });
});

describe("pricingEntryFor", () => {
  it("robotId 로 가격 항목을 찾는다", () => {
    expect(pricingEntryFor("neo")?.id).toBe("1x-neo");
    expect(pricingEntryFor("unitree-g1")?.id).toBe("unitree-g1");
  });

  it("가격 정보가 없는 로봇 id 는 undefined", () => {
    expect(pricingEntryFor("atlas")).toBeUndefined();
    expect(pricingEntryFor("does-not-exist")).toBeUndefined();
  });
});

describe("cheapestEntry", () => {
  it("priceFromUsd 가 가장 낮은 항목을 고른다", () => {
    const c = cheapestEntry();
    expect(c).not.toBeNull();
    const min = Math.min(
      ...pricingEntries
        .map((e) => e.priceFromUsd)
        .filter((v): v is number => typeof v === "number"),
    );
    expect(c?.priceFromUsd).toBe(min);
  });

  it("priceFromUsd 가 하나도 없으면 null", () => {
    const noPrice = pricingEntries
      .filter((e) => e.priceFromUsd !== undefined)
      .map((e) => ({ ...e, priceFromUsd: undefined }));
    expect(cheapestEntry(noPrice)).toBeNull();
  });

  it("priceFromUsd 는 양수여야 한다", () => {
    for (const e of pricingEntries) {
      if (e.priceFromUsd !== undefined) {
        expect(e.priceFromUsd, e.id).toBeGreaterThan(0);
      }
    }
  });
});

describe("priceStats", () => {
  it("공개 진입가 기준 최저/중앙값/최고가와 구매 가능 수를 집계한다", () => {
    const stats = priceStats();
    const priced = pricingEntries
      .map((e) => e.priceFromUsd)
      .filter((v): v is number => typeof v === "number");
    expect(stats.count).toBe(priced.length);
    expect(stats.minUsd).toBe(Math.min(...priced));
    expect(stats.maxUsd).toBe(Math.max(...priced));
    expect(stats.purchasableNow).toBe(
      pricingEntries.filter((e) => e.basis === "purchase" && e.priceFromUsd !== undefined)
        .length,
    );
    // 중앙값은 최저~최고 사이에 있어야 한다.
    expect(stats.medianUsd!).toBeGreaterThanOrEqual(stats.minUsd!);
    expect(stats.medianUsd!).toBeLessThanOrEqual(stats.maxUsd!);
  });

  it("홀수 개는 가운데 값, 짝수 개는 가운데 두 값의 평균(반올림)", () => {
    const mk = (id: string, priceFromUsd: number) =>
      ({ ...pricingEntries[0], id, priceFromUsd, basis: "purchase" }) as (typeof pricingEntries)[number];
    const odd = priceStats([mk("a", 10), mk("b", 30), mk("c", 20)]);
    expect(odd.medianUsd).toBe(20);
    const even = priceStats([mk("a", 10), mk("b", 30)]);
    expect(even.medianUsd).toBe(20); // (10+30)/2
    const evenRound = priceStats([mk("a", 10), mk("b", 15)]);
    expect(evenRound.medianUsd).toBe(13); // round(12.5)
  });

  it("가격 공개 항목이 없으면 모든 값이 null/0", () => {
    const noPrice = pricingEntries.map((e) => ({ ...e, priceFromUsd: undefined }));
    const stats = priceStats(noPrice);
    expect(stats).toEqual({
      count: 0,
      purchasableNow: 0,
      minUsd: null,
      medianUsd: null,
      maxUsd: null,
    });
  });
});

describe("isKoreaAvailable / koreaAvailableCount", () => {
  const base = pricingEntries[0];

  it("availability·note 의 한국 유통 표시를 감지한다", () => {
    expect(
      isKoreaAvailable({ ...base, availability: "판매 중 · 한국은 이마트 판매", note: undefined }),
    ).toBe(true);
    expect(isKoreaAvailable({ ...base, availability: "판매 중", note: "국내 대리점 입점" })).toBe(true);
    expect(isKoreaAvailable({ ...base, availability: "₩31,000,000", note: undefined })).toBe(true);
  });

  it("한국 표시가 없으면 false", () => {
    expect(
      isKoreaAvailable({ ...base, availability: "Pre-order (US shipping)", note: "global only" }),
    ).toBe(false);
  });

  it("Unitree G1 은 이마트 채널로 국내 구매 가능으로 표시된다(실데이터)", () => {
    const g1 = pricingEntries.find((e) => e.robotId === "unitree-g1");
    expect(g1).toBeDefined();
    expect(isKoreaAvailable(g1!)).toBe(true);
  });

  it("koreaAvailableCount 는 전체 isKoreaAvailable 수와 일치한다", () => {
    expect(koreaAvailableCount()).toBe(
      pricingEntries.filter(isKoreaAvailable).length,
    );
    expect(koreaAvailableCount([])).toBe(0);
  });
});

describe("filterByBasis", () => {
  it("basis 가 없으면 전체를 반환한다", () => {
    expect(filterByBasis(pricingEntries)).toHaveLength(pricingEntries.length);
  });

  it("주어진 구매 형태만 추린다", () => {
    const purchase = filterByBasis(pricingEntries, "purchase");
    expect(purchase.length).toBeGreaterThan(0);
    expect(purchase.every((e) => e.basis === "purchase")).toBe(true);
  });

  it("알 수 없는 basis 는 무시하고 전체를 반환한다(동작 보존)", () => {
    expect(filterByBasis(pricingEntries, "bogus")).toHaveLength(
      pricingEntries.length,
    );
  });
});

describe("pricingItemListJsonLd", () => {
  it("schema.org ItemList 구조를 만든다", () => {
    const ld = pricingItemListJsonLd(pricingEntries, "https://x.com");
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("ItemList");
    expect(ld.numberOfItems).toBe(pricingEntries.length);
    const items = ld.itemListElement as { position: number }[];
    expect(items).toHaveLength(pricingEntries.length);
    expect(items[0].position).toBe(1);
  });

  it("robotId 가 있으면 상세 페이지 절대 URL 을 연결한다(끝 슬래시 정리)", () => {
    const [first] = pricingItemListJsonLd(
      [pricingEntries[0]],
      "https://x.com/",
    ).itemListElement as { url?: string }[];
    expect(first.url).toBe(`https://x.com/robots/${pricingEntries[0].robotId}`);
  });
});

describe("priceTier", () => {
  const mk = (priceFromUsd?: number): PricingEntry => ({
    id: "t",
    model: "T",
    maker: "M",
    country: "KR",
    priceLabel: "x",
    basis: "purchase",
    availability: "a",
    priceFromUsd,
    sources: [],
  });

  it("경계값으로 보급형/중급/프리미엄을 가른다", () => {
    expect(priceTier(mk(5900))).toBe("budget");
    expect(priceTier(mk(29999))).toBe("budget");
    expect(priceTier(mk(30000))).toBe("mid"); // 30k 이상은 중급
    expect(priceTier(mk(99999))).toBe("mid");
    expect(priceTier(mk(100000))).toBe("premium"); // 100k 이상은 프리미엄
  });

  it("진입가가 없으면 na 를 반환한다", () => {
    expect(priceTier(mk(undefined))).toBe("na");
  });

  it("모든 tier 값에 라벨이 정의돼 있다", () => {
    for (const t of ["budget", "mid", "premium", "na"] as const) {
      expect(priceTierLabel[t]?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("실제 데이터: 모든 항목이 유효한 tier 로 분류된다", () => {
    for (const e of pricingEntries) {
      expect(["budget", "mid", "premium", "na"]).toContain(priceTier(e));
    }
  });
});

describe("filterByTier", () => {
  const mk = (id: string, priceFromUsd?: number): PricingEntry => ({
    id,
    model: id,
    maker: "M",
    country: "KR",
    priceLabel: "x",
    basis: "purchase",
    availability: "a",
    priceFromUsd,
    sources: [],
  });
  const data: PricingEntry[] = [
    mk("a", 5900), // budget
    mk("b", 45000), // mid
    mk("c", 120000), // premium
    mk("d", undefined), // na
  ];

  it("가격대(tier)로 정확히 거른다", () => {
    expect(filterByTier(data, "budget").map((e) => e.id)).toEqual(["a"]);
    expect(filterByTier(data, "mid").map((e) => e.id)).toEqual(["b"]);
    expect(filterByTier(data, "premium").map((e) => e.id)).toEqual(["c"]);
    expect(filterByTier(data, "na").map((e) => e.id)).toEqual(["d"]);
  });

  it("tier 가 없거나 알 수 없으면 전체를 반환한다(동작 보존)", () => {
    expect(filterByTier(data).map((e) => e.id)).toEqual(["a", "b", "c", "d"]);
    expect(filterByTier(data, "").map((e) => e.id)).toHaveLength(4);
    expect(filterByTier(data, "bogus").map((e) => e.id)).toHaveLength(4);
  });
});
