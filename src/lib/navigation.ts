// 사이트 전역 내비게이션의 단일 출처(single source of truth).
// 헤더(SiteHeader)와 사이트맵(sitemap.ts), 테스트가 모두 이 목록을 참조한다.
// 새 섹션 페이지를 추가하면 여기 한 줄만 더하면 되고,
// i18n(nav.<key>) 누락은 navigation.test.ts 가 잡아준다.
export type NavItem = {
  href: string; // 라우트 경로 (예: "/guide")
  key: string; // i18n 키 (nav.<key>) 겸 식별자
  priority: number; // sitemap 우선순위(0~1)
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/guide", key: "guide", priority: 0.7 },
  { href: "/use-cases", key: "usecases", priority: 0.6 },
  { href: "/glossary", key: "glossary", priority: 0.6 },
  { href: "/faq", key: "faq", priority: 0.6 },
  { href: "/business", key: "business", priority: 0.6 },
  { href: "/market", key: "market", priority: 0.6 },
  { href: "/pricing", key: "pricing", priority: 0.6 },
  { href: "/brands", key: "brands", priority: 0.6 },
  { href: "/parts", key: "parts", priority: 0.6 },
  { href: "/suppliers", key: "suppliers", priority: 0.6 },
  { href: "/assembly", key: "assembly", priority: 0.6 },
  { href: "/software", key: "software", priority: 0.6 },
  { href: "/research", key: "research", priority: 0.6 },
  { href: "/models", key: "models", priority: 0.6 },
  { href: "/community", key: "community", priority: 0.6 },
  { href: "/timeline", key: "timeline", priority: 0.6 },
  { href: "/compare", key: "compare", priority: 0.6 },
  { href: "/stats", key: "stats", priority: 0.5 },
] as const;

/**
 * 현재 경로가 주어진 nav 항목에 속하는지 판단한다.
 * 정확히 일치하거나(`/parts`) 그 하위 경로(`/parts/actuators`)이면 활성으로 본다.
 * 헤더의 활성 하이라이트가 섹션 상세 페이지에서도 유지되도록 하는 것이 목적.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
