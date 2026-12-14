"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Navbar sticky. Setelah halaman digeser, latarnya menjadi putih blur. */
export default function SiteHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-200 ${
        scrolled ? "bg-white/80 shadow-soft backdrop-blur-md" : "bg-background"
      }`}
    >
      {children}
    </header>
  );
}
