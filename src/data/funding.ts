// 휴머노이드 로봇 "경쟁사 투자 현황(펀딩·밸류에이션)" 데이터. /market 페이지가 렌더한다.
// 창업(경쟁사·자본 구도 파악) 관점에서 "누가 얼마를 조달했고, 누가 투자했는가"를 출처와 함께 모은다.
// 금액·밸류에이션은 라운드·시점·보도에 따라 편차가 크므로 단일 숫자 대신 표기 문자열로 둔다.
// 정렬·규모 비교용으로만 대략적 밸류에이션(valuationUsdB)을 함께 둔다. 모든 수치는 확인한 출처를 남긴다.

export type FundingSource = {
  url: string;
  fetchedAt: string; // ISO 8601
  verified: boolean;
};

export type CompanyFunding = {
  id: string;
  company: string;
  country: string;
  robotId?: string; // 카탈로그(data/robots.*.json)의 로봇 id — 있으면 상세 페이지로 연결한다.
  totalRaisedLabel: string; // 누적 조달 표기
  valuationLabel: string; // 최신 밸류에이션 표기
  latestRound: string; // 최근 라운드(시점)
  leadInvestors: string[]; // 주요/주도 투자자
  summary: string; // 핵심 요약(한국어)
  // 규모 정렬용 대략적 밸류에이션(단위: 10억 달러, USD B). 공개 밸류 기준.
  valuationUsdB?: number;
  sources: FundingSource[];
};

// 밸류에이션(규모) 큰 순으로 정렬해 둔다 — 창업자가 "자본 집중이 어디에 쏠리는가"를 먼저 보게.
export const companyFundings: CompanyFunding[] = [
  {
    id: "figure-ai",
    company: "Figure AI",
    country: "United States",
    robotId: "figure-03",
    totalRaisedLabel: "누적 10억 달러+",
    valuationLabel: "US$39B (시리즈 C 후)",
    valuationUsdB: 39,
    latestRound: "시리즈 C · 2025년 9월",
    leadInvestors: ["Parkway VC(주도)", "NVIDIA", "Microsoft", "Intel Capital", "Brookfield", "Bezos Expeditions"],
    summary:
      "2025년 9월 시리즈 C로 10억 달러 이상을 조달하며 포스트머니 US$39B 밸류에이션을 기록, 순수 휴머노이드 기업 중 최대 자본을 모았다. NVIDIA·Microsoft·OpenAI Startup Fund 등 전략 투자자가 대거 참여했다.",
    sources: [
      { url: "https://www.figure.ai/news/series-c", fetchedAt: "2026-12-01T00:00:00.000Z", verified: true },
      { url: "https://www.therobotreport.com/figure-ai-raises-1b-in-series-c-funding-toward-humanoid-robot-development/", fetchedAt: "2026-12-01T00:00:00.000Z", verified: true },
    ],
  },
  {
    id: "apptronik",
    company: "Apptronik",
    country: "United States",
    robotId: "apollo",
    totalRaisedLabel: "시리즈 A 누적 ~US$935M",
    valuationLabel: "약 US$5.5B (보도)",
    valuationUsdB: 5.5,
    latestRound: "시리즈 A 증액 · 2026년 2월",
    leadInvestors: ["Google", "Mercedes-Benz", "B Capital", "Korea Investment Partners"],
    summary:
      "Apollo 휴머노이드 개발사. 2025년 2월 구글 등으로부터 US$350M 시리즈 A를 조달하고 2026년 2월 US$520M 증액으로 시리즈 A 누적 ~US$935M에 달했다. 한국투자파트너스 주도 신디케이트도 참여해 한국 자본과 연결된 미국 경쟁사다.",
    sources: [
      { url: "https://www.robotics247.com/article/apptronik_closes_350m_funding_from_google_others_to_scale_ai_powered_humanoid_production/machine_learning", fetchedAt: "2026-12-01T00:00:00.000Z", verified: true },
      { url: "https://humanoidanalytics.com/2026/06/12/apptroniks-935-million-series-a-raises-the-stakes-for-apollo/", fetchedAt: "2026-12-01T00:00:00.000Z", verified: false },
    ],
  },
  {
    id: "1x-technologies",
    company: "1X Technologies",
    country: "Norway",
    robotId: "neo",
    totalRaisedLabel: "시리즈 B US$100M (2024)",
    valuationLabel: "US$820M (2024 시리즈 B 기준)",
    valuationUsdB: 0.82,
    latestRound: "시리즈 B · 2024년 1월",
    leadInvestors: ["EQT Ventures(주도)", "Samsung NEXT", "OpenAI Startup Fund", "Tiger Global"],
    summary:
      "가정용 휴머노이드 NEO 개발사. 2024년 1월 EQT 주도로 US$100M 시리즈 B를 조달했고 포스트머니 밸류는 약 US$820M로 보도됐다. 삼성 NEXT·OpenAI Startup Fund가 참여했으며, 2026년 최대 US$10B 밸류의 추가 라운드를 추진 중인 것으로 알려졌다(미확정).",
    sources: [
      { url: "https://www.1x.tech/discover/1x-secures-100m-in-series-b-funding", fetchedAt: "2026-12-01T00:00:00.000Z", verified: true },
      { url: "https://tech.eu/2024/01/11/1x-to-scale-android-production-following-100m-funding-round/", fetchedAt: "2026-12-01T00:00:00.000Z", verified: false },
    ],
  },
];

