import type { NavigationItem } from "./types";

type NavigationKeyItem = {
  key: string;
  href: string;
  target?: "_blank";
};

// These are the navigation keys for translation
export const marketingNavigationKeys: NavigationKeyItem[] = [
  {
    key: "pricing",
    href: "/pricing",
  },
  {
    key: "blog",
    href: "/blog",
  },
  {
    key: "docs",
    href: "/docs",
    target: "_blank",
  },
  {
    key: "tools",
    href: "/tools",
  },
];

export const appNavigationKeys: NavigationKeyItem[] = [
  {
    key: "settings",
    href: "/settings",
  },
];

// Legacy exports for compatibility
export const marketingNavigation: NavigationItem[] = [
  {
    title: "Pricing",
    href: "/pricing",
  },
  {
    title: "Blog",
    href: "/blog",
  },
  {
    title: "Docs",
    href: "/docs",
    target: "_blank",
  },
  {
    title: "Tools",
    href: "/tools",
  },
];

export const appNavigation: NavigationItem[] = [
  {
    title: "Settings",
    href: "/settings",
  },
];
