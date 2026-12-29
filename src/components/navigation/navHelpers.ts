import type { PortalNavItem } from "./portalNav";

export interface BreadcrumbItem {
  label: string;
  href: string;
  current: boolean;
}

export function isNavItemActive(
  pathname: string,
  href: string,
  homeHref: string
): boolean {
  if (href === homeHref) {
    return pathname === href;
  }
  if (href === "/trainee/workouts" && pathname === "/trainee/workouts/strength") {
    return false;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function formatSegmentLabel(segment: string): string {
  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function buildBreadcrumbs(params: {
  pathname: string;
  homeHref: string;
  roleTitle: string;
  navItems: Pick<PortalNavItem, "label" | "href">[];
}): BreadcrumbItem[] {
  const { pathname, homeHref, roleTitle, navItems } = params;
  const cleanPath = (pathname || homeHref).split("?")[0].replace(/\/+$/, "") || "/";

  const crumbs: BreadcrumbItem[] = [
    {
      label: roleTitle,
      href: homeHref,
      current: cleanPath === homeHref,
    },
  ];

  if (cleanPath === homeHref) {
    return crumbs;
  }

  const matchedItem = navItems
    .filter((item) => item.href !== homeHref && isNavItemActive(cleanPath, item.href, homeHref))
    .sort((a, b) => b.href.length - a.href.length)[0];

  if (matchedItem) {
    const isExactMatch = cleanPath === matchedItem.href;
    crumbs.push({
      label: matchedItem.label,
      href: matchedItem.href,
      current: isExactMatch,
    });

    if (!isExactMatch && cleanPath.startsWith(`${matchedItem.href}/`)) {
      const rest = cleanPath.slice(matchedItem.href.length + 1).split("/").filter(Boolean);
      let acc = matchedItem.href;
      rest.forEach((seg, idx) => {
        acc = `${acc}/${seg}`;
        crumbs.push({
          label: formatSegmentLabel(seg),
          href: acc,
          current: idx === rest.length - 1,
        });
      });
    }
    return crumbs;
  }

  const segments = cleanPath.split("/").filter(Boolean);
  let acc = "";
  segments.forEach((seg, idx) => {
    acc = `${acc}/${seg}`;
    if (idx === 0 && acc === homeHref.split("/").slice(0, 2).join("/")) {
      return;
    }
    crumbs.push({
      label: formatSegmentLabel(seg),
      href: acc,
      current: idx === segments.length - 1,
    });
  });

  if (crumbs.length === 1) {
    crumbs[0].current = true;
  }
  return crumbs;
}
