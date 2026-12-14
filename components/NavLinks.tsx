"use client";

import { useActiveSection } from "@/components/useActiveSection";

/** Link navbar desktop. Section yang sedang dilihat ditandai garis bawah. */
export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const active = useActiveSection();

  return (
    <div className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          aria-current={l.href === `#${active}` ? "true" : undefined}
          className="transition-colors hover:text-brand"
        >
          <span className="nav-label">{l.label}</span>
        </a>
      ))}
    </div>
  );
}
