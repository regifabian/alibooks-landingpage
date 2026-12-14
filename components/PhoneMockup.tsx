import Image from "next/image";
import type { ReactNode } from "react";
import { DELIVERY_FEE, SAMPLE_BOOKS as B, rupiah, type SampleBook } from "./books";
import {
  ArrowRightIcon,
  BookIcon,
  CartIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon,
  HelpIcon,
  HomeIcon,
  InfoIcon,
  LogoutIcon,
  MinusIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
  UserIcon,
} from "./icons";
import PhoneShell from "./PhoneShell";

/*
 * Mockup layar app Ali Books yang digambar dengan HTML/CSS (bukan screenshot),
 * jadi tetap tajam di semua ukuran dan tidak menampilkan data akun asli.
 *
 * Isi layar ditulis dengan ukuran asli di app (lebar 372 px), lalu PhoneShell
 * mengecilkannya. Jadi nilai di sini bisa dibandingkan langsung dengan Flutter.
 */

/** Bingkai HP untuk gambar statis. Ukurannya diatur dengan `--phone-scale`. */
export function PhoneFrame({
  children,
  label,
  className = "",
}: {
  children: ReactNode;
  /** Keterangan gambar untuk pembaca layar. */
  label: string;
  className?: string;
}) {
  return (
    <div role="img" aria-label={label} className={`shrink-0 ${className}`}>
      <PhoneShell>{children}</PhoneShell>
    </div>
  );
}

/* ───── Komponen bersama, nama dan ukurannya mengikuti lib/widgets/ ───── */

const NAV_ITEMS = [
  { key: "home", label: "Beranda" },
  { key: "catalog", label: "Katalog" },
  { key: "wishlist", label: "Wishlist" },
  { key: "profile", label: "Profile" },
] as const;

function NavBar({ active }: { active: (typeof NAV_ITEMS)[number]["key"] }) {
  return (
    <div className="grad-brand-subtle absolute inset-x-4 bottom-5 flex items-center justify-between rounded-full p-2 shadow-soft [--grad-angle:90deg]">
      {NAV_ITEMS.map((it) =>
        it.key === active ? (
          <div
            key={it.key}
            className="flex items-center gap-2 rounded-full bg-mint px-4 py-3 text-[13px] font-semibold text-forest"
          >
            <NavGlyph k={it.key} active />
            {it.label}
          </div>
        ) : (
          <div key={it.key} className="p-3 text-white/70">
            <NavGlyph k={it.key} />
          </div>
        ),
      )}
    </div>
  );
}

function NavGlyph({ k, active = false }: { k: string; active?: boolean }) {
  const props = { size: 22, fill: active ? "currentColor" : "none" };
  if (k === "home") return <HomeIcon {...props} />;
  if (k === "catalog") return <BookIcon {...props} />;
  if (k === "wishlist") return <HeartIcon {...props} />;
  return <UserIcon {...props} />;
}

function TabHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-2 px-5 pb-3 pt-12">
      <Image src="/logo.webp" alt="" width={36} height={36} />
      <div className="flex-1">
        <p className="font-display text-lg font-bold leading-tight text-forest">{title}</p>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>
      <span className="grad-brand-subtle grid h-11 w-11 place-items-center rounded-full text-white shadow-subtle">
        <CartIcon size={20} />
      </span>
    </div>
  );
}

function BookCard({ book, liked = false }: { book: SampleBook; liked?: boolean }) {
  return (
    <div className="w-40 shrink-0 rounded-card bg-white p-2.5 shadow-soft">
      <div className="relative">
        <Image
          src={book.cover}
          alt=""
          width={140}
          height={210}
          className="aspect-[2/3] w-full rounded-inner object-cover shadow-cover-small"
        />
        <span
          className={`absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full bg-white shadow-on-cover ${
            liked ? "text-danger" : "text-muted"
          }`}
        >
          <HeartIcon size={18} fill={liked ? "currentColor" : "none"} />
        </span>
      </div>
      <p className="mt-3 truncate text-sm font-bold">{book.title}</p>
      <p className="truncate text-xs text-muted">{book.author}</p>
      <div className="mt-1 flex items-center justify-between">
        <span className="font-display text-sm font-bold text-forest">{rupiah(book.price)}</span>
        <span className="grad-brand-subtle grid h-10 w-10 place-items-center rounded-full text-white">
          <CartIcon size={18} />
        </span>
      </div>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex h-11 items-center justify-between px-5">
      <p className="font-display text-base font-bold text-forest">{title}</p>
      <span className="text-[13px] font-semibold text-leaf">See All</span>
    </div>
  );
}

