import type { ReactNode } from "react";

const WIDTH = 388;
const HEIGHT = 820;

/**
 * Rangka HP bersama untuk mockup statis dan prototype. Isinya ditulis dengan
 * ukuran asli app (layar 372 x 804 px), lalu seluruhnya dikecilkan sebesar
 * variabel CSS `--phone-scale`.
 */
export default function PhoneShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{
        width: `calc(${WIDTH}px * var(--phone-scale))`,
        height: `calc(${HEIGHT}px * var(--phone-scale))`,
      }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left rounded-[52px] bg-ink p-2 shadow-[0_44px_80px_-32px_rgb(20_52_31/0.5)]"
        style={{ width: WIDTH, height: HEIGHT, transform: "scale(var(--phone-scale))" }}
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[44px] bg-background text-left text-ink">
          {children}
          <div className="pointer-events-none absolute left-1/2 top-3 z-50 h-4 w-4 -translate-x-1/2 rounded-full bg-ink" />
        </div>
      </div>
    </div>
  );
}
