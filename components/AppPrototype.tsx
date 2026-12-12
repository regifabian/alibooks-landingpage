"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { CartIcon, HeartIcon, PinIcon, ReceiptIcon, SearchIcon, UserIcon } from "./icons";

/*
 * Prototype interaktif app Ali Books.
 * Alur & fitur meniru app Flutter (lib/screens/*), tapi semua data hanya
 * contoh (dummy) dan tersimpan di memori browser — tidak terhubung ke database.
 */

/* ────────────────────────── Data contoh ────────────────────────── */

type Book = {
  id: number;
  title: string;
  author: string;
  price: number;
  category: string;
  color: string;
};

const CATEGORIES = ["Communication", "Finance", "Mindset", "Productivity"];
const COLORS = ["#2d6a45", "#c9853a", "#3c4f6b", "#b4553d", "#5a7d6e", "#8a6a9c", "#4a6fa5", "#9c6a4a"];
const PRICES = [89000, 75000, 120000, 64000, 98000, 55000, 110000, 82000];

const BOOKS: Book[] = PRICES.map((price, i) => ({
  id: i + 1,
  title: `Judul Buku ${i + 1}`,
  author: `Nama Penulis ${String.fromCharCode(65 + i)}`,
  price,
  category: CATEGORIES[i % CATEGORIES.length],
  color: COLORS[i],
}));

const bookById = (id: number) => BOOKS.find((b) => b.id === id)!;
const DELIVERY_FEE = 12000;
const rupiah = (n: number) => "Rp " + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

type Tab = "home" | "catalog" | "wishlist" | "profile";
const TABS: Tab[] = ["home", "catalog", "wishlist", "profile"];
const TAB_LABEL: Record<Tab, string> = {
  home: "Beranda",
  catalog: "Katalog",
  wishlist: "Wishlist",
  profile: "Profile",
};

type Route =
  | { name: "detail"; id: number }
  | { name: "cart" }
  | { name: "checkout"; orderId: string }
  | { name: "address" }
  | { name: "addressForm" }
  | { name: "history" }
  | { name: "order"; orderId: string }
  | { name: "faq" }
  | { name: "about" };

/**
 * Animasi perpindahan halaman, disamakan dengan app Flutter (utils/nav_utils.dart):
 * - none  : noAnimRoute — dipakai hampir semua halaman (detail buku, menu profil, dll.)
 * - slide : slideRoute — hanya Keranjang & form alamat dari popup "Alamat Belum Ada"
 * - fade  : MaterialPageRoute bawaan Android — halaman Checkout
 */
type RouteAnim = "none" | "slide" | "fade";

type Status = "pending" | "processing" | "completed" | "cancelled";
const STATUS_LABEL: Record<Status, string> = {
  pending: "Menunggu Pembayaran",
  processing: "Diproses",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};
const STATUS_STYLE: Record<Status, string> = {
  pending: "bg-blue-100 text-blue-700",
  processing: "bg-amber-100 text-amber-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
};

type Order = {
  id: string;
  date: string;
  items: { id: number; qty: number }[];
  status: Status;
  address: string;
};

type Address = {
  id: number;
  label: string;
  name: string;
  phone: string;
  detail: string;
  isDefault: boolean;
};

type DialogState = {
  icon: ReactNode;
  title: string;
  message: string;
  cancel?: string;
  confirm: string;
  danger?: boolean;
  onConfirm: () => void;
} | null;

const SEED_ORDERS: Order[] = [
  {
    id: "AB-0001",
    date: "1 Des 2026",
    items: [
      { id: 3, qty: 1 },
      { id: 6, qty: 2 },
    ],
    status: "completed",
    address: "Rumah · Jl. Contoh No. 1, Kota Contoh",
  },
];

const orderSubtotal = (o: Order) => o.items.reduce((s, it) => s + bookById(it.id).price * it.qty, 0);
const orderQty = (o: Order) => o.items.reduce((s, it) => s + it.qty, 0);

/* ────────────────────────── State bersama ────────────────────────── */

