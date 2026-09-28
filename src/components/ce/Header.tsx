"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/design-system";
import { useTheme } from "./Theme";

export const NAV = [
  { href: "/", label: "Engine" },
  { href: "/#studio", label: "Studio" },
  { href: "/animation-library/", label: "Animation library" },
  { href: "/brand-story/", label: "Brand film" },
  { href: "/campaigns/", label: "Campaigns" },
  { href: "/templates/", label: "Templates" },
  { href: "/assets/", label: "Assets" },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const active = (href: string) => {
    if (href.includes("#")) return false;
    return href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""));
  };
  return (
    <header className="ce-header">
      <Link href="/" className="ce-header__brand" aria-label="PrivexLabs Creative Engine — home">
        <Wordmark mark size={17} />
      </Link>
      <nav className="ce-header__nav" aria-label="Sections">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="ce-navlink" aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
        ))}
      </nav>
      <button type="button" className="ce-btn ce-btn--sm" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
        {theme === "dark" ? "Light mode" : "Dark mode"}
      </button>
    </header>
  );
}