/* ───── Layar ───── */

/** Layar Beranda (home_screen.dart). */
export function HomeScreen() {
  return (
    <>
      <TabHeader title="Ali Books" subtitle="Pembaca Setia" />
      <div className="grad-brand relative mx-5 mt-4 rounded-panel p-5 text-white shadow-soft">
        <p className="text-xs text-white/95">Pilihan minggu ini</p>
        <p className="font-display mt-1 text-[22px] font-bold leading-tight">
          1% Lebih Baik
          <br />
          Setiap Hari
        </p>
        <span className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-mint px-5 text-sm font-semibold text-forest">
          View Book <ArrowRightIcon size={18} />
        </span>
        <Image
          src={B.atomicHabits.cover}
          alt=""
          width={112}
          height={168}
          className="absolute -top-3 right-5 aspect-[2/3] w-28 -rotate-6 rounded-inner object-cover shadow-cover"
        />
      </div>
      <div className="mt-4">
        <SectionHeader title="Categories" />
        <div className="flex gap-2 px-5 py-2">
          {["Mindset", "Communication", "Productivity"].map((c) => (
            <span
              key={c}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-white pl-2 pr-[18px] text-[13px] font-semibold shadow-subtle"
            >
              <Image src={`/categories/${c.toLowerCase()}.webp`} alt="" width={28} height={28} />
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-2">
        <SectionHeader title="Recommend" />
        <div className="flex gap-3 px-5 pt-1">
          <BookCard book={B.filosofiTeras} liked />
          <BookCard book={B.psychologyOfMoney} />
          <BookCard book={B.bicaraSeni} />
        </div>
      </div>
      <NavBar active="home" />
    </>
  );
}

/** Layar Katalog (catalog_screen.dart). */
export function CatalogScreen() {
  return (
    <>
      <TabHeader title="Catalog" />
      <div className="mx-5 flex h-12 shrink-0 items-center gap-3 rounded-full bg-white px-4 text-sm text-muted shadow-subtle">
        <SearchIcon size={20} />
        Search
      </div>
      <div className="mt-2 flex gap-2 px-5 py-2">
        {["All", "Mindset", "Communication", "Finance"].map((c, i) => (
          <span
            key={c}
            className={`flex h-11 shrink-0 items-center rounded-full px-[18px] text-[13px] font-semibold ${
              i === 0 ? "grad-brand-subtle text-white" : "bg-white shadow-subtle"
            }`}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 px-5 [&>*]:w-auto">
        <BookCard book={B.atomicHabits} />
        <BookCard book={B.beraniTidakDisukai} liked />
        <BookCard book={B.bodoAmat} />
        <BookCard book={B.bicaraSeni} />
      </div>
      <NavBar active="catalog" />
    </>
  );
}

const CART = [
  { book: B.filosofiTeras, qty: 1 },
  { book: B.psychologyOfMoney, qty: 1 },
  { book: B.bicaraSeni, qty: 2 },
];

/** Layar Keranjang (cart_screen.dart). */
export function CartScreen() {
  const subtotal = CART.reduce((sum, { book, qty }) => sum + book.price * qty, 0);
  return (
    <>
      <div className="flex items-center px-5 pb-3 pt-12">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-brand shadow-subtle">
          <ChevronLeftIcon size={18} strokeWidth={2.4} />
        </span>
        <p className="font-display flex-1 text-center text-lg font-bold text-forest">My Cart</p>
        <span className="w-11" />
      </div>
      <div className="space-y-3 px-5 pt-2">
        {CART.map(({ book, qty }) => (
          <div key={book.title} className="flex items-center gap-3 rounded-card bg-white p-3 shadow-soft">
            <Image
              src={book.cover}
              alt=""
              width={68}
              height={102}
              className="aspect-[2/3] w-[68px] rounded-thumb object-cover shadow-subtle"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start">
                <div className="min-w-0 flex-1 pt-2">
                  <p className="text-sm font-bold">{book.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{book.author}</p>
                </div>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-soft text-muted">
                  <CloseIcon size={14} strokeWidth={2.2} />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-display text-sm font-bold text-forest">{rupiah(book.price)}</span>
                <span className="flex items-center gap-1.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-mint text-forest">
                    <MinusIcon size={16} strokeWidth={2.2} />
                  </span>
                  <span className="font-display min-w-5 text-center text-base font-bold text-forest">
                    {qty}
                  </span>
                  <span className="grad-brand-subtle grid h-8 w-8 place-items-center rounded-full text-white">
                    <PlusIcon size={16} strokeWidth={2.2} />
                  </span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto rounded-t-panel bg-white px-5 pb-7 pt-4 text-[13px] shadow-bar">
        <p className="flex justify-between py-[3px] text-muted">
          Subtotal <span className="font-semibold text-ink">{rupiah(subtotal)}</span>
        </p>
        <p className="flex justify-between py-[3px] text-muted">
          Fee Delivery <span className="font-semibold text-ink">{rupiah(DELIVERY_FEE)}</span>
        </p>
        <p className="mt-2 flex items-center justify-between rounded-inner bg-surface-soft px-3 py-2.5 font-semibold">
          Total Amount
          <span className="font-display text-base font-bold text-forest">
            {rupiah(subtotal + DELIVERY_FEE)}
          </span>
        </p>
        <div className="grad-brand-subtle mt-3 grid h-12 place-items-center rounded-full text-sm font-semibold text-white [--grad-angle:105deg]">
          Checkout
        </div>
      </div>
    </>
  );
}

const MENU = [
  { icon: <PinIcon size={20} />, label: "Address" },
  { icon: <ReceiptIcon size={20} />, label: "Transaction History" },
  { icon: <HelpIcon size={20} />, label: "FAQ" },
  { icon: <InfoIcon size={20} />, label: "About App" },
];

/** Layar Profile (profile_screen.dart). */
export function ProfileScreen() {
  return (
    <>
      <div className="grad-brand flex flex-col items-center rounded-b-panel pb-9 pt-16 text-white">
        <span className="grid h-[90px] w-[90px] place-items-center rounded-full bg-mint text-moss">
          <UserIcon size={48} fill="currentColor" />
        </span>
        <div className="mt-3.5 flex items-center gap-2 pl-[38px]">
          <p className="font-display text-[22px] font-bold">Pembaca Setia</p>
          <span className="grid h-[30px] w-[30px] place-items-center rounded-full bg-white/15">
            <PencilIcon size={15} />
          </span>
        </div>
        <p className="mt-1 text-[13px] text-white/95">pembaca@email.com</p>
      </div>
      <div className="space-y-3 p-5">
        <div className="rounded-card bg-white py-2 shadow-soft">
          {MENU.map((m) => (
            <div key={m.label} className="flex items-center gap-3 px-4 py-2 text-forest">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-mint">{m.icon}</span>
              <span className="flex-1 text-sm font-semibold">{m.label}</span>
              <ChevronRightIcon size={16} strokeWidth={2.4} className="text-moss" />
            </div>
          ))}
        </div>
        <div className="grad-danger flex items-center gap-3 rounded-card px-4 py-3 text-white shadow-danger [--grad-angle:105deg]">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/18">
            <LogoutIcon size={20} />
          </span>
          <span className="flex-1 text-sm font-bold">Logout</span>
          <ChevronRightIcon size={16} strokeWidth={2.4} />
        </div>
      </div>
      <NavBar active="profile" />
    </>
  );
}