type Proto = {
  tab: Tab;
  tabAnim: "next" | "prev" | null;
  goTab: (t: Tab, how?: "tap" | "swipe") => void;
  push: (r: Route, anim?: RouteAnim) => void;
  pop: () => void;
  replace: (r: Route, anim?: RouteAnim) => void;
  cart: Record<number, number>;
  addToCart: (id: number, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  openCart: () => void;
  checkout: () => void;
  wishlist: number[];
  toggleWish: (id: number) => void;
  addresses: Address[];
  saveAddress: (a: Omit<Address, "id">) => void;
  deleteAddress: (id: number) => void;
  setDefaultAddress: (id: number) => void;
  orders: Order[];
  payOrder: (id: string) => void;
  cancelOrder: (id: string) => void;
  user: { name: string; email: string };
  setUser: (u: { name: string; email: string }) => void;
  editingProfile: boolean;
  setEditingProfile: (v: boolean) => void;
  catalogCategory: string;
  setCatalogCategory: (c: string) => void;
  showDialog: (d: DialogState) => void;
  showToast: (msg: string) => void;
  logout: () => void;
};

const ProtoContext = createContext<Proto | null>(null);
const useProto = () => useContext(ProtoContext)!;

/* ────────────────────────── Komponen kecil ────────────────────────── */

function Cover({ book, className = "" }: { book: Book; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-md ${className}`} style={{ backgroundColor: book.color }}>
      <div className="absolute inset-x-[18%] top-[22%] space-y-[8%]">
        <div className="h-[4px] rounded-full bg-white/80" />
        <div className="h-[4px] w-2/3 rounded-full bg-white/60" />
      </div>
      <div className="absolute bottom-[14%] left-[18%] h-[3px] w-1/3 rounded-full bg-white/50" />
    </div>
  );
}

function Svg({ d, size = 16, className = "" }: { d: string; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const ICON = {
  back: "m15 18-6-6 6-6",
  chevron: "m9 18 6-6-6-6",
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  book: "M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  check: "M20 6 9 17l-5-5",
};

function HeartFill({ active, size = 12 }: { active: boolean; size?: number }) {
  return <HeartIcon size={size} strokeWidth={2.2} fill={active ? "currentColor" : "none"} />;
}

function BackHeader({ title, right }: { title: string; right?: ReactNode }) {
  const { pop } = useProto();
  return (
    <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-8">
      <button
        onClick={pop}
        aria-label="Kembali"
        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white text-brand shadow-sm"
      >
        <Svg d={ICON.back} />
      </button>
      <p className="flex-1 text-center text-[13px] font-bold text-brand">{title}</p>
      <div className="grid w-8 place-items-center">{right}</div>
    </div>
  );
}

function TopBar({ title }: { title: string }) {
  const { openCart, cart } = useProto();
  const count = Object.values(cart).reduce((s, q) => s + q, 0);
  return (
    <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-8">
      <div className="flex items-center gap-1.5">
        <Image src="/logo.webp" alt="" width={22} height={22} />
        <span className="text-[14px] font-bold text-brand">{title}</span>
      </div>
      <button
        onClick={openCart}
        aria-label="Keranjang"
        className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand text-white"
      >
        <CartIcon size={14} />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[8px] font-bold text-brand-dark">
            {count}
          </span>
        )}
      </button>
    </div>
  );
}

function Scroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`no-scrollbar flex-1 overflow-y-auto overscroll-contain ${className}`}>{children}</div>;
}

function BookCard({ book }: { book: Book }) {
  const { push, wishlist, toggleWish, addToCart } = useProto();
  const liked = wishlist.includes(book.id);
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="relative bg-brand px-[16%] pt-2">
        <button onClick={() => push({ name: "detail", id: book.id })} className="block w-full cursor-pointer">
          <Cover book={book} className="aspect-[3/4] rounded-b-none" />
        </button>
        <button
          onClick={() => toggleWish(book.id)}
          aria-label="Wishlist"
          className="absolute left-1.5 top-1.5 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/90 text-brand"
        >
          <HeartFill active={liked} size={11} />
        </button>
      </div>
      <div className="p-2">
        <button onClick={() => push({ name: "detail", id: book.id })} className="block w-full cursor-pointer text-left">
          <p className="truncate text-[10.5px] font-semibold">{book.title}</p>
          <p className="truncate text-[9px] text-muted">{book.author}</p>
        </button>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[10px] font-bold text-brand">{rupiah(book.price)}</span>
          <button
            onClick={() => addToCart(book.id)}
            aria-label="Tambah ke keranjang"
            className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-brand text-white transition-transform active:scale-90"
          >
            <CartIcon size={11} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Stepper({ value, onChange, min = 1 }: { value: number; onChange: (v: number) => void; min?: number }) {
  return (
    <div className="flex items-center gap-2 text-[11px] font-semibold">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Kurangi"
        className="grid h-6 w-6 cursor-pointer place-items-center rounded-md bg-cloud"
      >
        −
      </button>
      <span className="w-3 text-center">{value}</span>
      <button
        onClick={() => onChange(value + 1)}
        aria-label="Tambah"
        className="grid h-6 w-6 cursor-pointer place-items-center rounded-md bg-brand text-white"
      >
        +
      </button>
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  className = "",
  variant = "brand",
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  variant?: "brand" | "outline" | "danger" | "accent";
}) {
  const styles = {
    brand: "bg-brand text-white",
    accent: "bg-accent text-brand-dark",
    outline: "border border-brand/25 bg-white text-brand",
    danger: "bg-red-600 text-white",
  }[variant];
  return (
    <button
      onClick={onClick}
      className={`w-full cursor-pointer rounded-xl py-2.5 text-[11px] font-semibold transition-transform active:scale-[0.98] ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold text-brand">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#d9d9d9] px-3 py-2 text-[11px] text-ink outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-brand/30"
      />
    </label>
  );
}

function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 pt-16 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-white text-brand/60">{icon}</div>
      <p className="mt-3 text-[12px] font-semibold">{title}</p>
      {text && <p className="mt-1 text-[10px] text-muted">{text}</p>}
      {action && <div className="mt-4 w-40">{action}</div>}
    </div>
  );
}

/* ────────────────────────── Welcome / Sign In / Sign Up ────────────────────────── */

