import { describe, it, expect } from "vitest";
import { partCategories } from "./parts";

// Vendor.country / PurchaseSite.country 타입 유니온과 1:1 로 맞춘 허용 집합.
// 타입을 넓히면 이 집합도 함께 갱신해야 한다(의도치 않은 국가 코드 유입 차단).
const VENDOR_COUNTRIES = new Set(["KR", "US", "CN", "JP", "DE", "NL", "CH"]);
const PURCHASE_COUNTRIES = new Set(["KR", "US", "GLOBAL"]);

const isNonEmpty = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;
const isHttpUrl = (v: string): boolean => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

describe("parts 데이터 정합성", () => {
  it("카테고리 id 는 중복이 없다", () => {
    const ids = partCategories.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("카테고리 핵심 문자열 필드는 비어 있지 않다", () => {
    for (const c of partCategories) {
      for (const key of ["id", "name", "nameKo", "icon", "description"] as const) {
        expect(isNonEmpty(c[key]), `${c.id}.${key}`).toBe(true);
      }
    }
  });

  it("keySpecs 는 비어 있지 않은 문자열 배열이다", () => {
    for (const c of partCategories) {
      expect(Array.isArray(c.keySpecs) && c.keySpecs.length > 0, `${c.id}.keySpecs`).toBe(true);
      for (const s of c.keySpecs) expect(isNonEmpty(s), `${c.id}.keySpecs 항목`).toBe(true);
    }
  });

  it("각 카테고리는 공급사·구매처를 최소 1개씩 가진다", () => {
    for (const c of partCategories) {
      expect(c.vendors.length, `${c.id}.vendors`).toBeGreaterThan(0);
      expect(c.purchaseSites.length, `${c.id}.purchaseSites`).toBeGreaterThan(0);
    }
  });

  it("공급사(vendor)는 필드가 유효하다(국가 코드·https·제품 목록)", () => {
    for (const c of partCategories) {
      // 카테고리 내 공급사 이름 중복 없음
      const names = c.vendors.map((v) => v.name.toLowerCase());
      expect(new Set(names).size, `${c.id} vendor 이름 중복`).toBe(names.length);
      for (const v of c.vendors) {
        expect(isNonEmpty(v.name), `${c.id} vendor.name`).toBe(true);
        expect(isNonEmpty(v.description), `${c.id}/${v.name} description`).toBe(true);
        expect(VENDOR_COUNTRIES.has(v.country), `${c.id}/${v.name} country=${v.country}`).toBe(true);
        expect(isHttpUrl(v.website), `${c.id}/${v.name} website=${v.website}`).toBe(true);
        expect(Array.isArray(v.products) && v.products.length > 0, `${c.id}/${v.name} products`).toBe(true);
        for (const p of v.products) expect(isNonEmpty(p), `${c.id}/${v.name} product`).toBe(true);
      }
    }
  });

  it("구매처(purchaseSite)는 필드가 유효하다(국가 코드·https)", () => {
    for (const c of partCategories) {
      for (const s of c.purchaseSites) {
        expect(isNonEmpty(s.name), `${c.id} purchaseSite.name`).toBe(true);
        expect(isNonEmpty(s.description), `${c.id}/${s.name} description`).toBe(true);
        expect(PURCHASE_COUNTRIES.has(s.country), `${c.id}/${s.name} country=${s.country}`).toBe(true);
        expect(isHttpUrl(s.url), `${c.id}/${s.name} url=${s.url}`).toBe(true);
      }
    }
  });
});
