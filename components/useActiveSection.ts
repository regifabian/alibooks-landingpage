import { useEffect, useState } from "react";

/**
 * Mengembalikan id section yang sedang dilihat, atau "" kalau tidak ada
 * (hero, atau section tanpa id). Dipakai menu navigasi desktop dan HP.
 */
export function useActiveSection() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    const inView = new Set<Element>();
    let atBottom = false;
    // Terisi selama scroll akibat klik link, supaya section yang hanya dilewati
    // tidak ikut menyala.
    let lock: number | undefined;

    const update = () => {
      if (lock !== undefined) return;
      // Section terakhir yang sudah masuk area pantau adalah section utama.
      const current = atBottom ? sections.at(-1) : sections.findLast((s) => inView.has(s));
      setActive(current?.id ?? "");
    };

    // Area pantau: dari bawah navbar sampai 40% tinggi layar.
    const navHeight = document.querySelector("body > header")?.clientHeight ?? 0;
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target);
          else inView.delete(e.target);
        }
        update();
      },
      { rootMargin: `-${navHeight}px 0px -60% 0px` },
    );
    sections.forEach((s) => sectionObserver.observe(s));

    // Di layar tinggi, halaman habis sebelum section terakhir mencapai area
    // pantau. Footer yang terlihat penuh berarti sudah di ujung bawah.
    const footerObserver = new IntersectionObserver(
      ([e]) => {
        atBottom = e.intersectionRatio >= 0.9;
        update();
      },
      { threshold: 0.9 },
    );
    const footer = document.querySelector("body > footer");
    if (footer) footerObserver.observe(footer);

    const unlock = () => {
      if (lock === undefined) return;
      window.clearTimeout(lock);
      lock = undefined;
      update();
    };
    // Berlaku untuk semua link ke section: navbar, hero, dan footer.
    const onClick = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest('a[href^="#"]');
      if (!link) return;
      window.clearTimeout(lock);
      // Cadangan kalau scrollend tidak terjadi (sudah di posisi tujuan, atau
      // browser belum mendukungnya).
      lock = window.setTimeout(unlock, 1500);
      setActive(link.getAttribute("href")!.slice(1));
    };

    document.addEventListener("click", onClick);
    document.addEventListener("scrollend", unlock);
    return () => {
      window.clearTimeout(lock);
      sectionObserver.disconnect();
      footerObserver.disconnect();
      document.removeEventListener("click", onClick);
      document.removeEventListener("scrollend", unlock);
    };
  }, []);

  return active;
}
