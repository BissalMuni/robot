// 휴머노이드 로봇 "가격·구매 가이드" 데이터. /pricing 페이지가 렌더한다.
// 창업(시장·가격 조사) 관점에서 "지금 실제로 살 수 있는가, 얼마인가, 어떻게 사는가"를 한곳에 모은다.
// 가격은 범위·조건부가 많아 단일 숫자 대신 '표기 문자열(priceLabel)'로 둔다. 모든 수치는 확인한 출처를 남긴다.

// 구매 형태 — 일시불 구매 / 리스 / 구독 / 견적 문의.
export type PricingBasis = "purchase" | "lease" | "subscription" | "contact";

export type PricingSource = {
  url: string;
  fetchedAt: string; // ISO 8601
  verified: boolean;
};

export type PricingEntry = {
  id: string;
  model: string;
  maker: string;
  country: string;
  priceLabel: string; // 예: "US$13,500–16,000"
  basis: PricingBasis;
  availability: string; // 예: "판매 중", "사전예약(2026 배송)"
  note?: string;
  robotId?: string; // 카탈로그(data/robots.*.json)의 로봇 id — 있으면 상세 페이지로 연결한다.
  // 일시불 구매(또는 공개 리스트가) 진입가의 대략적 USD 값 — '최저 진입가' 요약·정렬용.
  // 범위는 하한을 쓰고, 리스/구독 전용(일시불가 미공개)은 생략한다.
  priceFromUsd?: number;
  sources: PricingSource[];
};

// 구매 형태 라벨(한국어) — 표의 배지에 쓴다.
export const basisLabel: Record<PricingBasis, string> = {
  purchase: "구매",
  lease: "리스",
  subscription: "구독",
  contact: "견적 문의",
};

