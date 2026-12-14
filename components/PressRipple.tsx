"use client";

import { useEffect } from "react";

/**
 * Efek ripple dari titik klik untuk semua elemen ber-class `btn-press`
 * (lihat globals.css). Cukup dipasang sekali; tidak menahan klik atau link.
 */
export default function PressRipple() {
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const button = (e.target as Element).closest<HTMLElement>(".btn-press");
      if (!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const rect = button.getBoundingClientRect();
      button.style.setProperty("--ripple-x", `${e.clientX - rect.left}px`);
      button.style.setProperty("--ripple-y", `${e.clientY - rect.top}px`);
      button.style.setProperty("--ripple-size", `${rect.width * 2}px`);
      button.animate(
        [
          { transform: "translate(-50%, -50%) scale(0)", opacity: 0.25 },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
        ],
        { duration: 550, easing: "ease-out", pseudoElement: "::after" },
      );
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