// 카탈로그 로봇 id 로 해당 기업의 투자 정보를 찾는다(상세 페이지의 밸류에이션 배지용). 없으면 undefined.
export function fundingForRobot(robotId: string): CompanyFunding | undefined {
  return companyFundings.find((e) => e.robotId === robotId);
}

// 밸류에이션(규모) 내림차순 정렬 (순수 함수). valuationUsdB 가 없으면 뒤로, 동점은 회사명으로 결정화.
export function sortByValuation(
  entries: CompanyFunding[] = companyFundings,
): CompanyFunding[] {
  return [...entries].sort((a, b) => {
    const av = a.valuationUsdB ?? -Infinity;
    const bv = b.valuationUsdB ?? -Infinity;
    if (bv !== av) return bv - av;
    return a.company.localeCompare(b.company);
  });
}

// 국가별 자본 집중 한 줄.
export type FundingCountryStat = {
  country: string;
  companyCount: number;
  valuationUsdB: number; // 해당 국가에서 valuationUsdB 가 공개된 기업들의 합(없으면 0)
};

// 추적 중인 경쟁사 투자의 집계 요약 (순수 함수).
// 창업자가 "추적 기업 수·합산 밸류에이션·어느 국가에 자본이 쏠리는가"를 한눈에 보도록 돕는다.
export type FundingSummary = {
  companyCount: number;
  // valuationUsdB 가 공개된 기업들의 합(단위: USD B). 공개 밸류가 없으면 0.
  totalValuationUsdB: number;
  valuationKnownCount: number; // 합산에 포함된(밸류 공개) 기업 수
  byCountry: FundingCountryStat[]; // 밸류 합 내림차순 → 기업 수 → 국가명
};

export function fundingSummary(
  entries: CompanyFunding[] = companyFundings,
): FundingSummary {
  const map = new Map<string, FundingCountryStat>();
  let totalValuationUsdB = 0;
  let valuationKnownCount = 0;

  for (const e of entries) {
    const v = e.valuationUsdB ?? 0;
    if (e.valuationUsdB !== undefined) {
      totalValuationUsdB += e.valuationUsdB;
      valuationKnownCount += 1;
    }
    const stat = map.get(e.country) ?? {
      country: e.country,
      companyCount: 0,
      valuationUsdB: 0,
    };
    stat.companyCount += 1;
    stat.valuationUsdB += v;
    map.set(e.country, stat);
  }

  const byCountry = [...map.values()].sort(
    (a, b) =>
      b.valuationUsdB - a.valuationUsdB ||
      b.companyCount - a.companyCount ||
      a.country.localeCompare(b.country),
  );

  return {
    companyCount: entries.length,
    totalValuationUsdB,
    valuationKnownCount,
    byCountry,
  };
}