// 진입 가격이 낮은 순(창업자가 "가장 싸게 시작하는" 관점으로 훑기 좋게).
export const pricingEntries: PricingEntry[] = [
  {
    id: "unitree-r1",
    priceFromUsd: 5900,
    robotId: "unitree-r1",
    model: "Unitree R1",
    maker: "Unitree Robotics",
    country: "China",
    priceLabel: "US$5,900 (스탠다드)",
    basis: "purchase",
    availability: "판매 중(주문)",
    note: "2025년 7월 공개된 현존 최저가급 풀사이즈 이족 로봇. EDU 구성은 약 US$10,500.",
    sources: [
      { url: "https://www.therobotreport.com/unitree-designs-r1-humanoid-robot-to-be-agile-and-affordable/", fetchedAt: "2026-10-29T00:00:00.000Z", verified: true },
      { url: "https://shop.unitree.com/", fetchedAt: "2026-10-29T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "engineai-pm01",
    priceFromUsd: 12000,
    robotId: "engineai-pm01",
    model: "EngineAI PM01",
    maker: "EngineAI",
    country: "China",
    priceLabel: "약 US$12,000 (88,000위안 프로모션)",
    basis: "purchase",
    availability: "판매 중(상용·교육용)",
    note: "플래그십 SE01의 소형 버전. 2024년 12월 상용·교육용 출시, 프로모션가는 2025년 3월 말 기준.",
    sources: [
      { url: "https://www.therobotreport.com/engineai-releases-pm01-humanoid-robot-for-commercial-educational-use/", fetchedAt: "2026-11-02T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "unitree-g1",
    priceFromUsd: 13500,
    robotId: "unitree-g1",
    model: "Unitree G1",
    maker: "Unitree Robotics",
    country: "China",
    priceLabel: "US$13,500–16,000 (기본형)",
    basis: "purchase",
    availability: "판매 중 · 한국은 이마트 일렉트로마트 영등포점에서 ₩31,000,000에 정식 판매",
    note: "2024년 양산. 연구·개발 플랫폼으로 널리 보급. 프로그래밍용 EDU 구성은 더 높은 가격대. 2026년 1월 이마트가 일렉트로마트 영등포점에 로봇 매대를 열어 G1 등 로봇 14종을 전시·판매 — 국내 대형 유통 채널을 통한 휴머노이드 소매 판매 첫 사례.",
    sources: [
      { url: "https://www.unitree.com/g1", fetchedAt: "2026-10-29T00:00:00.000Z", verified: true },
      { url: "https://www.digitaltoday.co.kr/news/articleView.html?idxno=625520", fetchedAt: "2026-11-30T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "1x-neo",
    priceFromUsd: 20000,
    robotId: "neo",
    model: "1X NEO",
    maker: "1X Technologies",
    country: "Norway",
    priceLabel: "US$20,000 또는 월 US$499(구독)",
    basis: "subscription",
    availability: "예약 완판·미국부터 배송(해외 2027)",
    note: "2025년 10월 28일 사전예약 개시, 첫 5일간 1만+ 예약. 공식 페이지는 '2026 미국 배송 시작' 유지하나 2026년 11월 말 기준 검증된 고객 인도는 아직 없음. 다수 작업은 원격조작('Expert Mode') 보조가 필요.",
    sources: [
      { url: "https://en.wikipedia.org/wiki/1X_Technologies", fetchedAt: "2026-12-12T00:00:00.000Z", verified: true },
      { url: "https://blog.robozaps.com/b/1x-neo-review", fetchedAt: "2026-12-12T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "engineai-t800",
    priceFromUsd: 25000,
    robotId: "engineai-t800",
    model: "EngineAI T800",
    maker: "EngineAI",
    country: "China",
    priceLabel: "US$25,000(Basic)~50,000(Max)",
    basis: "purchase",
    availability: "사전예약(2025년 12월 2일 양산 출시)",
    note: "Basic 약 US$25,000(¥180,000), Eco(오픈소스)·Pro·Max로 올라갈수록 손·자유도 추가. 2만 달러대 공격적 가격의 풀사이즈 범용 휴머노이드.",
    sources: [
      { url: "https://en.wikipedia.org/wiki/Engine_AI", fetchedAt: "2026-11-29T00:00:00.000Z", verified: true },
      { url: "https://chinabizinsider.com/chinese-startup-engineai-unveils-t800-humanoid-robot-with-combat-style-capabilities-at-25-000/", fetchedAt: "2026-11-29T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "kepler-k2",
    priceFromUsd: 30000,
    robotId: "kepler-k2",
    model: "Kepler Forerunner K2",
    maker: "Kepler Robotics",
    country: "China",
    priceLabel: "약 US$30,000 (기본형)",
    basis: "purchase",
    availability: "한정 양산(2025년 ICRA 공개)",
    note: "자체 유성 롤러 스크류 액추에이터·100 TOPS 연산·손당 11자유도. 양팔 30kg 적재의 산업용 휴머노이드로 저가 라인 경쟁 사례.",
    sources: [
      { url: "https://www.therobotreport.com/kepler-robotics-showcases-k2-bumblebee-icra-2025/", fetchedAt: "2026-11-29T00:00:00.000Z", verified: true },
      { url: "https://humanoidintel.ai/robots/kepler-forerunner/", fetchedAt: "2026-11-29T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "unitree-h2",
    priceFromUsd: 29900,
    robotId: "unitree-h2",
    model: "Unitree H2",
    maker: "Unitree Robotics",
    country: "China",
    priceLabel: "US$29,900 (스탠다드)",
    basis: "purchase",
    availability: "판매 중(2026년 4월부터 출하)",
    note: "H1 후속 풀사이즈 모델. 공식 스토어에 실가격을 공개해 풀사이즈 중 드물게 명시 가격으로 구매 가능. 31 자유도.",
    sources: [
      { url: "https://www.unitree.com/H2", fetchedAt: "2026-11-02T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "booster-t1",
    priceFromUsd: 41224,
    robotId: "booster-t1",
    model: "Booster T1",
    maker: "Booster Robotics",
    country: "China",
    priceLabel: "약 US$41,224 (판매처 기준)",
    basis: "purchase",
    availability: "판매 중(후속 T2 예정 — 단종 수순)",
    note: "RoboCup 2025 성인부 우승 개발자 플랫폼. 기본 23 자유도(그리퍼·정교한 손으로 확장).",
    sources: [
      { url: "https://www.robotshop.com/products/booster-t1-humanoid-robot-standard", fetchedAt: "2026-11-02T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "figure-03",
    robotId: "figure-03",
    model: "Figure 03",
    maker: "Figure AI",
    country: "United States",
    priceLabel: "월 약 US$600 (가정용 리스)",
    basis: "lease",
    availability: "출하·리스 확대 중",
    note: "2025년 10월 공개. 자체 AI(Helix)·가정 사용·대량 생산을 목표. 2026년 들어 출하량 확대.",
    sources: [
      { url: "https://en.wikipedia.org/wiki/Figure_AI", fetchedAt: "2026-10-29T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "unitree-h1",
    priceFromUsd: 90000,
    robotId: "unitree-h1",
    model: "Unitree H1",
    maker: "Unitree Robotics",
    country: "China",
    priceLabel: "US$90,000 (견적 문의)",
    basis: "contact",
    availability: "견적 문의(후속 H2는 약 US$29,900)",
    note: "고성능 풀사이즈 모델. 공식 스토어에 가격 표기는 있으나 직접 온라인 구매가 아닌 영업 문의 방식.",
    sources: [
      { url: "https://shop.unitree.com/products/unitree-h1", fetchedAt: "2026-10-29T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "phantom-mk-2",
    robotId: "phantom-mk-2",
    model: "Foundation Phantom MK-2",
    maker: "Foundation",
    country: "United States",
    priceLabel: "약 US$75,000/년(리스, 장기 목표 US$10,000)",
    basis: "lease",
    availability: "파일럿·리스(2027 양산 확대 예정)",
    note: "판매가 아닌 연간 리스만 제공하는 중량물·방위용 휴머노이드. 보행 중 ~90kg 운반, IP67. 미 국방부 ~US$24M 지원. 일시불 구매가는 미공개(리스 전용).",
    sources: [
      { url: "https://robohorizon.com/en-us/magazine/2026/11/foundation-phantom-mk2-the-200-pound-lifting-humanoid/", fetchedAt: "2026-12-12T00:00:00.000Z", verified: true },
      { url: "https://humanoid.guide/product/phantom-mk-2/", fetchedAt: "2026-12-12T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "xpeng-iron",
    priceFromUsd: 45000,
    robotId: "xpeng-iron",
    model: "XPeng IRON",
    maker: "XPeng",
    country: "China",
    priceLabel: "30만 위안 초과(약 US$45,000)",
    basis: "purchase",
    availability: "예고(양산 2027.1·정식 출시 2027 2분기)",
    note: "중국 EV기업 XPeng의 소비자용 휴머노이드. 2026년 12월 가격을 30만 위안(약 US$44,740) 이상으로 공개, 약 50% 매출총이익률을 노린다. 초기 물량의 약 98%는 매장 안내·도슨트 등 상업 파트너에 우선 공급하며 하반기 글로벌 인도 예정.",
    sources: [
      { url: "https://cnevpost.com/2026/12/03/xpeng-humanoid-robot-to-be-priced-over-usd-44740/", fetchedAt: "2026-12-20T00:00:00.000Z", verified: true },
      { url: "https://electrek.co/2026/12/05/xpeng-puts-a-bullish-price-on-its-consumer-humanoid-robots/", fetchedAt: "2026-12-20T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "digit",
    robotId: "digit",
    model: "Agility Digit",
    maker: "Agility Robotics",
    country: "United States",
    priceLabel: "RaaS 약 US$250,000/대 · 운영 US$10~25/시간",
    basis: "lease",
    availability: "상업 배치 중(RaaS, 약 75대·4개 고객사)",
    note: "서비스형 로봇(RaaS)으로 공급하는 물류 휴머노이드. 대당 약 US$250,000, 운영비 시간당 US$10~25(장기 목표 US$2~3). GXO·Schaeffler·토요타 캐나다·메르카도리브레에 배치. 일시불 구매가는 미공개(리스/RaaS 중심).",
    sources: [
      { url: "https://nexi.fund/agility-digit-commercial-deployment-2026/", fetchedAt: "2026-12-22T00:00:00.000Z", verified: true },
    ],
  },
];

// 카탈로그 로봇 id 로 해당 가격 정보를 찾는다(상세 페이지의 가격 배지용). 없으면 undefined.
export function pricingEntryFor(robotId: string): PricingEntry | undefined {
  return pricingEntries.find((e) => e.robotId === robotId);
}

// schema.org ItemList 구조화 데이터를 만든다(/pricing 리치 결과용).
// FAQ·용어집과 같은 방식 — 데이터는 여기, 페이지는 jsonLdString 으로 주입만 한다.
// robotId 가 있으면 해당 상세 페이지 절대 URL 을 item 으로 연결한다.
export function pricingItemListJsonLd(
  entries: PricingEntry[],
  baseUrl: string,
): Record<string, unknown> {
  const base = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "휴머노이드 로봇 가격·구매 가이드",
    numberOfItems: entries.length,
    itemListElement: entries.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${e.model} — ${e.priceLabel}`,
      ...(e.robotId ? { url: `${base}/robots/${e.robotId}` } : {}),
    })),
  };
}

// 구매 형태(basis)로 가격 항목을 거른다. basis 가 없거나 알 수 없는 값이면 전체를 반환한다(동작 보존).
export function filterByBasis(
  entries: PricingEntry[],
  basis?: string,
): PricingEntry[] {
  if (!basis || !(basis in basisLabel)) return entries;
  return entries.filter((e) => e.basis === basis);
}

// priceFromUsd 가 있는 항목 중 진입가가 가장 낮은 항목을 고른다(요약용). 없으면 null.
export function cheapestEntry(
  entries: PricingEntry[] = pricingEntries,
): PricingEntry | null {
  return entries.reduce<PricingEntry | null>((min, e) => {
    if (e.priceFromUsd === undefined) return min;
    if (min === null || e.priceFromUsd < (min.priceFromUsd ?? Infinity)) return e;
    return min;
  }, null);
}

// 가격 인텔리전스 요약 — 창업자가 진입 비용 분포를 한눈에 보도록
// priceFromUsd 가 공개된 항목 기준 최저/중앙값/최고가와 "지금 구매 가능(purchase)" 수를 집계한다.
export type PriceStats = {
  count: number; // priceFromUsd 가 있는 항목 수
  purchasableNow: number; // basis==="purchase" 이면서 priceFromUsd 가 있는 항목 수
  minUsd: number | null;
  medianUsd: number | null;
  maxUsd: number | null;
};

export function priceStats(
  entries: PricingEntry[] = pricingEntries,
): PriceStats {
  const priced = entries.filter(
    (e): e is PricingEntry & { priceFromUsd: number } =>
      typeof e.priceFromUsd === "number",
  );
  const values = priced.map((e) => e.priceFromUsd).sort((a, b) => a - b);
  const count = values.length;
  if (count === 0) {
    return { count: 0, purchasableNow: 0, minUsd: null, medianUsd: null, maxUsd: null };
  }
  // 중앙값 — 짝수 개면 가운데 두 값의 평균(반올림).
  const mid = Math.floor(count / 2);
  const medianUsd =
    count % 2 === 0 ? Math.round((values[mid - 1] + values[mid]) / 2) : values[mid];
  return {
    count,
    purchasableNow: priced.filter((e) => e.basis === "purchase").length,
    minUsd: values[0],
    medianUsd,
    maxUsd: values[count - 1],
  };
}

// 국내(한국) 유통 여부 판별 — availability/note 에 한국 판매 표시가 있으면 true.
// 창업자가 "지금 한국에서 바로 살 수 있는가"를 빠르게 거르도록 하는 파생 신호.
// 데이터 스키마를 바꾸지 않고 기존 텍스트에서 유추한다(동작 보존).
const KOREA_MARKERS = /한국|국내|이마트|일렉트로마트|대리점|₩/;
export function isKoreaAvailable(entry: PricingEntry): boolean {
  return KOREA_MARKERS.test(`${entry.availability} ${entry.note ?? ""}`);
}

// 국내 구매 가능 항목 수(요약 배지용).
export function koreaAvailableCount(
  entries: PricingEntry[] = pricingEntries,
): number {
  return entries.filter(isKoreaAvailable).length;
}

// 진입가 기준 가격대 분류. 창업자가 "보급형/중급/프리미엄" 포지셔닝을 한눈에 보도록 돕는다.
export type PriceTier = "budget" | "mid" | "premium" | "na";

export const priceTierLabel: Record<PriceTier, string> = {
  budget: "보급형",
  mid: "중급",
  premium: "프리미엄",
  na: "별도",
};

// priceFromUsd(일시불/공개 진입가) 기준 가격대를 매긴다 (순수 함수).
// 경계: 보급형 < US$30,000 ≤ 중급 < US$100,000 ≤ 프리미엄.
// 진입가가 없으면(리스/구독/견적 전용) "na".
export function priceTier(entry: PricingEntry): PriceTier {
  const v = entry.priceFromUsd;
  if (v === undefined) return "na";
  if (v < 30000) return "budget";
  if (v < 100000) return "mid";
  return "premium";
}

// 가격대(tier)로 가격 항목을 거른다. tier 가 없거나 알 수 없는 값이면 전체를 반환한다(동작 보존).
export function filterByTier(
  entries: PricingEntry[],
  tier?: string,
): PricingEntry[] {
  if (!tier || !(tier in priceTierLabel)) return entries;
  return entries.filter((e) => priceTier(e) === tier);
}
