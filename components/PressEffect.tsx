"use client";

import { useEffect } from "react";

/** Sama dengan `pressable.dart` di app Flutter. */
const MIN_HOLD = 100;
const TOUCH_DELAY = 100;
const SLOP = 18;

/**
 * Efek tekan untuk semua elemen ber-class `press` (gayanya di globals.css):
 * memasang atribut `data-pressed` selama elemen ditekan. Cukup dipasang sekali.
 * Klik dan link tidak ditahan. Elemen terdalam yang menang, jadi tombol di
 * dalam card tidak ikut menekan card-nya. `press-none` menandai bagian card
 * yang tidak bisa diklik.
 */
export default function PressEffect() {
  useEffect(() => {
    let target: HTMLElement | null = null;
    let pointerId = -1;
    let start = { x: 0, y: 0 };
    let pressedAt = 0;
    let delay: number | undefined;

    const press = () => {
      window.clearTimeout(delay);
      delay = undefined;
      pressedAt = performance.now();
      target?.setAttribute("data-pressed", "");
    };
    // Ketukan cepat tetap terlihat minimal MIN_HOLD.
    const release = () => {
      const el = target;
      if (!el) return;
      if (delay !== undefined) press();
      target = null;
      const at = pressedAt;
      window.setTimeout(
        () => {
          // Elemen yang sama bisa sudah ditekan lagi.
          if (target !== el || pressedAt === at) el.removeAttribute("data-pressed");
        },
        Math.max(0, MIN_HOLD - (performance.now() - at)),
      );
    };
    const cancel = () => {
      window.clearTimeout(delay);
      delay = undefined;
      target?.removeAttribute("data-pressed");
      target = null;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      cancel();
      const el = (e.target as Element).closest<HTMLElement>(".press, .press-none");
      if (!el?.matches(".press") || el.matches(":disabled")) return;
      target = el;
      pointerId = e.pointerId;
      start = { x: e.clientX, y: e.clientY };
      // Di layar sentuh, pastikan dulu jarinya tidak sedang menggeser halaman.
      if (e.pointerType === "touch") delay = window.setTimeout(press, TOUCH_DELAY);
      else press();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId || !target) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > SLOP) cancel();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === pointerId) release();
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", cancel);
    document.addEventListener("dragstart", cancel);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", cancel);
      document.removeEventListener("dragstart", cancel);
    };
  }, []);

  return null;
}
