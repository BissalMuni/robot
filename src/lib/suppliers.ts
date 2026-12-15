import type { PartCategory, Vendor } from "@/data/parts";

// 부품 데이터(partCategories)는 "부품별 공급사"로 정리돼 있다.
// 창업 공급망 관점에서는 "공급사별로 무엇을 만드는가"가 더 유용하므로, 업체 기준으로 뒤집어 집계한다.
export type Supplier = {
  name: string;
  country: Vendor["country"];
  website: string;
  description: string;
  parts: string[]; // 이 업체가 공급하는 부품 카테고리(한국어 이름) 목록
  products: string[];
};

// 모든 부품 카테고리의 업체(vendors)를 이름 기준으로 중복 제거·병합한다 (순수 함수).
// 한 업체가 여러 부품을 공급하면 parts·products 를 합친다. 이름순 정렬로 결정적.
export function aggregateSuppliers(categories: PartCategory[]): Supplier[] {
  const byName = new Map<string, Supplier>();
  for (const cat of categories) {
    for (const v of cat.vendors) {
      const key = v.name.toLowerCase();
      const existing = byName.get(key);
      if (existing) {
        if (!existing.parts.includes(cat.nameKo)) existing.parts.push(cat.nameKo);
        for (const p of v.products) {
          if (!existing.products.includes(p)) existing.products.push(p);
        }
      } else {
        byName.set(key, {
          name: v.name,
          country: v.country,
          website: v.website,
          description: v.description,
          parts: [cat.nameKo],
          products: [...v.products],
        });
      }
    }
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// 국가별 공급사 수 한 줄.
export type CountryTally = {
  country: Vendor["country"];
  count: number;
};

// 공급사를 국가별로 집계한다 (순수 함수). 많은 순 → 국가코드순으로 정렬해 결정적.
// 창업자가 "공급망이 어느 나라에 쏠려 있는가(수입 의존도)"를 한눈에 보도록 돕는다.
export function suppliersByCountry(suppliers: Supplier[]): CountryTally[] {
  const counts = new Map<Vendor["country"], number>();
  for (const s of suppliers) counts.set(s.country, (counts.get(s.country) ?? 0) + 1);
  return [...counts.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
}

// 부품 카테고리별 "국산(KR) 공급사 존재 여부" 한 줄.
export type DomesticCoverage = {
  id: string;
  nameKo: string;
  hasDomestic: boolean; // 이 부품에 국내(KR) 공급사가 하나라도 있는가
};

// 부품 카테고리마다 국내 공급사가 있는지 집계한다 (순수 함수).
// 국산 공급사가 없는 부품 = 창업 시 수입에 의존해야 하는 소싱 리스크 지점을 드러낸다.
export function domesticPartCoverage(
  categories: PartCategory[],
): DomesticCoverage[] {
  return categories.map((cat) => ({
    id: cat.id,
    nameKo: cat.nameKo,
    hasDomestic: cat.vendors.some((v) => v.country === "KR"),
  }));
}