function AuthFlow({ onDone, playIntro, start }: { onDone: () => void; playIntro: boolean; start: boolean }) {
  // Meniru welcome_screen.dart: logo muncul → teks "Ali Books" → kolom hijau
  // naik dari bawah (logo ikut bergeser ke atas). Ganti panel = kolom turun
  // keluar, lalu kolom berikutnya naik masuk.
  const [panel, setPanel] = useState<"welcome" | "signin" | "signup">("welcome");
  const [logoIn, setLogoIn] = useState(!playIntro);
  const [textIn, setTextIn] = useState(!playIntro);
  const [open, setOpen] = useState(false);
  const switching = useRef(false);
  const [username, setUsername] = useState("pembaca");
  const [email, setEmail] = useState("pembaca@gmail.com");
  const [password, setPassword] = useState("rahasia123");
  const [confirm, setConfirm] = useState("rahasia123");

  useEffect(() => {
    if (!start) return;
    const timers = playIntro
      ? [
          setTimeout(() => setLogoIn(true), 300),
          setTimeout(() => setTextIn(true), 1200),
          setTimeout(() => setOpen(true), 2200),
        ]
      : [setTimeout(() => setOpen(true), 150)];
    return () => timers.forEach(clearTimeout);
  }, [playIntro, start]);

  const switchTo = (next: typeof panel) => {
    if (switching.current || next === panel) return;
    switching.current = true;
    setOpen(false);
    setTimeout(() => {
      setPanel(next);
      setOpen(true);
      setTimeout(() => (switching.current = false), 650);
    }, 320);
  };

  const fields = "space-y-3 [&_span]:!text-white [&_span]:!font-medium";
  const pill = "w-full cursor-pointer rounded-full py-3 text-[12px] font-semibold transition-transform active:scale-[0.98]";

  return (
    <div className="flex h-full flex-col bg-mist">
      <div className="flex flex-1 flex-col items-center justify-center pt-6">
        <div className={`proto-logo ${logoIn ? "is-in" : ""}`}>
          <Image src="/logo.webp" alt="" width={80} height={80} />
        </div>
        <p className={`proto-brand -mt-2 text-[22px] font-bold text-brand ${textIn ? "is-in" : ""}`}>Ali Books</p>
      </div>

      <div className={`proto-sheet grid ${open ? "is-open" : ""}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="relative rounded-t-[2rem] bg-brand px-6 pb-9 pt-7 text-white">
            {panel === "welcome" && (
              <div className="text-center">
                <p className="text-[20px] font-bold">Welcome!</p>
                <p className="mt-2.5 text-[11px] leading-relaxed text-white/85">
                  Dari satu halaman, banyak hal bisa berubah. Temukan bukumu dan pesan dengan mudah di Ali Books
                </p>
                <div className="mt-7 flex gap-3">
                  <button onClick={() => switchTo("signin")} className={`${pill} bg-[#2d6a45] text-white`}>
                    Sign In
                  </button>
                  <button onClick={() => switchTo("signup")} className={`${pill} bg-white text-brand`}>
                    Sign Up
                  </button>
                </div>
              </div>
            )}

            {panel !== "welcome" && (
              <>
                <button
                  onClick={() => switchTo("welcome")}
                  aria-label="Kembali"
                  className="absolute left-4 top-6 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/10"
                >
                  <Svg d={ICON.back} size={14} />
                </button>
                <p className="mb-4 text-center text-[18px] font-bold">
                  {panel === "signin" ? "Welcome Back!" : "Register!"}
                </p>
                <div className={fields}>
                  {panel === "signup" && (
                    <Field label="Gmail" value={email} onChange={setEmail} placeholder="nama@gmail.com" />
                  )}
                  <Field label="Username" value={username} onChange={setUsername} placeholder="username" />
                  <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Minimal 8 karakter" />
                  {panel === "signup" && (
                    <Field label="Konfirmasi Password" type="password" value={confirm} onChange={setConfirm} placeholder="Ulangi password" />
                  )}
                </div>
                <button onClick={onDone} className={`${pill} mt-5 bg-[#2d6a45] text-white`}>
                  {panel === "signin" ? "Sign In" : "Sign Up"}
                </button>
                <p className="mt-3 text-center text-[10.5px] text-white/80">
                  {panel === "signin" ? "Don't have an account? " : "Already have an account? "}
                  <button
                    onClick={() => switchTo(panel === "signin" ? "signup" : "signin")}
                    className="cursor-pointer font-bold text-white"
                  >
                    {panel === "signin" ? "Sign Up" : "Sign In"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────── Tab: Beranda ────────────────────────── */

function HomeTab() {
  const { push, goTab, setCatalogCategory } = useProto();
  const featured = BOOKS[1];
  return (
    <>
      <TopBar title="Ali Books" />
      <Scroll className="pb-4">
        <div className="mx-3 flex items-center gap-3 rounded-2xl bg-brand p-3.5 text-white">
          <div className="flex-1">
            <p className="text-[9px] text-white/70">Pilihan minggu ini</p>
            <p className="mt-0.5 text-[13px] font-bold leading-tight">{featured.title}</p>
            <p className="text-[9px] text-white/70">{featured.author}</p>
            <button
              onClick={() => push({ name: "detail", id: featured.id })}
              className="mt-2 cursor-pointer rounded-full bg-white px-3 py-1 text-[9px] font-semibold text-brand"
            >
              View Book →
            </button>
          </div>
          <Cover book={featured} className="aspect-[3/4] w-14" />
        </div>

        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <p className="text-[12px] font-bold">Categories</p>
          <button
            onClick={() => {
              setCatalogCategory("All");
              goTab("catalog");
            }}
            className="cursor-pointer text-[10px] font-semibold text-brand-soft"
          >
            See All
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2 px-3">
          {CATEGORIES.map((c, i) => (
            <button
              key={c}
              onClick={() => {
                setCatalogCategory(c);
                goTab("catalog");
              }}
              className="flex cursor-pointer flex-col items-center gap-1"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white shadow-sm">
                <span className="h-5 w-5 rounded-md" style={{ backgroundColor: COLORS[i * 2] }} />
              </span>
              <span className="w-full truncate text-[8.5px] text-muted">{c}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <p className="text-[12px] font-bold">Recommend</p>
          <button
            onClick={() => {
              setCatalogCategory("All");
              goTab("catalog");
            }}
            className="cursor-pointer text-[10px] font-semibold text-brand-soft"
          >
            See All
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 px-3">
          {BOOKS.slice(0, 4).map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      </Scroll>
    </>
  );
}

/* ────────────────────────── Tab: Katalog ────────────────────────── */

function CatalogTab() {
  const { catalogCategory, setCatalogCategory } = useProto();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = BOOKS.filter(
    (b) =>
      (catalogCategory === "All" || b.category === catalogCategory) &&
      (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)),
  );
  return (
    <>
      <TopBar title="Catalog" />
      <div className="mx-3 flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-2 text-muted">
        <SearchIcon size={13} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-muted"
        />
      </div>
      <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-3 py-2.5">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCatalogCategory(c)}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[9.5px] font-medium transition-colors ${
              catalogCategory === c ? "bg-brand text-white" : "border border-black/10 bg-white text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <Scroll className="pb-4">
        {list.length === 0 ? (
          <Empty icon={<SearchIcon size={26} />} title="Tidak ada buku ditemukan" text="Coba kata kunci atau kategori lain." />
        ) : (
          <div className="grid grid-cols-2 gap-2.5 px-3">
            {list.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        )}
      </Scroll>
    </>
  );
}

/* ────────────────────────── Tab: Wishlist ────────────────────────── */

function WishlistTab() {
  const { wishlist, toggleWish, push, goTab } = useProto();
  const list = wishlist.map(bookById);
  return (
    <>
      <TopBar title="Wishlist" />
      <Scroll className="pb-4">
        {list.length === 0 ? (
          <Empty
            icon={<HeartIcon size={26} />}
            title="Wishlist masih kosong"
            text="Ketuk ikon hati pada buku untuk menyimpannya di sini."
            action={<PrimaryButton onClick={() => goTab("catalog")}>Lihat Katalog</PrimaryButton>}
          />
        ) : (
          <div className="space-y-2 px-3 pt-1">
            {list.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl bg-white p-2.5 shadow-sm">
                <button onClick={() => push({ name: "detail", id: b.id })} className="flex flex-1 cursor-pointer items-center gap-3 text-left">
                  <Cover book={b} className="aspect-[3/4] w-11" />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold">{b.title}</p>
                    <p className="truncate text-[9px] text-muted">{b.author}</p>
                    <p className="mt-1 text-[10px] font-bold text-brand">{rupiah(b.price)}</p>
                  </div>
                </button>
                <button
                  onClick={() => toggleWish(b.id)}
                  aria-label="Hapus dari wishlist"
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand/10 text-brand"
                >
                  <HeartFill active size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Scroll>
    </>
  );
}

/* ────────────────────────── Tab: Profile ────────────────────────── */

function ProfileTab() {
  const { user, setUser, push, showDialog, logout, showToast, editingProfile, setEditingProfile } = useProto();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");

  const startEdit = () => {
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setEditingProfile(true);
  };
  const save = () => {
    if (!name.trim()) return showToast("Username tidak boleh kosong.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return showToast("Format email tidak valid.");
    setUser({ name: name.trim(), email: email.trim() });
    setEditingProfile(false);
    showToast("Profil berhasil diperbarui");
  };

  const menu = [
    { icon: <PinIcon size={14} />, label: "Address", onClick: () => push({ name: "address" }) },
    { icon: <ReceiptIcon size={14} />, label: "Transaction History", onClick: () => push({ name: "history" }) },
    { icon: <Svg d={ICON.help} size={14} />, label: "FAQ", onClick: () => push({ name: "faq" }) },
    { icon: <Svg d={ICON.info} size={14} />, label: "About App", onClick: () => push({ name: "about" }) },
  ];

  return (
    <Scroll className="pb-4">
      <div
        className={`flex flex-col items-center rounded-b-[2rem] bg-brand px-4 pt-10 text-white transition-[padding] duration-500 ${
          editingProfile ? "pb-6" : "pb-5"
        }`}
      >
        <div className="grid h-16 w-16 place-items-center rounded-full bg-white/85">
          <UserIcon size={32} className="text-muted/60" />
        </div>
        {!editingProfile ? (
          <>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[14px] font-bold">{user.name}</span>
              <button
                onClick={startEdit}
                aria-label="Edit profil"
                className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/15"
              >
                <Svg d={ICON.edit} size={11} />
              </button>
            </div>
            <span className="text-[9.5px] text-white/70">{user.email}</span>
          </>
        ) : (
          <div className="proto-expand mt-3 w-full space-y-2 [&_span]:!text-white/90">
            <p className="text-center text-[9px] text-white/60">Ketuk foto untuk mengganti</p>
            <Field label="Username" value={name} onChange={setName} />
            <Field label="Gmail" value={email} onChange={setEmail} />
            <Field label="Password Baru" type="password" value={password} onChange={setPassword} placeholder="Kosongkan jika tidak diganti" />
            <div className="flex gap-2 pt-1">
              <PrimaryButton variant="danger" onClick={() => setEditingProfile(false)}>Cancel</PrimaryButton>
              <PrimaryButton variant="accent" onClick={save}>Save</PrimaryButton>
            </div>
          </div>
        )}
      </div>

      {!editingProfile && (
        <div className="space-y-2 px-3 pt-4">
          {menu.map((m) => (
            <button
              key={m.label}
              onClick={m.onClick}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-left text-[11px] font-semibold text-brand shadow-sm"
            >
              {m.icon}
              <span className="flex-1">{m.label}</span>
              <Svg d={ICON.chevron} size={13} className="text-brand/40" />
            </button>
          ))}
          <button
            onClick={() =>
              showDialog({
                icon: <Svg d={ICON.logout} size={22} />,
                title: "Konfirmasi Logout",
                message: "Apakah kamu yakin ingin keluar dari akun ini?",
                cancel: "Batal",
                confirm: "Ya, Logout",
                danger: true,
                onConfirm: logout,
              })
            }
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-left text-[11px] font-semibold text-red-600 shadow-sm"
          >
            <Svg d={ICON.logout} size={14} />
            Logout
          </button>
        </div>
      )}
    </Scroll>
  );
}

/* ────────────────────────── Detail buku ────────────────────────── */

function DetailScreen({ id }: { id: number }) {
  const { wishlist, toggleWish, addToCart, replace } = useProto();
  const book = bookById(id);
  const [qty, setQty] = useState(1);
  const liked = wishlist.includes(id);
  const others = BOOKS.filter((b) => b.id !== id).slice(0, 4);
  return (
    <div className="flex h-full flex-col">
      <BackHeader
        title="Detail Buku"
        right={
          <button
            onClick={() => toggleWish(id)}
            aria-label="Wishlist"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white text-brand shadow-sm"
          >
            <HeartFill active={liked} size={14} />
          </button>
        }
      />
      <Scroll className="pb-4">
        <div className="mx-3 flex justify-center rounded-2xl bg-brand py-5">
          <Cover book={book} className="aspect-[3/4] w-28 shadow-lg" />
        </div>
        <div className="px-4 pt-3">
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[9px] font-medium text-brand">{book.category}</span>
          <p className="mt-2 text-[15px] font-bold leading-tight">{book.title}</p>
          <p className="text-[10px] text-muted">{book.author}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[14px] font-bold text-brand">{rupiah(book.price)}</span>
            <Stepper value={qty} onChange={setQty} />
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-muted">
            Ini adalah deskripsi singkat untuk buku contoh. Di aplikasi asli, bagian ini berisi
            sinopsis buku yang diambil langsung dari database toko.
          </p>
        </div>
        <p className="px-4 pb-2 pt-4 text-[12px] font-bold">Recommend</p>
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-3">
          {others.map((b) => (
            <button
              key={b.id}
              onClick={() => replace({ name: "detail", id: b.id })}
              className="w-[72px] shrink-0 cursor-pointer text-left"
            >
              <Cover book={b} className="aspect-[3/4] w-full" />
              <p className="mt-1 truncate text-[9px] font-semibold">{b.title}</p>
            </button>
          ))}
        </div>
      </Scroll>
      <div className="flex shrink-0 items-center gap-3 rounded-t-2xl bg-white px-4 pb-5 pt-3">
        <div>
          <p className="text-[9px] text-muted">Total Amount</p>
          <p className="text-[13px] font-bold">{rupiah(book.price * qty)}</p>
        </div>
        <PrimaryButton onClick={() => addToCart(id, qty)} className="flex-1">
          <span className="inline-flex items-center gap-1.5">
            <CartIcon size={13} /> Add to Cart
          </span>
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ────────────────────────── Keranjang ────────────────────────── */

function CartScreen() {
  const { cart, setQty, checkout, showDialog, goTab } = useProto();
  const items = Object.entries(cart).map(([id, qty]) => ({ book: bookById(Number(id)), qty }));
  const subtotal = items.reduce((s, it) => s + it.book.price * it.qty, 0);
  const fee = items.length ? DELIVERY_FEE : 0;
  const total = subtotal + fee;

  return (
    <div className="flex h-full flex-col">
      <BackHeader title="My Cart" />
      {items.length === 0 ? (
        <Scroll>
          <Empty
            icon={<CartIcon size={26} />}
            title="Keranjangmu masih kosong"
            text="Yuk, cari buku yang ingin kamu baca."
            action={<PrimaryButton onClick={() => goTab("catalog")}>Lihat Katalog</PrimaryButton>}
          />
        </Scroll>
      ) : (
        <>
          <Scroll className="space-y-2 px-3 pb-3">
            {items.map(({ book, qty }) => (
              <div key={book.id} className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm">
                <Cover book={book} className="aspect-[3/4] w-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold">{book.title}</p>
                  <p className="truncate text-[9px] text-muted">{book.author}</p>
                  <p className="mt-0.5 text-[10px] font-bold text-brand">{rupiah(book.price)}</p>
                </div>
                <Stepper value={qty} min={0} onChange={(v) => setQty(book.id, v)} />
              </div>
            ))}
          </Scroll>
          <div className="shrink-0 space-y-1.5 rounded-t-2xl bg-white px-4 pb-5 pt-3">
            <div className="flex justify-between text-[10px] text-muted">
              <span>Subtotal</span>
              <span className="font-semibold text-ink">{rupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[10px] text-muted">
              <span>Fee Delivery</span>
              <span className="font-semibold text-ink">{rupiah(fee)}</span>
            </div>
            <div className="flex justify-between border-t border-black/5 pt-1.5 text-[11.5px] font-bold">
              <span>Total Amount</span>
              <span>{rupiah(total)}</span>
            </div>
            <PrimaryButton
              className="mt-1"
              onClick={() =>
                showDialog({
                  icon: <CartIcon size={22} />,
                  title: "Konfirmasi Checkout",
                  message: `Apakah kamu yakin ingin checkout pesanan ini dengan total ${rupiah(total)}?`,
                  cancel: "Batal",
                  confirm: "Ya, Checkout",
                  onConfirm: checkout,
                })
              }
            >
              Checkout
            </PrimaryButton>
          </div>
        </>
      )}
    </div>
  );
}

/* ────────────────────────── Checkout ────────────────────────── */

function OrderSummary({ order }: { order: Order }) {
  const { user } = useProto();
  const subtotal = orderSubtotal(order);
  return (
    <div className="space-y-2.5 rounded-xl bg-white p-3.5 text-[10px] shadow-sm">
      <div className="flex justify-between">
        <span className="text-muted">Pemesan</span>
        <span className="font-semibold">{user.name}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted">Tanggal</span>
        <span className="font-semibold">{order.date}</span>
      </div>
      <div>
        <span className="text-muted">Alamat Pengiriman</span>
        <p className="mt-0.5 font-semibold">{order.address}</p>
      </div>
      <div className="space-y-1.5 border-t border-black/5 pt-2.5">
        {order.items.map((it) => {
          const b = bookById(it.id);
          return (
            <div key={it.id} className="flex items-center gap-2">
              <Cover book={b} className="aspect-[3/4] w-6" />
              <span className="flex-1 truncate">{b.title}</span>
              <span className="text-muted">
                {it.qty} x {rupiah(b.price)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="space-y-1 border-t border-black/5 pt-2.5">
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span className="font-semibold text-ink">{rupiah(subtotal)}</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>Fee Delivery</span>
          <span className="font-semibold text-ink">{rupiah(DELIVERY_FEE)}</span>
        </div>
        <div className="flex justify-between text-[11px] font-bold">
          <span>Total Amount</span>
          <span>{rupiah(subtotal + DELIVERY_FEE)}</span>
        </div>
      </div>
    </div>
  );
}

function CheckoutScreen({ orderId }: { orderId: string }) {
  const { orders, payOrder, replace } = useProto();
  const order = orders.find((o) => o.id === orderId)!;
  const [paying, setPaying] = useState(false);

  // Simulasi halaman Midtrans: tunggu sebentar, lalu anggap sudah dibayar.
  useEffect(() => {
    if (!paying) return;
    const t = setTimeout(() => {
      payOrder(orderId);
      replace({ name: "order", orderId });
    }, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paying]);

  if (paying) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
        <p className="text-[11px] font-medium text-muted">Simulasi pembayaran Midtrans...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <BackHeader title="Checkout" />
      <Scroll className="px-3 pb-3">
        <OrderSummary order={order} />
      </Scroll>
      <div className="shrink-0 space-y-2 px-3 pb-5 pt-1">
        <p className="text-center text-[9px] text-muted">
          Pembayaran lewat Midtrans: QRIS, e-wallet, atau virtual account.
        </p>
        <PrimaryButton onClick={() => setPaying(true)}>Bayar Sekarang</PrimaryButton>
      </div>
    </div>
  );
}

/* ────────────────────────── Alamat ────────────────────────── */

function AddressScreen() {
  const { addresses, push, setDefaultAddress, deleteAddress, showDialog } = useProto();
  return (
    <div className="flex h-full flex-col">
      <BackHeader title="Address" />
      <Scroll className="px-3 pb-3">
        {addresses.length === 0 ? (
          <Empty icon={<PinIcon size={26} />} title="Belum ada alamat" text='Tekan tombol "Add New Address" untuk menambahkan.' />
        ) : (
          <div className="space-y-2">
            {addresses.map((a) => (
              <div key={a.id} className="rounded-xl bg-white p-3 text-[10px] shadow-sm">
                <div className="flex items-center gap-1.5">
                  <PinIcon size={12} className="text-brand" />
                  <span className="text-[11px] font-bold text-brand">{a.label}</span>
                  {a.isDefault && (
                    <span className="ml-auto rounded-full bg-accent/30 px-2 py-0.5 text-[8.5px] font-semibold text-brand">Default</span>
                  )}
                </div>
                <p className="mt-1 font-semibold">
                  {a.name} · {a.phone}
                </p>
                <p className="text-muted">{a.detail}</p>
                <div className="mt-2 flex gap-3 border-t border-black/5 pt-2 font-semibold">
                  {!a.isDefault && (
                    <button onClick={() => setDefaultAddress(a.id)} className="cursor-pointer text-brand-soft">
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() =>
                      showDialog({
                        icon: <Svg d={ICON.trash} size={22} />,
                        title: "Hapus Alamat",
                        message: `Yakin ingin menghapus alamat "${a.label}"?`,
                        cancel: "Batal",
                        confirm: "Hapus",
                        danger: true,
                        onConfirm: () => deleteAddress(a.id),
                      })
                    }
                    className="ml-auto cursor-pointer text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Scroll>
      <div className="shrink-0 px-3 pb-5 pt-1">
        <PrimaryButton onClick={() => push({ name: "addressForm" })}>+ Add New Address</PrimaryButton>
      </div>
    </div>
  );
}

function AddressFormScreen() {
  const { addresses, saveAddress, user } = useProto();
  const first = addresses.length === 0;
  const [label, setLabel] = useState(first ? "Home" : "Office");
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState("0812-0000-0000");
  const [detail, setDetail] = useState("Jl. Contoh No. 1, Kota Contoh");
  const [isDefault, setIsDefault] = useState(first);

  return (
    <div className="flex h-full flex-col">
      <BackHeader title="Add New Address" />
      <Scroll className="space-y-3 px-4 pb-3">
        <div>
          <p className="mb-1 text-[10px] font-semibold text-brand">Label Alamat</p>
          <div className="flex gap-1.5">
            {["Home", "Office", "Other"].map((l) => (
              <button
                key={l}
                onClick={() => setLabel(l)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[10px] font-medium ${
                  label === l ? "bg-brand text-white" : "border border-black/10 bg-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <p className="text-[11px] font-bold">Kontak Penerima</p>
        <Field label="Nama penerima" value={name} onChange={setName} />
        <Field label="Nomor handphone" value={phone} onChange={setPhone} />
        <p className="text-[11px] font-bold">Detail Alamat</p>
        <Field label="Alamat lengkap" value={detail} onChange={setDetail} />
        <button
          onClick={() => !first && setIsDefault(!isDefault)}
          className={`flex w-full items-center gap-2 rounded-xl bg-white p-3 text-left text-[10px] ${first ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
          <span className="flex-1">
            <span className="block font-semibold">Jadikan alamat utama (Default)</span>
            {first && <span className="text-[9px] text-muted">Alamat pertama otomatis jadi alamat utama (Default)</span>}
          </span>
          <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${isDefault ? "bg-brand" : "bg-black/20"} ${first ? "opacity-60" : ""}`}>
            <span className={`h-4 w-4 rounded-full bg-white transition-transform ${isDefault ? "translate-x-4" : ""}`} />
          </span>
        </button>
      </Scroll>
      <div className="shrink-0 px-3 pb-5 pt-1">
        <PrimaryButton
          onClick={() =>
            saveAddress({
              label,
              name: name || user.name,
              phone: phone || "-",
              detail: detail || "-",
              isDefault: first || isDefault,
            })
          }
        >
          Save Address
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ────────────────────────── Riwayat transaksi ────────────────────────── */

function HistoryScreen() {
  const { orders, push } = useProto();
  const [filter, setFilter] = useState<"all" | Status>("all");
  const list = orders.filter((o) => filter === "all" || o.status === filter);
  return (
    <div className="flex h-full flex-col">
      <BackHeader title="Transaction History" />
      <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-2.5">
        {(["all", "pending", "processing", "completed", "cancelled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[9.5px] font-medium ${
              filter === s ? "bg-brand text-white" : "border border-black/10 bg-white"
            }`}
          >
            {s === "all" ? "Semua" : STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      <Scroll className="space-y-2 px-3 pb-4">
        {list.length === 0 ? (
          <Empty icon={<ReceiptIcon size={26} />} title="Belum ada transaksi" text="Coba pilih filter status yang lain." />
        ) : (
          list.map((o) => {
            const first = bookById(o.items[0].id);
            const others = o.items.length - 1;
            return (
              <button
                key={o.id}
                onClick={() => push({ name: "order", orderId: o.id })}
                className="block w-full cursor-pointer rounded-xl bg-white p-3 text-left text-[10px] shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{o.id}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[8.5px] font-semibold ${STATUS_STYLE[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </div>
                <p className="text-[9px] text-muted">{o.date}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Cover book={first} className="aspect-[3/4] w-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{first.title}</p>
                    <p className="text-muted">
                      {o.items[0].qty} x {rupiah(first.price)}
                    </p>
                    {others > 0 && <p className="text-[9px] text-muted">+{others} buku lainnya</p>}
                  </div>
                </div>
                <div className="mt-2 flex justify-between border-t border-black/5 pt-2">
                  <span className="text-muted">Total ({orderQty(o)} buku)</span>
                  <span className="font-bold">{rupiah(orderSubtotal(o) + DELIVERY_FEE)}</span>
                </div>
              </button>
            );
          })
        )}
      </Scroll>
    </div>
  );
}

function OrderDetailScreen({ orderId }: { orderId: string }) {
  const { orders, replace, cancelOrder, showDialog } = useProto();
  const order = orders.find((o) => o.id === orderId)!;
  return (
    <div className="flex h-full flex-col">
      <BackHeader title="Detail Transaksi" />
      <Scroll className="px-3 pb-3">
        <div className="mb-2 flex items-center justify-between rounded-xl bg-white p-3 text-[10px] shadow-sm">
          <span className="font-bold">{order.id}</span>
          <span className={`rounded-full px-2 py-0.5 text-[8.5px] font-semibold ${STATUS_STYLE[order.status]}`}>
            {STATUS_LABEL[order.status]}
          </span>
        </div>
        <OrderSummary order={order} />
      </Scroll>
      {order.status === "pending" && (
        <div className="shrink-0 space-y-2 px-3 pb-5 pt-1">
          <PrimaryButton onClick={() => replace({ name: "checkout", orderId: order.id }, "fade")}>Bayar Sekarang</PrimaryButton>
          <PrimaryButton
            variant="danger"
            onClick={() =>
              showDialog({
                icon: <Svg d={ICON.alert} size={22} />,
                title: "Batalkan Pesanan",
                message: `Yakin ingin membatalkan pesanan ${order.id}? Pesanan yang dibatalkan tidak bisa dikembalikan.`,
                cancel: "Batal",
                confirm: "Ya, Batalkan",
                danger: true,
                onConfirm: () => cancelOrder(order.id),
              })
            }
          >
            Batalkan Pesanan
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────── FAQ & About ────────────────────────── */

const PROTO_FAQ = [
  ["Bagaimana cara mencari buku?", "Buka tab Katalog, lalu ketik judul atau nama penulis di kolom Search, atau pilih kategori."],
  ["Apa fungsi Wishlist?", "Wishlist menyimpan buku yang kamu sukai supaya mudah ditemukan lagi nanti."],
  ["Bagaimana cara memesan buku?", "Tambahkan buku ke keranjang, tekan Checkout, lalu Bayar Sekarang."],
  ["Bagaimana cara membayar pesanan?", "Bayar lewat Midtrans dengan QRIS, e-wallet, atau virtual account. Statusnya berubah otomatis setelah pembayaran diterima."],
  ["Di mana saya bisa melihat riwayat pesanan?", "Buka Profile → Transaction History."],
  ["Bagaimana cara mengubah alamat?", "Buka Profile → Address untuk menambah, menghapus, atau mengganti alamat utama."],
];

function FaqScreen() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex h-full flex-col">
      <BackHeader title="FAQ" />
      <Scroll className="space-y-2 px-3 pb-4">
        {PROTO_FAQ.map(([q, a], i) => (
          <button
            key={q}
            onClick={() => setOpen(open === i ? null : i)}
            className="block w-full cursor-pointer rounded-xl bg-white p-3 text-left text-[10.5px] shadow-sm"
          >
            <span className="flex items-center justify-between gap-2 font-semibold">
              {q}
              <span className={`text-brand transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
            </span>
            {open === i && <span className="mt-1.5 block text-[10px] leading-relaxed text-muted">{a}</span>}
          </button>
        ))}
      </Scroll>
    </div>
  );
}

function AboutScreen() {
  return (
    <div className="flex h-full flex-col">
      <BackHeader title="About App" />
      <div className="flex flex-1 flex-col items-center px-6 pt-10 text-center">
        <Image src="/logo.webp" alt="" width={72} height={72} />
        <p className="mt-2 text-[18px] font-bold text-brand">Ali Books</p>
        <p className="text-[10px] text-muted">Version 1.0.0</p>
        <p className="mt-4 text-[10.5px] leading-relaxed text-muted">
          Aplikasi toko buku untuk mencari, menyimpan, dan memesan buku dengan mudah.
        </p>
        <p className="mt-auto pb-6 text-[9px] text-muted">Made by Kelompok 1 | 2026</p>
      </div>
    </div>
  );
}

/* ────────────────────────── Dialog & Toast ────────────────────────── */

function Dialog({ state, onClose }: { state: NonNullable<DialogState>; onClose: () => void }) {
  return (
    <div className="proto-fade absolute inset-0 z-40 grid place-items-center bg-black/40 px-6">
      <div className="proto-pop w-full rounded-2xl bg-white p-4 text-center shadow-xl">
        <span
          className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${
            state.danger ? "bg-red-100 text-red-600" : "bg-brand/10 text-brand"
          }`}
        >
          {state.icon}
        </span>
        <p className="mt-2 text-[13px] font-bold">{state.title}</p>
        <p className="mt-1 text-[10px] leading-relaxed text-muted">{state.message}</p>
        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className={`flex-1 cursor-pointer whitespace-nowrap rounded-xl py-2 text-[10.5px] font-semibold ${
              state.danger ? "bg-cloud text-ink" : "bg-red-600 text-white"
            }`}
          >
            {state.cancel ?? "Batal"}
          </button>
          <button
            onClick={() => {
              onClose();
              state.onConfirm();
            }}
            className={`flex-1 cursor-pointer whitespace-nowrap rounded-xl py-2 text-[10.5px] font-semibold text-white ${
              state.danger ? "bg-red-600" : "bg-brand-soft"
            }`}
          >
            {state.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────── Navbar ────────────────────────── */

function NavBar() {
  const { tab, goTab } = useProto();
  const glyph = (t: Tab) =>
    t === "home" ? (
      <Svg d={ICON.home} size={15} />
    ) : t === "catalog" ? (
      <Svg d={ICON.book} size={15} />
    ) : t === "wishlist" ? (
      <HeartIcon size={15} strokeWidth={2} />
    ) : (
      <UserIcon size={15} strokeWidth={2} />
    );
  return (
    <div className="proto-nav-in flex shrink-0 items-center justify-between bg-brand px-3 pb-5 pt-2.5 text-white/70">
      {TABS.map((t) => (
        <button
          key={t}
          onClick={() => goTab(t)}
          aria-label={TAB_LABEL[t]}
          className={`flex cursor-pointer items-center gap-1 rounded-full py-1.5 text-[10px] font-semibold transition-all duration-300 ${
            t === tab ? "bg-accent px-3 text-brand-dark" : "px-2 hover:text-white"
          }`}
        >
          {glyph(t)}
          {t === tab && <span>{TAB_LABEL[t]}</span>}
        </button>
      ))}
    </div>
  );
}

/* ────────────────────────── Shell utama ────────────────────────── */

function MainShell() {
  const { tab, tabAnim, goTab, editingProfile } = useProto();
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const onDown = (e: ReactPointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onUp = (e: ReactPointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s || editingProfile) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = TABS.indexOf(tab) + (dx < 0 ? 1 : -1);
    if (i < 0 || i >= TABS.length) return;
    swiped.current = true;
    setTimeout(() => (swiped.current = false), 300);
    goTab(TABS[i], "swipe");
  };

  const panels: Record<Tab, ReactNode> = {
    home: <HomeTab />,
    catalog: <CatalogTab />,
    wishlist: <WishlistTab />,
    profile: <ProfileTab />,
  };

  return (
    <div className="proto-fade flex h-full flex-col bg-mist">
      <div
        className="relative flex-1 overflow-hidden"
        style={{ touchAction: "pan-y" }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (start.current = null)}
        onClickCapture={(e) => {
          if (swiped.current) {
            e.stopPropagation();
            e.preventDefault();
            swiped.current = false;
          }
        }}
      >
        {TABS.map((t) => (
          <div
            key={t}
            className={`absolute inset-0 flex-col ${t === tab ? "flex" : "hidden"} ${
              t === tab && tabAnim ? `proto-tab-${tabAnim}` : ""
            }`}
          >
            {panels[t]}
          </div>
        ))}
      </div>
      {!editingProfile && <NavBar />}
    </div>
  );
}

function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case "detail":
      return <DetailScreen id={route.id} />;
    case "cart":
      return <CartScreen />;
    case "checkout":
      return <CheckoutScreen orderId={route.orderId} />;
    case "address":
      return <AddressScreen />;
    case "addressForm":
      return <AddressFormScreen />;
    case "history":
      return <HistoryScreen />;
    case "order":
      return <OrderDetailScreen orderId={route.orderId} />;
    case "faq":
      return <FaqScreen />;
    case "about":
      return <AboutScreen />;
  }
}

/* ────────────────────────── HP prototype ────────────────────────── */

function PrototypePhone({ start }: { start: boolean }) {
  const [signedIn, setSignedIn] = useState(false);
  const [introPlayed, setIntroPlayed] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [tabAnim, setTabAnim] = useState<"next" | "prev" | null>(null);
  const [stack, setStack] = useState<{ route: Route; key: number; anim: RouteAnim }[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({ 1: 1, 4: 2, 7: 1 });
  const [wishlist, setWishlist] = useState<number[]>([3, 6]);
  const [addresses, setAddresses] = useState<Address[]>([
    { id: 1, label: "Home", name: "pembaca", phone: "0812-0000-0000", detail: "Jl. Contoh No. 1, Kota Contoh", isDefault: true },
  ]);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [user, setUser] = useState({ name: "pembaca", email: "pembaca@gmail.com" });
  const [editingProfile, setEditingProfile] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState("All");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [toast, setToast] = useState<{ msg: string; key: number } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const routeKey = useRef(0);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  const push = (route: Route, anim: RouteAnim = "none") =>
    setStack((s) => [...s, { route, anim, key: ++routeKey.current }]);
  const replace = (route: Route, anim: RouteAnim = "none") =>
    setStack((s) => [...s.slice(0, -1), { route, anim, key: ++routeKey.current }]);
  const pop = () => {
    if (leaving) return;
    const top = stack[stack.length - 1];
    if (!top || top.anim === "none") return setStack((s) => s.slice(0, -1));
    setLeaving(true);
    setTimeout(() => {
      setStack((s) => s.slice(0, -1));
      setLeaving(false);
    }, top.anim === "slide" ? 300 : 200);
  };
  const goTab = (t: Tab, how: "tap" | "swipe" = "tap") => {
    setTabAnim(how === "swipe" ? (TABS.indexOf(t) > TABS.indexOf(tab) ? "next" : "prev") : null);
    setStack([]);
    setTab(t);
    if (t !== "profile") setEditingProfile(false);
  };

  const requireAddress = (action: () => void) => {
    if (addresses.length) return action();
    setDialog({
      icon: <PinIcon size={22} />,
      title: "Alamat Belum Ada",
      message: "Kamu harus menambahkan alamat pengiriman terlebih dahulu sebelum berbelanja.",
      cancel: "Nanti",
      confirm: "Tambah Alamat",
      onConfirm: () => push({ name: "addressForm" }, "slide"),
    });
  };

  const ctx: Proto = {
    tab,
    tabAnim,
    goTab,
    push,
    pop,
    replace,
    cart,
    addToCart: (id, qty = 1) =>
      requireAddress(() => {
        setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + qty }));
        showToast(`Buku "${bookById(id).title}" ditambahkan ke keranjang`);
      }),
    setQty: (id, qty) =>
      setCart((c) => {
        const next = { ...c };
        if (qty <= 0) delete next[id];
        else next[id] = qty;
        return next;
      }),
    openCart: () => requireAddress(() => push({ name: "cart" }, "slide")),
    checkout: () => {
      const id = `AB-${String(orders.length + 1).padStart(4, "0")}`;
      const addr = addresses.find((a) => a.isDefault) ?? addresses[0];
      const order: Order = {
        id,
        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
        items: Object.entries(cart).map(([bid, qty]) => ({ id: Number(bid), qty })),
        status: "pending",
        address: addr ? `${addr.label} · ${addr.detail}` : "-",
      };
      setOrders((o) => [order, ...o]);
      setCart({});
      replace({ name: "checkout", orderId: id }, "fade");
    },
    wishlist,
    toggleWish: (id) => {
      const has = wishlist.includes(id);
      setWishlist((w) => (has ? w.filter((x) => x !== id) : [...w, id]));
      showToast(has ? "Dihapus dari wishlist" : "Ditambahkan ke wishlist");
    },
    addresses,
    saveAddress: (a) => {
      setAddresses((list) => {
        const base = a.isDefault ? list.map((x) => ({ ...x, isDefault: false })) : list;
        return [...base, { ...a, id: Date.now() }];
      });
      pop();
      showToast("Alamat berhasil ditambahkan");
    },
    deleteAddress: (id) => {
      setAddresses((list) => {
        const rest = list.filter((x) => x.id !== id);
        if (rest.length && !rest.some((x) => x.isDefault)) rest[0] = { ...rest[0], isDefault: true };
        return rest;
      });
      showToast("Alamat dihapus");
    },
    setDefaultAddress: (id) => {
      setAddresses((list) => list.map((x) => ({ ...x, isDefault: x.id === id })));
      showToast("Alamat utama diperbarui");
    },
    orders,
    payOrder: (id) => {
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: "processing" } : o)));
      showToast("Pembayaran berhasil (simulasi)");
    },
    cancelOrder: (id) => {
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)));
      showToast(`Pesanan ${id} dibatalkan`);
    },
    user,
    setUser,
    editingProfile,
    setEditingProfile,
    catalogCategory,
    setCatalogCategory,
    showDialog: setDialog,
    showToast,
    logout: () => {
      setSignedIn(false);
      setIntroPlayed(true);
      setStack([]);
      setTab("home");
      setEditingProfile(false);
    },
  };

  return (
    <ProtoContext.Provider value={ctx}>
      <div className="relative h-[640px] w-[310px] max-w-full select-none rounded-[2.8rem] border-[10px] border-brand-dark bg-mist shadow-2xl shadow-brand/30">
        <div className="absolute left-1/2 top-2 z-50 h-4 w-4 -translate-x-1/2 rounded-full bg-brand-dark" />
        <div className="relative h-full overflow-hidden rounded-[2.1rem] text-[11px] text-ink">
          {!signedIn ? (
            <AuthFlow start={start} playIntro={!introPlayed} onDone={() => setSignedIn(true)} />
          ) : (
            <>
              <MainShell />
              {stack.map((s, i) => (
                <div
                  key={s.key}
                  className={`absolute inset-0 z-10 bg-mist ${
                    leaving && i === stack.length - 1 ? `proto-${s.anim}-out` : `proto-${s.anim}-in`
                  }`}
                >
                  <RouteView route={s.route} />
                </div>
              ))}
            </>
          )}

          {toast && (
            <div
              key={toast.key}
              className="proto-toast absolute inset-x-3 bottom-20 z-30 rounded-xl bg-ink/90 px-3 py-2.5 text-[10px] text-white shadow-lg"
            >
              {toast.msg}
            </div>
          )}
          {dialog && <Dialog state={dialog} onClose={() => setDialog(null)} />}
        </div>
      </div>
    </ProtoContext.Provider>
  );
}

/** Prototype yang bisa diklik + tombol untuk mengulang dari awal. */
export default function AppPrototype() {
  const [session, setSession] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Animasi pembuka (splash) baru diputar saat prototype terlihat di layar.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-center gap-4">
      <PrototypePhone key={session} start={inView} />
      <button
        onClick={() => setSession((s) => s + 1)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand/20 bg-white px-4 py-2 text-xs font-semibold text-brand transition-colors hover:border-brand/40"
      >
        ↺ Ulangi dari awal
      </button>
    </div>
  );
}
