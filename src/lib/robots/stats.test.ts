import { describe, it, expect } from "vitest";
import {
  tally,
  decadeBucket,
  maxCount,
  statFilterHref,
  statQueryHref,
  commercialShare,
  numericDistribution,
  statusByCategory,
} from "./stats";
import { parseRobotFilters } from "./search";
import type { Robot } from "./types";

function robot(p: Partial<Robot> & Pick<Robot, "id">): Robot {
  return {
    name: p.id,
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

describe("tally", () => {
  const robots: Robot[] = [
    robot({ id: "1", country: "US" }),
    robot({ id: "2", country: "US" }),
    robot({ id: "3", country: "Japan" }),
    robot({ id: "4", country: "Korea" }),
  ];

  it("그룹별 개수를 센다", () => {
    const result = tally(robots, (r) => r.country);
    expect(result).toContainEqual({ key: "US", count: 2 });
    expect(result).toContainEqual({ key: "Japan", count: 1 });
  });

  it("많은 순 → 키 순으로 정렬한다", () => {
    // Japan·Korea 는 동률(1) 이므로 키 알파벳순
    expect(tally(robots, (r) => r.country)).toEqual([
      { key: "US", count: 2 },
      { key: "Japan", count: 1 },
      { key: "Korea", count: 1 },
    ]);
  });

  it("빈 목록이면 빈 배열", () => {
    expect(tally([], (r) => r.country)).toEqual([]);
  });
});

describe("decadeBucket", () => {
  it("연도를 10년 단위 버킷으로 만든다", () => {
    expect(decadeBucket(2024)).toBe("2020s");
    expect(decadeBucket(2019)).toBe("2010s");
    expect(decadeBucket(2000)).toBe("2000s");
  });

  it("연도가 없으면 unknown", () => {
    expect(decadeBucket(undefined)).toBe("unknown");
  });
});

describe("maxCount", () => {
  it("가장 큰 count 를 반환한다", () => {
    expect(
      maxCount([
        { key: "a", count: 3 },
        { key: "b", count: 7 },
        { key: "c", count: 1 },
      ]),
    ).toBe(7);
  });

  it("빈 배열이면 0", () => {
    expect(maxCount([])).toBe(0);
  });
});

describe("statFilterHref", () => {
  it("쿼리키와 값을 홈 필터 URL 로 만든다", () => {
    expect(statFilterHref("category", "general")).toBe("/?category=general");
    expect(statFilterHref("status", "commercial")).toBe(
      "/?status=commercial",
    );
  });

  it("공백·특수문자가 있는 국가명을 인코딩한다", () => {
    expect(statFilterHref("country", "United States")).toBe(
      "/?country=United%20States",
    );
  });

  it("만든 URL 의 값은 parseRobotFilters 가 그대로 되읽는다(왕복 일치)", () => {
    // decodeURIComponent 로 쿼리값을 복원해 홈 파서에 넣으면 원래 key 로 돌아와야 한다.
    const key = "United States";
    const href = statFilterHref("country", key);
    const raw = decodeURIComponent(href.split("=")[1]);
    expect(parseRobotFilters({ country: raw }).country).toBe(key);
  });
});

describe("commercialShare", () => {
  it("상용 비중을 올바로 계산한다", () => {
    const robots = [
      robot({ id: "1", status: "commercial" }),
      robot({ id: "2", status: "commercial" }),
      robot({ id: "3", status: "research" }),
      robot({ id: "4", status: "concept" }),
    ];
    expect(commercialShare(robots)).toEqual({
      commercial: 2,
      total: 4,
      pct: 50,
    });
  });

  it("빈 목록이면 0으로 떨어진다(0 나눗셈 방지)", () => {
    expect(commercialShare([])).toEqual({ commercial: 0, total: 0, pct: 0 });
  });
});

describe("numericDistribution", () => {
  it("최소·중앙값·최대와 개수를 구한다(홀수 개)", () => {
    expect(numericDistribution([175, 150, 200])).toEqual({
      count: 3,
      min: 150,
      median: 175,
      max: 200,
    });
  });

  it("짝수 개면 중앙값은 가운데 두 값의 평균(반올림)", () => {
    expect(numericDistribution([10, 20, 30, 45])).toEqual({
      count: 4,
      min: 10,
      median: 25, // (20+30)/2
      max: 45,
    });
    expect(numericDistribution([10, 15])?.median).toBe(13); // round(12.5)
  });

  it("undefined·비유한수는 제외하고 집계한다", () => {
    expect(numericDistribution([undefined, 100, Number.NaN, 50, Infinity])).toEqual({
      count: 2,
      min: 50,
      median: 75,
      max: 100,
    });
  });

  it("유효한 값이 없으면 null", () => {
    expect(numericDistribution([])).toBeNull();
    expect(numericDistribution([undefined, Number.NaN])).toBeNull();
  });

  it("입력 배열을 변형하지 않는다(정렬 부작용 없음)", () => {
    const input = [3, 1, 2];
    numericDistribution(input);
    expect(input).toEqual([3, 1, 2]);
  });
});

describe("statQueryHref", () => {
  it("검색(?q=) URL 을 만들고 공백·특수문자를 인코딩한다", () => {
    expect(statQueryHref("Boston Dynamics")).toBe("/?q=Boston%20Dynamics");
  });

  it("만든 URL 의 값은 parseRobotFilters 가 query 로 되읽는다(왕복 일치)", () => {
    const maker = "Unitree Robotics";
    const href = statQueryHref(maker);
    const raw = decodeURIComponent(href.split("=")[1]);
    expect(parseRobotFilters({ q: raw }).query).toBe(maker);
  });
});

describe("statusByCategory", () => {
  const robots: Robot[] = [
    robot({ id: "1", category: "industrial", status: "commercial" }),
    robot({ id: "2", category: "industrial", status: "research" }),
    robot({ id: "3", category: "industrial", status: "commercial" }),
    robot({ id: "4", category: "service", status: "concept" }),
    robot({ id: "5", category: "healthcare", status: "commercial" }),
  ];

  it("용도별 상태 교차 집계와 합계를 낸다", () => {
    const rows = statusByCategory(robots);
    const ind = rows.find((r) => r.category === "industrial")!;
    expect(ind).toMatchObject({ commercial: 2, research: 1, concept: 0, total: 3 });
    const svc = rows.find((r) => r.category === "service")!;
    expect(svc).toMatchObject({ commercial: 0, research: 0, concept: 1, total: 1 });
  });

  it("총합 많은 순 → 용도명 순으로 정렬한다", () => {
    const rows = statusByCategory(robots);
    expect(rows[0].category).toBe("industrial"); // total 3 으로 최다
    // healthcare·service 는 total 1 동점 → 용도명 알파벳순
    expect(rows.slice(1).map((r) => r.category)).toEqual(["healthcare", "service"]);
  });

  it("각 행의 상태 합은 total 과 같다(정합성)", () => {
    for (const r of statusByCategory(robots)) {
      expect(r.commercial + r.research + r.concept).toBe(r.total);
    }
  });

  it("빈 입력은 빈 배열", () => {
    expect(statusByCategory([])).toEqual([]);
  });
});
