import Image from "next/image";
import type { ReactNode } from "react";
import {
  CartIcon,
  HeartIcon,
  PinIcon,
  ReceiptIcon,
  SearchIcon,
  UserIcon,
} from "./icons";

/*
 * Mockup layar app Ali Books yang digambar dengan HTML/CSS (bukan screenshot),
 * jadi tetap tajam di semua ukuran dan tidak menampilkan data akun asli.
 */

const COVERS = [
  "#2f7a4b",
  "#c9853a",
  "#3c4f6b",
  "#b4553d",
  "#5a7d6e",
  "#8a6a9c",
];

function Cover({ i, className = "" }: { i: number; className?: string }) {
  const color = COVERS[i % COVERS.length];
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-x-[18%] top-[22%] space-y-[6%]">
        <div className="h-[5px] rounded-full bg-white/80" />
        <div className="h-[5px] w-2/3 rounded-full bg-white/60" />
      </div>
      <div className="absolute bottom-[14%] left-[18%] h-[4px] w-1/3 rounded-full bg-white/50" />
    </div>
  );
}

function Bar({ w, className = "" }: { w: string; className?: string }) {
  return <div className={`h-[6px] rounded-full ${className}`} style={{ width: w }} />;
}

/** Bingkai HP. */
export function PhoneFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative aspect-[9/19] w-[260px] rounded-[2.6rem] border-[10px] border-brand-dark bg-background shadow-2xl shadow-brand/30 ${className}`}
    >
      <div className="absolute left-1/2 top-2 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-brand-dark" />
      <div className="flex h-full flex-col overflow-hidden rounded-[2rem] text-[10px]">
        {children}
      </div>
    </div>
  );
}

function NavBar({ active }: { active: "home" | "catalog" | "wishlist" | "profile" }) {
  const items = [
    { key: "home", label: "Beranda" },
    { key: "catalog", label: "Katalog" },
    { key: "wishlist", label: "Wishlist" },
    { key: "profile", label: "Profile" },
  ] as const;
  return (
    <div className="mt-auto flex items-center justify-between bg-brand px-3 pb-4 pt-2.5 text-white/70">
      {items.map((it) =>
        it.key === active ? (
          <div
            key={it.key}
            className="flex items-center gap-1 rounded-full bg-mint px-2.5 py-1.5 font-semibold text-forest"
          >
            <NavGlyph k={it.key} />
            {it.label}
          </div>
        ) : (
          <div key={it.key} className="px-1.5">
            <NavGlyph k={it.key} />
          </div>
        ),
      )}
    </div>
  );
}

function NavGlyph({ k }: { k: string }) {
  const size = 13;
  if (k === "home")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      </svg>
    );
  if (k === "catalog")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
      </svg>
    );
  if (k === "wishlist") return <HeartIcon size={size} strokeWidth={2} />;
  return <UserIcon size={size} strokeWidth={2} />;
}

function TopBar({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between px-3.5 pb-2 pt-7">
      <div className="flex items-center gap-1.5">
        <Image src="/logo.webp" alt="" width={20} height={20} />
        <span className="text-[13px] font-bold text-brand">{title}</span>
      </div>
      <div className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white">
        <CartIcon size={13} />
      </div>
    </div>
  );
}

function BookCard({ i }: { i: number }) {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="relative bg-brand px-[14%]">
        <Cover i={i} className="aspect-[3/4]" />
        <div className="absolute left-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-white/80 text-brand">
          <HeartIcon size={9} strokeWidth={2.4} />
        </div>
      </div>
      <div className="space-y-1 p-1.5">
        <Bar w="80%" className="bg-ink/80" />
        <Bar w="55%" className="bg-muted/40" />
        <div className="flex items-center justify-between pt-0.5">
          <Bar w="40%" className="bg-ink/70" />
          <div className="grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
            <CartIcon size={8} strokeWidth={2.4} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Layar Beranda. */
export function HomeScreen() {
  return (
    <>
      <TopBar title="Ali Books" />
      <div className="mx-3 flex items-center gap-2 rounded-2xl bg-brand p-3 text-white">
        <div className="flex-1 space-y-1">
          <p className="text-[8px] text-white/70">Pilihan minggu ini</p>
          <p className="text-[11px] font-bold leading-tight">Bacaan baru untuk harimu</p>
          <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[8px] font-semibold text-brand">
            Lihat Buku →
          </span>
        </div>
        <Cover i={1} className="aspect-[3/4] w-12 rounded-md" />
      </div>
      <p className="px-3.5 pb-1.5 pt-3 text-[11px] font-bold">Kategori</p>
      <div className="flex justify-between px-3.5">
        {[0, 2, 3, 4].map((c) => (
          <div key={c} className="flex flex-col items-center gap-1">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-white">
              <div className="h-4 w-4 rounded-md" style={{ backgroundColor: COVERS[c] }} />
            </div>
            <Bar w="28px" className="bg-muted/40" />
          </div>
        ))}
      </div>
      <p className="px-3.5 pb-1.5 pt-3 text-[11px] font-bold">Rekomendasi</p>
      <div className="grid grid-cols-2 gap-2 px-3">
        <BookCard i={0} />
        <BookCard i={2} />
      </div>
      <NavBar active="home" />
    </>
  );
}

/** Layar Katalog. */
export function CatalogScreen() {
  return (
    <>
      <TopBar title="Katalog" />
      <div className="mx-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-muted">
        <SearchIcon size={11} />
        <span className="text-[9px]">Cari judul atau penulis</span>
      </div>
      <div className="flex gap-1.5 px-3 py-2.5">
        {["Semua", "Terbaru", "Populer"].map((c, i) => (
          <span
            key={c}
            className={`rounded-full px-2.5 py-1 text-[8px] font-medium ${
              i === 0 ? "bg-brand text-white" : "border border-black/10 bg-white text-ink"
            }`}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 px-3">
        <BookCard i={3} />
        <BookCard i={4} />
        <BookCard i={5} />
        <BookCard i={0} />
      </div>
      <NavBar active="catalog" />
    </>
  );
}

/** Layar Keranjang. */
export function CartScreen() {
  return (
    <>
      <div className="px-3.5 pb-3 pt-7 text-center text-[13px] font-bold text-brand">
        Keranjang
      </div>
      <div className="space-y-2 px-3">
        {[1, 3, 5].map((c, idx) => (
          <div key={c} className="flex items-center gap-2 rounded-xl bg-white p-2">
            <Cover i={c} className="aspect-[3/4] w-9 rounded-md" />
            <div className="flex-1 space-y-1">
              <Bar w="75%" className="bg-ink/80" />
              <Bar w="50%" className="bg-muted/40" />
              <Bar w="40%" className="bg-ink/70" />
            </div>
            <div className="flex items-center gap-1 text-[9px] font-semibold">
              <span className="grid h-4 w-4 place-items-center rounded bg-mint">−</span>
              {idx + 1}
              <span className="grid h-4 w-4 place-items-center rounded bg-brand text-white">+</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto space-y-1.5 rounded-t-2xl bg-white px-3.5 pb-5 pt-3">
        <div className="flex justify-between text-[9px] text-muted">
          <span>Subtotal</span>
          <span className="font-semibold text-ink">Rp 271.000</span>
        </div>
        <div className="flex justify-between text-[9px] text-muted">
          <span>Ongkir</span>
          <span className="font-semibold text-ink">Rp 12.000</span>
        </div>
        <div className="flex justify-between border-t border-black/5 pt-1.5 text-[10px] font-bold">
          <span>Total</span>
          <span>Rp 283.000</span>
        </div>
        <div className="mt-1 rounded-xl bg-brand py-2 text-center text-[10px] font-semibold text-white">
          Checkout
        </div>
      </div>
    </>
  );
}

/** Layar Profil. */
export function ProfileScreen() {
  const menu = [
    { icon: <PinIcon size={11} />, label: "Alamat" },
    { icon: <ReceiptIcon size={11} />, label: "Riwayat Transaksi" },
    { icon: <HeartIcon size={11} />, label: "Wishlist" },
  ];
  return (
    <>
      <div className="flex flex-col items-center rounded-b-3xl bg-brand pb-5 pt-9 text-white">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-white/80 text-mint">
          <UserIcon size={30} className="text-muted/50" />
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-[12px] font-bold">Pembaca Setia</span>
          <span className="grid h-4 w-4 place-items-center rounded-full bg-white/15 text-[7px]">✎</span>
        </div>
        <span className="text-[8px] text-white/70">pembaca@email.com</span>
      </div>
      <div className="space-y-2 px-3 pt-4">
        {menu.map((m) => (
          <div
            key={m.label}
            className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 font-semibold text-brand"
          >
            {m.icon}
            <span className="flex-1">{m.label}</span>
            <span className="text-brand/40">›</span>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 font-semibold text-danger-text">
          ↦ <span>Logout</span>
        </div>
      </div>
      <NavBar active="profile" />
    </>
  );
}
