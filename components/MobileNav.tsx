"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { useActiveSection } from "@/components/useActiveSection";

/**
 * Menu navigasi untuk layar kecil (di bawah `md`). Panelnya menempel di bawah
 * header, jadi komponen ini harus berada di dalam <header> yang sticky.
 * `children` tampil di bawah daftar link (tombol download).
 */
export default function MobileNav({
  links,
  children,
}: {
  links: { href: string; label: string }[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const closeAndFocus = () => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;

    // Kunci scroll halaman di belakang menu.
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    // Klik di bagian header lain, misalnya logo atau tombol Download.
    const onClick = (e: globalThis.MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    // Sama dengan breakpoint `md` Tailwind, saat link desktop muncul.
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    desktop.addEventListener("change", onResize);
    return () => {
      html.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  // Fokus tidak dikembalikan ke tombol di sini, supaya Tab berikutnya
  // berlanjut dari section yang dituju.
  const onPanelClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) setOpen(false);
  };

  const fade = "transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none";

  return (
    <div
      ref={rootRef}
      className="md:hidden"
      // Tab keluar dari menu: tutup, supaya fokus tidak tertutup panel.
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? closeAndFocus() : setOpen(true))}
        aria-expanded={open}
        aria-controls="menu-hp"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        className="btn-press -mr-2.5 flex h-11 w-11 items-center justify-center rounded-full text-brand hover:bg-brand/5"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {/* Latar redup. Menahan klik supaya tombol di belakangnya tidak ikut tertekan. */}
      <div
        aria-hidden="true"
        onClick={closeAndFocus}
        className={`absolute inset-x-0 top-full h-[calc(100dvh-4rem)] bg-brand-dark/25 ${fade} ${
          open ? "" : "invisible opacity-0"
        }`}
      />

      <div
        id="menu-hp"
        onClick={onPanelClick}
        className={`absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain rounded-b-3xl bg-paper px-5 pb-6 pt-3 shadow-xl shadow-brand-dark/10 ${fade} ${
          open ? "" : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <ul>
          {links.map((l) => (
            <li key={l.href} className="border-b border-black/5">
              <a
                href={l.href}
                aria-current={l.href === `#${active}` ? "true" : undefined}
                className="flex min-h-12 items-center font-medium text-brand transition-colors hover:text-brand-soft"
              >
                <span className="nav-label">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
