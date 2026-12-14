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
import { CATEGORIES, DELIVERY_FEE, SAMPLE_BOOKS, rupiah, type SampleBook } from "./books";
import {
  AlertIcon,
  ArrowRightIcon,
  BagIcon,
  BookIcon,
  CameraIcon,
  CartIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseCircleIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  HeartIcon,
  HelpIcon,
  HomeIcon,
  InfoIcon,
  LockIcon,
  LogoutIcon,
  MailIcon,
  MinusIcon,
  PencilIcon,
  PhoneIcon,
  PinIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
  TrashIcon,
  UserIcon,
} from "./icons";
import PhoneShell from "./PhoneShell";
import { site } from "./site";

/*
 * Prototype interaktif app Ali Books.
 * Alur dan tampilan meniru app Flutter (lib/screens/ dan lib/widgets/), tapi
 * semua data hanya contoh dan tersimpan di memori browser, tidak terhubung ke
 * database. Ukuran ditulis sama dengan app; PhoneShell yang mengecilkannya.
 */

/* ────────────────────────── Data contoh ────────────────────────── */

const BOOKS: SampleBook[] = Object.values(SAMPLE_BOOKS);
const FEATURED = SAMPLE_BOOKS.atomicHabits;
const bookById = (id: number) => BOOKS.find((b) => b.id === id)!;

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
  | { name: "address" }
  | { name: "addressForm"; id?: number }
  | { name: "history" }
  | { name: "order"; orderId: string }
  | { name: "faq" }
  | { name: "about" };

/**
 * Animasi perpindahan halaman, disamakan dengan app Flutter (utils/nav_utils.dart):
 * - none  : noAnimRoute — dipakai hampir semua halaman (detail buku, menu profil, dll.)
 * - slide : slideRoute — hanya Keranjang & form alamat dari popup "Alamat Belum Ada"
 */
type RouteAnim = "none" | "slide";

type Status = "pending" | "processing" | "completed" | "cancelled" | "expired";
const STATUS: Record<Status, { label: string; badge: string; text: string }> = {
  pending: {
    label: "Menunggu Pembayaran",
    badge: "bg-status-pending-soft",
    text: "text-status-pending",
  },
  processing: {
    label: "Diproses",
    badge: "bg-status-processing-soft",
    text: "text-status-processing",
  },
  completed: {
    label: "Selesai",
    badge: "bg-status-completed-soft",
    text: "text-status-completed",
  },
  cancelled: {
    label: "Dibatalkan",
    badge: "bg-status-cancelled-soft",
    text: "text-status-cancelled",
  },
  expired: {
    label: "Kedaluwarsa",
    badge: "bg-status-expired-soft",
    text: "text-status-expired",
  },
};
const STATUSES = Object.keys(STATUS) as Status[];

type Order = {
  id: string;
  date: string;
  /** Batas waktu bayar, 60 menit setelah pesanan dibuat. */
  deadline: string;
  paidAt?: string;
  items: { id: number; qty: number }[];
  status: Status;
  address: string;
};

type Address = {
  id: number;
  label: string;
  name: string;
  phone: string;
  street: string;
  village: string;
  rt: string;
  rw: string;
  district: string;
  regency: string;
  province: string;
  isDefault: boolean;
};

type DialogState = {
  icon: ReactNode;
  title: string;
  message: string;
  cancel: string;
  confirm: string;
  danger?: boolean;
  onConfirm: () => void;
} | null;

type ToastType = "info" | "success" | "error";

const SAMPLE_ADDRESS: Omit<Address, "id" | "label" | "isDefault"> = {
  name: "Pembaca Setia",
  phone: "081200000000",
  street: "Jl. Contoh No. 1",
  village: "Contoh",
  rt: "001",
  rw: "002",
  district: "Contoh",
  regency: "Contoh",
  province: "Contoh",
};

/** Sama dengan `AddressModel.fullAddress` di app. */
const fullAddress = (a: Omit<Address, "id">) =>
  `${a.street}, Desa ${a.village} RT ${a.rt} RW ${a.rw}, Kec. ${a.district}, Kab. ${a.regency}, Prov. ${a.province}`;

const SEED_ADDRESS: Address = { ...SAMPLE_ADDRESS, id: 1, label: "Home", isDefault: true };

const SEED_ORDERS: Order[] = [
  {
    id: "AB-261208-Q7RM",
    date: "08 Des 2026, 19:12",
    deadline: "08 Des 2026, 20:12",
    items: [{ id: 7, qty: 1 }],
    status: "expired",
    address: fullAddress(SEED_ADDRESS),
  },
  {
    id: "AB-261201-4KXP",
    date: "01 Des 2026, 10:24",
    deadline: "01 Des 2026, 11:24",
    paidAt: "01 Des 2026, 10:27",
    items: [
      { id: 4, qty: 1 },
      { id: 9, qty: 2 },
    ],
    status: "completed",
    address: fullAddress(SEED_ADDRESS),
  },
];

const orderSubtotal = (o: Order) => o.items.reduce((s, it) => s + bookById(it.id).price * it.qty, 0);
const orderQty = (o: Order) => o.items.reduce((s, it) => s + it.qty, 0);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const two = (n: number) => String(n).padStart(2, "0");
const formatDateTime = (d: Date) =>
  `${two(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}`;

/** Kode pesanan berformat AB-YYMMDD-XXXX. */
function orderCode(d: Date) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tail = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]);
  return `AB-${two(d.getFullYear() % 100)}${two(d.getMonth() + 1)}${two(d.getDate())}-${tail.join("")}`;
}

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
  saveAddress: (a: Omit<Address, "id">, id?: number) => void;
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
  openCatalog: (category?: string) => void;
  showDialog: (d: DialogState) => void;
  showToast: (msg: string, type?: ToastType, icon?: ReactNode) => void;
  logout: () => void;
};

const ProtoContext = createContext<Proto | null>(null);
const useProto = () => useContext(ProtoContext)!;

/* ────────────────────────── Komponen bersama ────────────────────────── */

function BookImage({
  book,
  width,
  className = "",
}: {
  book: SampleBook;
  width: number;
  className?: string;
}) {
  return (
    <Image
      src={book.cover}
      alt=""
      width={width}
      height={Math.round(width * 1.5)}
      draggable={false}
      className={`aspect-[2/3] shrink-0 object-cover ${className}`}
      style={{ width }}
    />
  );
}

function BookThumb({ book, size = 52 }: { book: SampleBook; size?: number }) {
  return <BookImage book={book} width={size} className="rounded-thumb shadow-subtle" />;
}

/** CircleIconButton: tombol ikon bulat. `gradient` = hijau bergradasi. */
function CircleButton({
  label,
  onClick,
  children,
  size = 44,
  gradient = false,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  size?: number;
  gradient?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`press btn shrink-0 p-0 ${
        gradient ? "btn-primary [--grad-angle:135deg]" : "btn-white"
      } ${className}`}
      style={{ width: size, height: size, minHeight: size }}
    >
      {children}
    </button>
  );
}

function HeartButton({
  book,
  size = 44,
  icon = 20,
  className = "",
}: {
  book: SampleBook;
  size?: number;
  icon?: number;
  className?: string;
}) {
  const { wishlist, toggleWish } = useProto();
  const liked = wishlist.includes(book.id);
  return (
    <CircleButton
      label={liked ? "Hapus dari wishlist" : "Tambah ke wishlist"}
      onClick={() => toggleWish(book.id)}
      size={size}
      className={`${
        liked
          ? "[--btn-fg:var(--color-danger)] [--btn-press-fg:var(--color-danger-light)]"
          : "[--btn-fg:var(--color-muted)]"
      } ${className}`}
    >
      <HeartIcon size={icon} fill={liked ? "currentColor" : "none"} />
    </CircleButton>
  );
}

function AddToCartButton({ book }: { book: SampleBook }) {
  const { addToCart } = useProto();
  return (
    <CircleButton label="Tambah ke keranjang" onClick={() => addToCart(book.id)} size={40} gradient>
      <CartIcon size={18} />
    </CircleButton>
  );
}

const BUTTON = {
  primary: "btn-primary",
  secondary: "btn-mint",
  outline: "btn-outline",
  danger: "btn-danger",
  dangerSoft: "btn-danger-soft",
  onDark: "btn-on-dark",
  onDarkOutline: "btn-on-dark-outline",
  accent: "btn-fresh",
  accentOutline: "btn-outline-dark",
};

function AppButton({
  children,
  onClick,
  variant = "primary",
  compact = false,
  className = "w-full",
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: keyof typeof BUTTON;
  compact?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press btn gap-2 ${compact ? "min-h-9 px-4 py-2" : "min-h-[52px] px-5 py-3.5"} ${BUTTON[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/** Ketukan pada seluruh card. Tombol lain di dalam card diberi `relative z-10`. */
function CardTap({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute inset-0 cursor-pointer rounded-[inherit]"
    />
  );
}

function PageHeader({ title }: { title: string }) {
  const { pop } = useProto();
  return (
    <div className="flex shrink-0 items-center px-5 pb-3 pt-12">
      <CircleButton label="Kembali" onClick={pop} className="shadow-subtle">
        <ChevronLeftIcon size={18} strokeWidth={2.4} />
      </CircleButton>
      <p className="font-display flex-1 text-center text-lg font-bold text-forest">{title}</p>
      <span className="w-11" />
    </div>
  );
}

function TabHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { openCart } = useProto();
  return (
    <div className="flex shrink-0 items-center gap-2 px-5 pb-3 pt-12">
      <Image src="/logo.webp" alt="" width={36} height={36} draggable={false} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-bold leading-tight text-forest">{title}</p>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
      </div>
      <CircleButton label="Keranjang" onClick={openCart} gradient className="shadow-subtle">
        <CartIcon size={20} />
      </CircleButton>
    </div>
  );
}

function SectionHeader({ title, className = "" }: { title: string; className?: string }) {
  const { openCatalog } = useProto();
  return (
    <div className={`flex h-11 items-center justify-between ${className}`}>
      <p className="font-display text-base font-bold text-forest">{title}</p>
      <button
        type="button"
        onClick={() => openCatalog()}
        className="press press-link origin-right py-3 text-[13px] font-semibold text-leaf"
      >
        See All
      </button>
    </div>
  );
}

function Scroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain ${className}`}>
      {children}
    </div>
  );
}

/**
 * Daftar yang digeser ke samping. Geseran di sini tidak memindahkan tab. Di
 * layar sentuh memakai scroll bawaan, dengan mouse isinya bisa ditarik.
 */
function HScroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  return (
    <div
      className={`no-scrollbar flex shrink-0 overflow-x-auto overscroll-x-contain ${className}`}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (e.pointerType === "mouse") {
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
        }
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
          if (Math.abs(dx) < 5) return;
          d.moved = true;
          // Klik setelah menarik jatuh ke wadah ini, bukan ke tombol di dalamnya.
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const box = e.currentTarget;
        box.scrollLeft = d.left - dx / (box.getBoundingClientRect().width / box.offsetWidth);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => {
        if (!drag.current?.moved) drag.current = null;
      }}
    >
      {children}
    </div>
  );
}

function ChoicePill({
  label,
  selected,
  onClick,
  onCard = false,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  onCard?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`press btn min-h-11 shrink-0 px-[18px] py-2 text-[13px] ${
        selected
          ? "btn-primary"
          : `btn-white [--btn-fg:var(--color-ink)] ${onCard ? "bg-surface-soft" : "shadow-subtle"}`
      }`}
    >
      {label}
    </button>
  );
}

function BookCard({ book, className = "" }: { book: SampleBook; className?: string }) {
  const { push } = useProto();
  return (
    <div className={`press card card-press p-2.5 ${className}`}>
      <CardTap label={`Buka detail ${book.title}`} onClick={() => push({ name: "detail", id: book.id })} />
      <div className="pointer-events-none relative">
        <Image
          src={book.cover}
          alt=""
          width={140}
          height={210}
          draggable={false}
          className="aspect-[2/3] w-full rounded-inner object-cover shadow-cover-small"
        />
        <span className="pointer-events-auto absolute right-1.5 top-1.5 z-10 flex">
          <HeartButton book={book} size={36} icon={18} className="shadow-on-cover" />
        </span>
      </div>
      <p className="mt-3 truncate text-sm font-bold">{book.title}</p>
      <p className="truncate text-xs text-muted">{book.author}</p>
      <div className="mt-1 flex items-center justify-between">
        <span className="font-display text-sm font-bold text-forest">{rupiah(book.price)}</span>
        <span className="relative z-10 flex">
          <AddToCartButton book={book} />
        </span>
      </div>
    </div>
  );
}

/** Satu buku berbentuk baris, untuk Wishlist dan Keranjang. */
function BookRowTile({
  book,
  onClick,
  topAction,
  bottomAction,
}: {
  book: SampleBook;
  onClick?: () => void;
  topAction: ReactNode;
  bottomAction: ReactNode;
}) {
  return (
    <div className={`card flex items-center gap-3 p-3 ${onClick ? "press card-press" : ""}`}>
      {onClick && <CardTap label={`Buka detail ${book.title}`} onClick={onClick} />}
      <BookThumb book={book} size={68} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start">
          <div className="min-w-0 flex-1 pt-2">
            <p className="text-sm font-bold">{book.title}</p>
            <p className="mt-0.5 text-xs text-muted">{book.author}</p>
          </div>
          <span className="relative z-10 flex">{topAction}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-display text-sm font-bold text-forest">{rupiah(book.price)}</span>
          <span className="relative z-10 flex">{bottomAction}</span>
        </div>
      </div>
    </div>
  );
}

function Stepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Kurangi jumlah"
        className="press btn btn-mint h-8 min-h-8 w-8 p-0"
      >
        <MinusIcon size={16} strokeWidth={2.2} />
      </button>
      <span className="font-display min-w-5 text-center text-base font-bold text-forest">{value}</span>
      <CircleButton label="Tambah jumlah" onClick={() => onChange(value + 1)} size={32} gradient>
        <PlusIcon size={16} strokeWidth={2.2} />
      </CircleButton>
    </div>
  );
}

function AppField({
  label,
  hint,
  value,
  onChange,
  icon,
  password = false,
  onDark = false,
  error,
}: {
  /** Tampil di atas input. Kosong = hanya hint yang dibacakan pembaca layar. */
  label?: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  icon?: ReactNode;
  password?: boolean;
  onDark?: boolean;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="min-w-0">
      {label && (
        <p
          aria-hidden="true"
          className={`mb-2 text-[13px] font-semibold ${onDark ? "text-white" : "text-ink"}`}
        >
          {label}
        </p>
      )}
      <div
        className={`flex h-12 items-center gap-3 rounded-inner px-4 text-muted focus-within:outline-2 ${
          onDark ? "bg-white focus-within:outline-fresh-light" : "bg-surface-soft focus-within:outline-leaf"
        }`}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <input
          type={password && !visible ? "password" : "text"}
          value={value}
          placeholder={hint}
          aria-label={label ?? hint}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
        {password && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
            className="press btn btn-icon -mr-2.5 h-9 min-h-9 w-9 shrink-0"
          >
            {visible ? <EyeIcon size={20} /> : <EyeOffIcon size={20} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 px-4 text-[11px] text-danger-text">{error}</p>}
    </div>
  );
}

function EmptyState({
  image,
  icon,
  title,
  text,
  action,
}: {
  image?: string;
  icon?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-8 text-center">
      {image ? (
        <span className="grid h-[196px] w-[196px] place-items-center rounded-full bg-mint shadow-subtle">
          <Image src={image} alt="" width={140} height={140} draggable={false} />
        </span>
      ) : (
        <span className="grid h-[88px] w-[88px] place-items-center rounded-full bg-mint text-forest">
          {icon}
        </span>
      )}
      <p className="font-display mt-5 max-w-[280px] text-lg font-bold text-forest">{title}</p>
      {text && <p className="mt-2 max-w-[280px] text-[13px] leading-normal text-muted">{text}</p>}
      {action && <div className="mt-7 w-full">{action}</div>}
    </div>
  );
}

/** Blok kosong sedikit di atas tengah, sama dengan `EmptyState.opticalCenter`. */
function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-[3]" />
      {children}
      <div className="flex-[5]" />
    </div>
  );
}

function BottomActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="relative shrink-0 rounded-t-panel bg-white px-5 pb-7 pt-4 shadow-bar">{children}</div>
  );
}

function IconBubble({
  children,
  className = "bg-mint text-forest",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${className}`}>
      {children}
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex justify-between gap-3 py-[3px] text-[13px] leading-normal text-muted">
      {label} <span className="text-right font-semibold text-ink">{value}</span>
    </p>
  );
}

function TotalPanel({ total }: { total: number }) {
  return (
    <p className="mt-2 flex items-center justify-between rounded-inner bg-surface-soft px-3 py-2.5 text-[13px] font-semibold">
      Total Amount
      <span className="font-display text-base font-bold text-forest">{rupiah(total)}</span>
    </p>
  );
}

function OrderCodeRow({ order }: { order: Order }) {
  const s = STATUS[order.status];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <span className="text-sm font-semibold">{order.id}</span>
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold leading-tight ${s.badge} ${s.text}`}>
        {s.label}
      </span>
    </div>
  );
}

/* ────────────────────────── Welcome / Sign In / Sign Up ────────────────────────── */

function AuthFlow({
  onDone,
  playIntro,
  start,
}: {
  onDone: () => void;
  playIntro: boolean;
  start: boolean;
}) {
  // Meniru welcome_screen.dart: logo muncul → teks "Ali Books" → panel hijau
  // naik dari bawah (logo ikut bergeser ke atas). Ganti panel = panel turun
  // keluar, lalu panel berikutnya naik masuk.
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

  const signUp = panel === "signup";

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex flex-1 flex-col items-center justify-center pt-8">
        <div className={`proto-logo ${logoIn ? "is-in" : ""}`}>
          <Image src="/logo.webp" alt="" width={90} height={90} draggable={false} />
        </div>
        <p
          className={`proto-brand font-display -mt-2.5 text-[26px] font-bold text-forest ${textIn ? "is-in" : ""}`}
        >
          Ali Books
        </p>
      </div>

      <div className={`proto-sheet grid ${open ? "is-open" : ""}`} inert={!open}>
        <div className="min-h-0 overflow-hidden">
          {panel === "welcome" ? (
            <div className="on-dark grad-brand-vertical rounded-t-panel px-7 pb-12 pt-9 text-center text-white">
              <p className="font-display text-[26px] font-bold leading-tight">Welcome!</p>
              <p className="mt-3.5 text-sm text-white/95">
                Dari satu halaman, banyak hal bisa berubah. Temukan bukumu dan pesan dengan mudah di Ali
                Books
              </p>
              <div className="mt-9 flex gap-3">
                <AppButton variant="accent" onClick={() => switchTo("signin")} className="flex-1">
                  Sign In
                </AppButton>
                <AppButton variant="accentOutline" onClick={() => switchTo("signup")} className="flex-1">
                  Sign Up
                </AppButton>
              </div>
            </div>
          ) : (
            <div className="on-dark grad-brand-vertical rounded-t-panel px-6 pb-9 pt-8 text-white">
              <p className="font-display text-center text-[22px] font-bold leading-tight">
                {signUp ? "Register!" : "Welcome Back!"}
              </p>
              <div className="mt-6 space-y-3.5">
                {signUp && (
                  <AppField
                    onDark
                    label="Gmail"
                    hint="nama@gmail.com"
                    value={email}
                    onChange={setEmail}
                    icon={<MailIcon size={20} />}
                  />
                )}
                <AppField
                  onDark
                  label="Username"
                  hint="username"
                  value={username}
                  onChange={setUsername}
                  icon={<UserIcon size={20} />}
                />
                <AppField
                  onDark
                  password
                  label="Password"
                  hint="Minimal 8 karakter"
                  value={password}
                  onChange={setPassword}
                  icon={<LockIcon size={20} />}
                />
                {signUp && (
                  <AppField
                    onDark
                    password
                    label="Confirm Password"
                    hint="Ulangi password"
                    value={confirm}
                    onChange={setConfirm}
                    icon={<LockIcon size={20} />}
                  />
                )}
              </div>
              <AppButton variant="accent" onClick={onDone} className="mt-7 w-full">
                {signUp ? "Sign Up" : "Sign In"}
              </AppButton>
              <button
                type="button"
                onClick={() => switchTo(signUp ? "signin" : "signup")}
                className="press press-link mx-auto mt-4 block text-[13px] leading-normal text-white/95"
              >
                {signUp ? "Already have an account? " : "Don't have an account? "}
                <span className="font-semibold text-white">{signUp ? "Sign In" : "Sign Up"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────── Tab: Beranda ────────────────────────── */

/** Ruang bawah supaya isi tab tidak tertutup navbar yang mengambang. */
const TAB_BOTTOM = "pb-28";

function HomeTab() {
  const { push, openCatalog, user } = useProto();
  return (
    <>
      <TabHeader title="Ali Books" subtitle={user.name} />
      <Scroll className={TAB_BOTTOM}>
        <div className="on-dark grad-brand relative mx-5 mt-4 rounded-panel p-5 text-white shadow-soft">
          <p className="text-xs text-white/95">Pilihan minggu ini</p>
          <p className="font-display mt-1 text-[22px] font-bold leading-tight">
            1% Lebih Baik
            <br />
            Setiap Hari
          </p>
          <AppButton
            variant="onDark"
            onClick={() => push({ name: "detail", id: FEATURED.id })}
            className="mt-4"
          >
            View Book <ArrowRightIcon size={18} />
          </AppButton>
          <BookImage
            book={FEATURED}
            width={112}
            className="pointer-events-none absolute -top-3 right-5 -rotate-6 rounded-inner shadow-cover"
          />
        </div>

        <SectionHeader title="Categories" className="mt-4 px-5" />
        <HScroll className="gap-2 px-5 py-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => openCatalog(c)}
              className="press card-press flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white pl-2 pr-[18px] text-[13px] font-semibold shadow-subtle"
            >
              <Image
                src={`/categories/${c.toLowerCase()}.webp`}
                alt=""
                width={28}
                height={28}
                draggable={false}
              />
              {c}
            </button>
          ))}
        </HScroll>

        <SectionHeader title="Recommend" className="mt-2 px-5" />
        <HScroll className="gap-3 px-5 pb-5 pt-1">
          {BOOKS.map((b) => (
            <BookCard key={b.id} book={b} className="w-40 shrink-0" />
          ))}
        </HScroll>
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
      <TabHeader title="Catalog" />
      <label className="mx-5 flex h-12 shrink-0 items-center gap-3 rounded-full bg-white px-4 text-muted shadow-subtle focus-within:outline-2 focus-within:outline-leaf">
        <SearchIcon size={20} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          aria-label="Cari buku"
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
      </label>
      <HScroll className="mt-2 gap-2 px-5 py-2">
        {["All", ...CATEGORIES].map((c) => (
          <ChoicePill
            key={c}
            label={c}
            selected={catalogCategory === c}
            onClick={() => setCatalogCategory(c)}
          />
        ))}
      </HScroll>
      {list.length === 0 ? (
        <Centered>
          <EmptyState icon={<SearchIcon size={36} />} title="Tidak ada buku ditemukan" />
        </Centered>
      ) : (
        <Scroll className={`mt-2 ${TAB_BOTTOM}`}>
          <div className="grid grid-cols-2 gap-3 px-5 pt-1">
            {list.map((b) => (
              <BookCard key={b.id} book={b} className="min-w-0" />
            ))}
          </div>
        </Scroll>
      )}
    </>
  );
}

/* ────────────────────────── Tab: Wishlist ────────────────────────── */

function WishlistTab() {
  const { wishlist, push, openCatalog } = useProto();
  return (
    <>
      <TabHeader title="Wishlist" />
      {wishlist.length === 0 ? (
        <Centered>
          <EmptyState
            image="/empty-wishlist.webp"
            title="Wishlistmu masih kosong"
            text="Simpan buku yang menarik perhatianmu dari katalog. Klik ikon hati di kartu buku untuk menambah ke wishlist."
            action={<AppButton onClick={() => openCatalog()}>Jelajahi Katalog</AppButton>}
          />
        </Centered>
      ) : (
        <Scroll className={`space-y-3 px-5 pt-2 ${TAB_BOTTOM}`}>
          {wishlist.map(bookById).map((b) => (
            <BookRowTile
              key={b.id}
              book={b}
              onClick={() => push({ name: "detail", id: b.id })}
              topAction={<HeartButton book={b} icon={22} />}
              bottomAction={<AddToCartButton book={b} />}
            />
          ))}
        </Scroll>
      )}
    </>
  );
}

/* ────────────────────────── Tab: Profile ────────────────────────── */

const MENU: { icon: ReactNode; label: string; route: Route }[] = [
  { icon: <PinIcon size={20} />, label: "Address", route: { name: "address" } },
  { icon: <ReceiptIcon size={20} />, label: "Transaction History", route: { name: "history" } },
  { icon: <HelpIcon size={20} />, label: "FAQ", route: { name: "faq" } },
  { icon: <InfoIcon size={20} />, label: "About App", route: { name: "about" } },
];

function ProfileTab() {
  const { user, setUser, push, showDialog, logout, showToast, editingProfile, setEditingProfile } =
    useProto();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const startEdit = () => {
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setConfirm("");
    setEditingProfile(true);
  };
  const save = () => {
    const fail = (msg: string) => showToast(msg, "error");
    if (!name.trim()) return fail("Username tidak boleh kosong.");
    if (name.includes("@")) return fail("Username tidak boleh mengandung @.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail("Format email tidak valid.");
    if (password && password.length < 8) return fail("Password minimal 8 karakter.");
    if (password !== confirm) return fail("Konfirmasi password tidak cocok.");
    setUser({ name: name.trim(), email: email.trim() });
    setEditingProfile(false);
    showToast("Profil berhasil diperbarui");
  };

  return (
    <>
      <div className="flex h-full flex-col pt-[264px]" inert={editingProfile}>
        <Scroll className={`space-y-3 px-5 pt-5 ${TAB_BOTTOM}`}>
          <div className="card py-2">
            {MENU.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => push(m.route)}
                className="press card-press flex w-full cursor-pointer items-center gap-3 rounded-inner px-4 py-2 text-left text-forest"
              >
                <IconBubble>{m.icon}</IconBubble>
                <span className="flex-1 text-sm font-semibold">{m.label}</span>
                <ChevronRightIcon size={16} strokeWidth={2.4} className="text-moss" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              showDialog({
                icon: <LogoutIcon size={28} />,
                title: "Konfirmasi Logout",
                message: "Apakah kamu yakin ingin keluar dari akun ini?",
                cancel: "Batal",
                confirm: "Ya, Logout",
                danger: true,
                onConfirm: logout,
              })
            }
            className="press card-press card-press-danger grad-danger flex w-full cursor-pointer items-center gap-3 rounded-card px-4 py-3 text-left text-white shadow-danger [--grad-angle:105deg]"
          >
            <IconBubble className="bg-white/18">
              <LogoutIcon size={20} />
            </IconBubble>
            <span className="flex-1 text-sm font-bold">Logout</span>
            <ChevronRightIcon size={16} strokeWidth={2.4} />
          </button>
        </Scroll>
      </div>

      {/* Panel hijau: header biasa, atau form edit setinggi layar. */}
      <div
        className={`proto-panel on-dark grad-brand no-scrollbar absolute inset-x-0 top-0 pt-16 text-white ${
          editingProfile ? "h-full overflow-y-auto rounded-b-none" : "h-[264px] overflow-hidden rounded-b-panel"
        }`}
      >
        <div className="relative mx-auto grid h-[90px] w-[90px] place-items-center rounded-full bg-mint text-moss">
          <UserIcon size={48} fill="currentColor" />
          {editingProfile && (
            <span className="proto-scrim absolute -bottom-0.5 -right-0.5 grid h-8 w-8 place-items-center rounded-full border-[3px] border-forest bg-mint text-forest">
              <CameraIcon size={14} />
            </span>
          )}
        </div>
        {editingProfile ? (
          <div className="proto-expand px-6 pb-6 pt-3.5">
            <p className="text-center text-xs text-white/95">Ketuk foto untuk mengganti</p>
            <div className="mt-[18px] space-y-3.5">
              <AppField
                onDark
                label="Username"
                hint="username"
                value={name}
                onChange={setName}
                icon={<UserIcon size={20} />}
              />
              <AppField
                onDark
                label="Gmail"
                hint="nama@gmail.com"
                value={email}
                onChange={setEmail}
                icon={<MailIcon size={20} />}
              />
              <AppField
                onDark
                password
                label="Password Baru"
                hint="Kosongkan jika tidak diganti"
                value={password}
                onChange={setPassword}
                icon={<LockIcon size={20} />}
              />
              <AppField
                onDark
                password
                label="Konfirmasi Password"
                hint="Ulangi password baru"
                value={confirm}
                onChange={setConfirm}
                icon={<LockIcon size={20} />}
              />
            </div>
            <div className="mt-7 flex gap-3.5">
              <AppButton variant="onDarkOutline" onClick={() => setEditingProfile(false)} className="flex-1">
                Cancel
              </AppButton>
              <AppButton variant="onDark" onClick={save} className="flex-1">
                Save
              </AppButton>
            </div>
          </div>
        ) : (
          <div className="proto-scrim px-6 pt-3.5">
            <div className="flex items-center justify-center gap-2 pl-[38px]">
              <p className="font-display min-w-0 truncate text-[22px] font-bold leading-tight">{user.name}</p>
              <button
                type="button"
                onClick={startEdit}
                aria-label="Edit profil"
                className="press btn btn-on-dark-outline h-[30px] min-h-[30px] w-[30px] shrink-0 bg-white/15 p-0 shadow-none"
              >
                <PencilIcon size={15} />
              </button>
            </div>
            <p className="mt-1 truncate text-center text-[13px] text-white/95">{user.email}</p>
          </div>
        )}
      </div>
    </>
  );
}

/* ────────────────────────── Detail buku ────────────────────────── */

function DetailScreen({ id }: { id: number }) {
  const { addToCart, replace, pop } = useProto();
  const book = bookById(id);
  const [qty, setQty] = useState(1);
  return (
    <div className="flex h-full flex-col">
      <div className="grad-brand relative shrink-0 rounded-b-panel pb-7 pt-[52px]">
        <BookImage book={book} width={193} className="mx-auto rounded-inner shadow-cover" />
        <span className="absolute left-5 top-12 flex">
          <CircleButton label="Kembali" onClick={pop} className="shadow-subtle">
            <ChevronLeftIcon size={18} strokeWidth={2.4} />
          </CircleButton>
        </span>
        <span className="absolute right-5 top-12 flex">
          <HeartButton book={book} className="shadow-subtle" />
        </span>
      </div>
      <Scroll className="pb-2 pt-5">
        <div className="px-5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold leading-tight text-leaf-text">
                {book.category}
              </span>
              <p className="font-display mt-2 text-[22px] font-bold leading-tight text-forest">{book.title}</p>
              <p className="mt-0.5 text-[13px] text-muted">{book.author}</p>
            </div>
            <Stepper value={qty} onChange={setQty} />
          </div>
          <p className="mt-3">
            <span className="font-display text-lg font-bold text-forest">{rupiah(book.price)}</span>
            <span className="text-[13px] text-muted"> /buku</span>
          </p>
          <p className="mt-4 text-[13px] leading-normal">{book.synopsis}</p>
          <SectionHeader title="Recommend" className="mt-4" />
        </div>
        <HScroll className="gap-3 px-5 pb-4">
          {BOOKS.filter((b) => b.id !== id)
            .slice(0, 4)
            .map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => replace({ name: "detail", id: b.id })}
                aria-label={`Buka detail ${b.title}`}
                className="press card-press shrink-0 cursor-pointer rounded-thumb"
              >
                <BookThumb book={b} size={104} />
              </button>
            ))}
        </HScroll>
      </Scroll>
      <BottomActionBar>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs text-muted">Total Amount</p>
            <p className="font-display text-lg font-bold text-forest">{rupiah(book.price * qty)}</p>
          </div>
          <AppButton onClick={() => addToCart(id, qty)} className="">
            <CartIcon size={18} /> Add to Cart
          </AppButton>
        </div>
      </BottomActionBar>
    </div>
  );
}

/* ────────────────────────── Keranjang ────────────────────────── */

function CartScreen() {
  const { cart, setQty, checkout, showDialog, openCatalog } = useProto();
  const items = Object.entries(cart).map(([id, qty]) => ({ book: bookById(Number(id)), qty }));
  const subtotal = items.reduce((s, it) => s + it.book.price * it.qty, 0);
  const total = subtotal + DELIVERY_FEE;

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="My Cart" />
      {items.length === 0 ? (
        <Centered>
          <EmptyState
            image="/empty-cart.webp"
            title="Keranjangmu masih kosong"
            text="Belum ada buku yang kamu pilih. Yuk, mulai cari buku yang kamu inginkan di katalog."
            action={<AppButton onClick={() => openCatalog()}>Lihat Katalog</AppButton>}
          />
        </Centered>
      ) : (
        <>
          <Scroll className="space-y-3 px-5 pb-5 pt-2">
            {items.map(({ book, qty }) => (
              <BookRowTile
                key={book.id}
                book={book}
                topAction={
                  <CircleButton
                    label="Hapus dari keranjang"
                    onClick={() => setQty(book.id, 0)}
                    size={28}
                    className="bg-surface-soft [--btn-fg:var(--color-muted)]"
                  >
                    <CloseIcon size={14} strokeWidth={2.2} />
                  </CircleButton>
                }
                bottomAction={<Stepper value={qty} min={0} onChange={(v) => setQty(book.id, v)} />}
              />
            ))}
          </Scroll>
          <BottomActionBar>
            <SummaryRow label="Subtotal" value={rupiah(subtotal)} />
            <SummaryRow label="Fee Delivery" value={rupiah(DELIVERY_FEE)} />
            <TotalPanel total={total} />
            <AppButton
              className="mt-3 w-full"
              onClick={() =>
                showDialog({
                  icon: <BagIcon size={28} />,
                  title: "Konfirmasi Checkout",
                  message: `Apakah kamu yakin ingin checkout pesanan ini dengan total ${rupiah(total)}?`,
                  cancel: "Batal",
                  confirm: "Ya, Checkout",
                  onConfirm: checkout,
                })
              }
            >
              Checkout
            </AppButton>
          </BottomActionBar>
        </>
      )}
    </div>
  );
}

/* ────────────────────────── Alamat ────────────────────────── */

function AddressScreen() {
  const { addresses, push, setDefaultAddress, deleteAddress, showDialog } = useProto();
  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Address" />
      <Scroll className="space-y-3 px-5 pb-4 pt-2">
        {addresses.length === 0 ? (
          <div className="py-20">
            <EmptyState
              icon={<PinIcon size={36} />}
              title="Belum ada alamat"
              text='Tekan tombol "Add New Address" untuk menambahkan alamat pengiriman.'
            />
          </div>
        ) : (
          addresses.map((a) => (
            <div key={a.id} className="card p-4">
              <div className="flex items-center gap-3">
                <IconBubble>
                  <PinIcon size={20} />
                </IconBubble>
                <p className="font-display min-w-0 flex-1 truncate text-base font-bold text-forest">
                  {a.label}
                </p>
                {a.isDefault && (
                  <span className="rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold leading-tight text-forest">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-3 text-[13px] text-muted">
                <span className="font-semibold text-ink">{a.name}</span>
                <span className="mx-2">|</span>
                {a.phone}
              </p>
              <p className="mt-1 text-[13px] leading-normal text-muted">{fullAddress(a)}</p>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <AppButton
                  compact
                  variant="secondary"
                  className=""
                  onClick={() => push({ name: "addressForm", id: a.id })}
                >
                  Edit
                </AppButton>
                <AppButton
                  compact
                  variant="dangerSoft"
                  className=""
                  onClick={() =>
                    showDialog({
                      icon: <TrashIcon size={28} />,
                      title: "Hapus Alamat",
                      message: `Yakin ingin menghapus alamat "${a.label}"?`,
                      cancel: "Batal",
                      confirm: "Hapus",
                      danger: true,
                      onConfirm: () => deleteAddress(a.id),
                    })
                  }
                >
                  Delete
                </AppButton>
                {!a.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(a.id)}
                    className="press press-link ml-auto py-3 text-[13px] font-semibold text-leaf-text"
                  >
                    Set as Default
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </Scroll>
      <BottomActionBar>
        <AppButton onClick={() => push({ name: "addressForm" })}>
          <PlusIcon size={18} /> Add New Address
        </AppButton>
      </BottomActionBar>
    </div>
  );
}

const LABELS = ["Home", "Office", "Other"];

function AddressFormScreen({ id }: { id?: number }) {
  const { addresses, saveAddress } = useProto();
  const editing = addresses.find((a) => a.id === id);
  const customLabel = !!editing && !LABELS.includes(editing.label);
  const first = addresses.length === 0;
  // Alamat pertama selalu utama, dan alamat utama tidak bisa dilepas dari sini.
  const locked = first || !!editing?.isDefault;
  const [label, setLabel] = useState(
    customLabel ? "Other" : (editing?.label ?? (first ? "Home" : "Office")),
  );
  const [custom, setCustom] = useState(customLabel ? editing.label : "");
  const [form, setForm] = useState(() => {
    const { name, phone, street, village, rt, rw, district, regency, province } = editing ?? SAMPLE_ADDRESS;
    return { name, phone, street, village, rt, rw, district, regency, province };
  });
  const [isDefault, setIsDefault] = useState(locked);
  const [checked, setChecked] = useState(false);

  const errorOf = (key: keyof typeof form) => {
    const v = form[key].trim();
    if (!v) return "Wajib diisi";
    if (key === "phone" && !/^\d{10,14}$/.test(v)) return "Nomor HP 10–14 digit";
  };
  const customError = label === "Other" && !custom.trim() ? "Wajib diisi" : undefined;

  const field = (key: keyof typeof form, hint: string) => (
    <AppField
      hint={hint}
      value={form[key]}
      onChange={(v) => setForm({ ...form, [key]: v })}
      error={checked ? errorOf(key) : undefined}
    />
  );
  const save = () => {
    setChecked(true);
    if (customError || (Object.keys(form) as (keyof typeof form)[]).some(errorOf)) return;
    saveAddress({ ...form, label: label === "Other" ? custom.trim() : label, isDefault }, id);
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader title={id ? "Edit Address" : "Add New Address"} />
      <Scroll className="space-y-3 px-5 pb-7 pt-2">
        <div className="card p-4">
          <p className="text-sm font-semibold">Label Alamat</p>
          <div className="mt-3 flex gap-2">
            {LABELS.map((l) => (
              <ChoicePill key={l} label={l} selected={label === l} onClick={() => setLabel(l)} onCard />
            ))}
          </div>
          {label === "Other" && (
            <div className="mt-3">
              <AppField
                hint="Nama label (mis. Kos, Rumah Ortu)"
                value={custom}
                onChange={setCustom}
                error={checked ? customError : undefined}
              />
            </div>
          )}
        </div>
        <div className="card space-y-3 p-4">
          <p className="text-sm font-semibold">Kontak Penerima</p>
          {field("name", "Nama penerima")}
          {field("phone", "Nomor handphone")}
        </div>
        <div className="card space-y-3 p-4">
          <p className="text-sm font-semibold">Detail Alamat</p>
          {field("street", "Nama jalan & nomor (mis. Jl. Pahlawan No. 11)")}
          {field("village", "Desa / Kelurahan")}
          <div className="grid grid-cols-2 gap-3">
            {field("rt", "RT")}
            {field("rw", "RW")}
          </div>
          {field("district", "Kecamatan")}
          {field("regency", "Kabupaten / Kota")}
          {field("province", "Provinsi")}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isDefault}
          disabled={locked}
          onClick={() => setIsDefault(!isDefault)}
          className="press card card-press flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-[13px] disabled:cursor-not-allowed"
        >
          <span className="flex-1">
            {first
              ? "Alamat pertama otomatis jadi alamat utama (Default)"
              : "Jadikan alamat utama (Default)"}
          </span>
          <span
            className={`flex h-8 w-[52px] shrink-0 items-center rounded-full p-1 transition-colors ${
              isDefault ? "bg-brand" : "bg-muted/40"
            } ${locked ? "opacity-50" : ""}`}
          >
            <span
              className={`h-6 w-6 rounded-full bg-white transition-transform ${isDefault ? "translate-x-5" : ""}`}
            />
          </span>
        </button>
      </Scroll>
      <BottomActionBar>
        <AppButton onClick={save}>Save Address</AppButton>
      </BottomActionBar>
    </div>
  );
}

/* ────────────────────────── Riwayat transaksi ────────────────────────── */

function HistoryScreen() {
  const { orders, push } = useProto();
  const [filter, setFilter] = useState<"all" | Status>("all");
  const only = (s: "all" | Status) => orders.filter((o) => s === "all" || o.status === s);
  const list = only(filter);
  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Transaction History" />
      <HScroll className="gap-2 px-5 py-2">
        {(["all", ...STATUSES] as const).map((s) => (
          <ChoicePill
            key={s}
            label={`${s === "all" ? "Semua" : STATUS[s].label} (${only(s).length})`}
            selected={filter === s}
            onClick={() => setFilter(s)}
          />
        ))}
      </HScroll>
      <Scroll className="space-y-3 px-5 pb-7 pt-2">
        {list.length === 0 && filter !== "all" && (
          <div className="py-20">
            <EmptyState
              icon={<ReceiptIcon size={36} />}
              title={`Tidak ada transaksi ${STATUS[filter].label.toLowerCase()}`}
              text="Coba pilih filter status yang lain."
            />
          </div>
        )}
        {list.map((o) => {
          const first = bookById(o.items[0].id);
          const others = o.items.length - 1;
          return (
            <div key={o.id} className="press card card-press p-4">
              <CardTap
                label={`Buka pesanan ${o.id}`}
                onClick={() => push({ name: "order", orderId: o.id })}
              />
              <OrderCodeRow order={o} />
              <p className="text-xs text-muted">{o.date}</p>
              <div className="mt-4 flex items-center gap-3">
                <BookThumb book={first} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{first.title}</p>
                  <p className="text-xs text-muted">
                    {o.items[0].qty} x {rupiah(first.price)}
                  </p>
                  {others > 0 && (
                    <p className="text-[11px] font-semibold text-leaf-text">+{others} buku lainnya</p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-inner bg-surface-soft px-3 py-2">
                <span className="text-xs text-muted">Total ({orderQty(o)} buku)</span>
                <span className="font-display text-sm font-bold text-forest">
                  {rupiah(orderSubtotal(o) + DELIVERY_FEE)}
                </span>
              </div>
            </div>
          );
        })}
      </Scroll>
    </div>
  );
}

const PAYMENT_INFO: Record<Status, { icon: ReactNode; title: string; text: string }> = {
  pending: {
    icon: <ClockIcon size={20} />,
    title: "Menunggu pembayaran",
    text: "Selesaikan pembayaran sebelum batas waktu di bawah ini.",
  },
  processing: {
    icon: <CheckCircleIcon size={20} />,
    title: "Pembayaran berhasil",
    text: "Pesananmu sedang diproses admin.",
  },
  completed: {
    icon: <CheckCircleIcon size={20} />,
    title: "Pembayaran berhasil",
    text: "Pesananmu sudah selesai.",
  },
  cancelled: {
    icon: <CloseCircleIcon size={20} />,
    title: "Pesanan dibatalkan",
    text: "Jangan lanjutkan pembayaran untuk pesanan ini.",
  },
  expired: {
    icon: <ClockIcon size={20} />,
    title: "Pesanan kedaluwarsa",
    text: "Batas waktu bayar sudah habis. Silakan pesan ulang.",
  },
};

function OrderDetailScreen({ orderId }: { orderId: string }) {
  const { orders, user, payOrder, cancelOrder, showDialog, showToast } = useProto();
  const order = orders.find((o) => o.id === orderId)!;
  const info = PAYMENT_INFO[order.status];
  const subtotal = orderSubtotal(order);
  const [paying, setPaying] = useState(false);

  // Simulasi halaman Midtrans: tunggu sebentar, lalu anggap sudah dibayar.
  useEffect(() => {
    if (!paying) return;
    const t = setTimeout(() => {
      payOrder(orderId);
      setPaying(false);
    }, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paying]);

  if (paying) {
    return (
      <div role="status" className="flex h-full flex-col items-center justify-center gap-4">
        <span className="h-11 w-11 animate-spin rounded-full border-4 border-mint border-t-forest" />
        <p className="text-sm font-semibold text-muted">Simulasi pembayaran Midtrans...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Detail Transaksi" />
      <Scroll className="space-y-3 px-5 pb-4 pt-2">
        <div className="card p-4">
          <OrderCodeRow order={order} />
          <div className="mt-1.5">
            <SummaryRow label="Tanggal" value={order.date} />
            <SummaryRow label="Pemesan" value={user.name} />
          </div>
        </div>
        <div className="card p-4">
          <p className={`flex items-center gap-2 text-sm font-semibold ${STATUS[order.status].text}`}>
            {info.icon} {info.title}
          </p>
          <p className="mt-1 text-xs text-muted">{info.text}</p>
          {order.status === "pending" && <SummaryRow label="Batas waktu" value={order.deadline} />}
          {order.paidAt && (
            <>
              <SummaryRow label="Metode bayar" value="QRIS" />
              <SummaryRow label="Dibayar pada" value={order.paidAt} />
            </>
          )}
        </div>
        <div className="card p-4">
          <p className="text-sm font-semibold">Buku yang dibeli ({orderQty(order)})</p>
          <div className="mt-2.5 space-y-4">
            {order.items.map((it) => {
              const b = bookById(it.id);
              return (
                <div key={it.id} className="flex items-center gap-3">
                  <BookThumb book={b} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{b.title}</p>
                    <p className="text-[11px] text-muted">{b.author}</p>
                    <p className="mt-1 text-xs text-muted">
                      {it.qty} x {rupiah(b.price)}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold">{rupiah(b.price * it.qty)}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card p-4">
          <p className="text-sm font-semibold">Alamat Pengiriman</p>
          <p className="mt-2.5 text-xs leading-normal text-muted">{order.address}</p>
        </div>
        <div className="card p-4">
          <SummaryRow label="Subtotal" value={rupiah(subtotal)} />
          <SummaryRow label="Fee Delivery" value={rupiah(DELIVERY_FEE)} />
          <TotalPanel total={subtotal + DELIVERY_FEE} />
        </div>
      </Scroll>
      {order.status === "pending" && (
        <BottomActionBar>
          <div className="space-y-2.5">
            <AppButton onClick={() => setPaying(true)}>Bayar Sekarang</AppButton>
            <AppButton variant="secondary" onClick={() => showToast("Pembayaran belum diterima.")}>
              Cek Status Pembayaran
            </AppButton>
            <AppButton
              variant="dangerSoft"
              onClick={() =>
                showDialog({
                  icon: <CloseCircleIcon size={28} />,
                  title: "Batalkan Pesanan",
                  message: `Yakin ingin membatalkan pesanan ${order.id}? Pesanan yang sudah dibatalkan tidak bisa dikembalikan.`,
                  cancel: "Tidak",
                  confirm: "Ya, Batalkan",
                  danger: true,
                  onConfirm: () => cancelOrder(order.id),
                })
              }
            >
              Batalkan Pesanan
            </AppButton>
          </div>
        </BottomActionBar>
      )}
    </div>
  );
}

/* ────────────────────────── FAQ & About ────────────────────────── */

/** Sama dengan `faqItems` di faq_screen.dart. */
const PROTO_FAQ = [
  [
    "Bagaimana cara memesan buku?",
    "Pilih buku di halaman Beranda atau di Catalog untuk menemukan buku lebih banyak, tekan logo Keranjang, lalu buka Cart(logo keranjang di pojok kanan atas), lalu tekan Checkout dan Bayar Sekarang.",
  ],
  [
    "Bagaimana cara membayar pesanan?",
    "Pembayaran dilakukan lewat Midtrans. Kamu bisa memakai QRIS, e-wallet, atau virtual account. Selesaikan pembayaran dalam 60 menit. Statusnya berubah otomatis setelah pembayaran dikonfirmasi, dan bisa dicek di Transaction History.",
  ],
  [
    "Bagaimana cara mencari buku?",
    "Buka halaman Catalog, lalu ketik judul buku di kolom Search atau pilih kategori yang tersedia untuk menyaring daftar buku.",
  ],
  [
    "Apa fungsi Wishlist?",
    "Wishlist dipakai untuk menyimpan buku yang menarik perhatianmu. Tekan ikon hati pada buku, lalu semua buku yang kamu simpan akan muncul di halaman Wishlist agar mudah dicari nanti.",
  ],
  [
    "Bagaimana cara mengubah alamat?",
    "Buka halaman Profile, pilih Address, lalu tekan Edit pada alamat yang ingin diubah. Kamu juga bisa menambah alamat baru lewat tombol Add New Address.",
  ],
  [
    "Di mana saya bisa melihat riwayat pesanan?",
    "Buka halaman Profile, lalu pilih Transaction History. Di sana kamu bisa melihat daftar pesanan beserta tanggal, total, dan statusnya.",
  ],
  [
    "Bagaimana menghubungi kami?",
    "Kamu bisa menghubungi kami lewat WhatsApp atau Email untuk pertanyaan seputar buku atau pesananmu. Info Contact kami ada di halaman About App",
  ],
];

function FaqScreen() {
  // Tiap pertanyaan dibuka dan ditutup sendiri, seperti ExpansionTile di app.
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div className="flex h-full flex-col">
      <PageHeader title="FAQ" />
      <Scroll className="space-y-3 px-5 pb-4 pt-2">
        {PROTO_FAQ.map(([q, a], i) => {
          const isOpen = open.includes(i);
          return (
            <div key={q} className="press card card-press">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? open.filter((x) => x !== i) : [...open, i])}
                className="flex w-full cursor-pointer items-center gap-4 rounded-card px-4 py-3 text-left text-sm font-semibold text-forest"
              >
                <IconBubble>
                  <HelpIcon size={20} />
                </IconBubble>
                <span className="flex-1">{q}</span>
                <ChevronDownIcon
                  size={18}
                  className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isOpen && (
                <p className="press-none proto-expand px-4 pb-4 text-[13px] leading-normal text-muted">{a}</p>
              )}
            </div>
          );
        })}
      </Scroll>
    </div>
  );
}

const DEVELOPERS = [
  ["IR", "IBNU RIZAL KHOIRRU ROKHIM"],
  ["GH", "GHEAN ANUNO HAFIDZ SANTOSO"],
  ["MF", "M. REGI FABIAN NASHFI"],
];

// NIM dan nomor WhatsApp di app sengaja tidak ditampilkan di website publik.
const CONTACTS = [
  { icon: <PhoneIcon size={20} />, label: "WhatsApp", value: "Tersedia di aplikasi" },
  { icon: <MailIcon size={20} />, label: "Email", value: "alibooks@gmail.com" },
];

function AboutScreen() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader title="About App" />
      <Scroll className="px-5 pb-9 pt-7">
        <div className="flex flex-col items-center">
          <Image src="/logo.webp" alt="" width={80} height={80} draggable={false} className="rounded-full" />
          <p className="font-display mt-4 text-[26px] font-bold leading-tight text-forest">Ali Books</p>
          <span className="mt-1 rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold leading-tight text-forest">
            Version {site.version}
          </span>
        </div>
        <div className="card mt-8 p-4">
          <p className="font-display text-base font-bold text-forest">About</p>
          <p className="mt-3 text-[13px] leading-normal text-muted">
            Ali Books adalah aplikasi toko buku online yang menyediakan beragam pilihan buku. Telusuri
            katalog, simpan buku incaranmu di wishlist, lalu pesan dengan mudah dari satu aplikasi.
          </p>
        </div>
        <div className="card mt-4 p-4">
          <p className="font-display text-base font-bold text-forest">Developers</p>
          {DEVELOPERS.map(([initial, name]) => (
            <div key={initial} className="mt-3 flex items-center gap-3">
              <IconBubble className="grad-brand-subtle text-[13px] font-semibold text-white">
                {initial}
              </IconBubble>
              <p className="text-[13px] font-semibold">{name}</p>
            </div>
          ))}
        </div>
        <div className="card mt-4 p-4">
          <p className="font-display text-base font-bold text-forest">Contact</p>
          {CONTACTS.map((c) => (
            <div key={c.label} className="mt-3 flex items-center gap-3">
              <IconBubble>{c.icon}</IconBubble>
              <div>
                <p className="text-xs text-muted">{c.label}</p>
                <p className="text-[13px] font-semibold">{c.value}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-muted">Made by Kelompok 1 | 2026</p>
      </Scroll>
    </div>
  );
}

/* ────────────────────────── Popup & Snackbar ────────────────────────── */

function Dialog({ state, onClose }: { state: NonNullable<DialogState>; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className="proto-scrim absolute inset-0 z-40 grid place-items-center bg-forest/45 px-8"
      // Ketuk di luar popup = batal, sama dengan barrierDismissible di app.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div
        ref={ref}
        role="alertdialog"
        aria-label={state.title}
        tabIndex={-1}
        className={`proto-pop w-full rounded-panel bg-linear-to-b to-white to-40% p-6 text-center shadow-soft outline-none ${
          state.danger ? "from-danger-soft" : "from-mint"
        }`}
      >
        <span
          className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${
            state.danger ? "bg-danger-soft" : "bg-mint"
          }`}
        >
          <span
            className={`grid h-16 w-16 place-items-center rounded-full text-white ${
              state.danger ? "grad-danger" : "grad-brand-subtle"
            }`}
          >
            {state.icon}
          </span>
        </span>
        <p className="font-display mt-4 text-xl font-bold text-forest">{state.title}</p>
        <p className="mt-2 text-[13px] leading-normal text-muted">{state.message}</p>
        <div className="mt-6 flex gap-3">
          <AppButton variant="outline" onClick={onClose} className="flex-1 px-2 text-[13px]">
            {state.cancel}
          </AppButton>
          <AppButton
            variant={state.danger ? "danger" : "primary"}
            onClick={() => {
              onClose();
              state.onConfirm();
            }}
            className="flex-1 px-2 text-[13px]"
          >
            {state.confirm}
          </AppButton>
        </div>
      </div>
    </div>
  );
}

type ToastState = { msg: string; type: ToastType; icon?: ReactNode; key: number };

const TOAST_ICON: Record<ToastType, ReactNode> = {
  info: <InfoIcon size={18} />,
  success: <CheckIcon size={18} />,
  error: <AlertIcon size={18} />,
};

function Toast({ toast, bottom }: { toast: ToastState; bottom: number }) {
  return (
    <div
      role="status"
      className={`proto-toast pointer-events-none absolute inset-x-4 z-30 flex items-center gap-3 rounded-inner p-3 text-[13px] leading-normal text-white ${
        toast.type === "error" ? "grad-danger-under-text" : "grad-brand-subtle [--grad-angle:105deg]"
      }`}
      style={{ bottom }}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/18">
        {toast.icon ?? TOAST_ICON[toast.type]}
      </span>
      <span className="min-w-0 flex-1">{toast.msg}</span>
    </div>
  );
}

/* ────────────────────────── Navbar ────────────────────────── */

const TAB_ICON = { home: HomeIcon, catalog: BookIcon, wishlist: HeartIcon, profile: UserIcon };

function NavBar() {
  const { tab, goTab } = useProto();
  return (
    <div className="proto-nav-in grad-brand-subtle absolute inset-x-4 bottom-5 z-10 flex items-center justify-between rounded-full p-2 shadow-soft [--grad-angle:90deg]">
      {TABS.map((t) => {
        const Icon = TAB_ICON[t];
        const active = t === tab;
        return (
          <button
            key={t}
            type="button"
            onClick={() => goTab(t)}
            aria-label={TAB_LABEL[t]}
            aria-current={active ? "page" : undefined}
            className={`press flex cursor-pointer items-center rounded-full py-3 text-[13px] font-semibold [--press-scale:0.9] focus-visible:outline-fresh-light ${
              active ? "bg-mint px-4 text-forest" : "px-3 text-white/70"
            }`}
          >
            <Icon size={22} fill={active ? "currentColor" : "none"} />
            <span
              className={`grid transition-[grid-template-columns,margin] duration-[250ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] motion-reduce:transition-none ${
                active ? "ml-2 grid-cols-[1fr]" : "grid-cols-[0fr]"
              }`}
            >
              <span className="overflow-hidden">{TAB_LABEL[t]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ────────────────────────── Shell utama ────────────────────────── */

const PANELS: Record<Tab, ReactNode> = {
  home: <HomeTab />,
  catalog: <CatalogTab />,
  wishlist: <WishlistTab />,
  profile: <ProfileTab />,
};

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

  return (
    <div className="proto-fade relative h-full bg-background">
      <div
        className="relative h-full overflow-hidden"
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
            {PANELS[t]}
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
    case "address":
      return <AddressScreen />;
    case "addressForm":
      return <AddressFormScreen id={route.id} />;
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
  const [cart, setCart] = useState<Record<number, number>>({ 2: 1, 3: 2, 6: 1 });
  const [wishlist, setWishlist] = useState<number[]>([5, 2]);
  const [addresses, setAddresses] = useState<Address[]>([SEED_ADDRESS]);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [user, setUser] = useState({ name: "pembaca", email: "pembaca@gmail.com" });
  const [editingProfile, setEditingProfile] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState("All");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const routeKey = useRef(0);
  // Aksi yang tertunda karena belum ada alamat; dilanjutkan setelah alamat disimpan.
  const afterAddress = useRef<(() => void) | null>(null);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast: Proto["showToast"] = (msg, type = "info", icon) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type, icon, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const push = (route: Route, anim: RouteAnim = "none") =>
    setStack((s) => [...s, { route, anim, key: ++routeKey.current }]);
  const replace = (route: Route, anim: RouteAnim = "none") =>
    setStack((s) => [...s.slice(0, -1), { route, anim, key: ++routeKey.current }]);
  const pop = () => {
    if (leaving) return;
    afterAddress.current = null;
    const top = stack[stack.length - 1];
    if (!top || top.anim === "none") return setStack((s) => s.slice(0, -1));
    setLeaving(true);
    setTimeout(() => {
      setStack((s) => s.slice(0, -1));
      setLeaving(false);
    }, 300);
  };
  const goTab = (t: Tab, how: "tap" | "swipe" = "tap") => {
    setTabAnim(how === "swipe" ? (TABS.indexOf(t) > TABS.indexOf(tab) ? "next" : "prev") : null);
    setStack([]);
    setTab(t);
    if (t !== "profile") setEditingProfile(false);
  };

  const requireAddress = (action: string, run: () => void) => {
    if (addresses.length) return run();
    setDialog({
      icon: <PinIcon size={28} />,
      title: "Alamat Belum Ada",
      message: `Kamu harus menambahkan alamat pengiriman terlebih dahulu sebelum bisa ${action}.`,
      cancel: "Nanti",
      confirm: "Tambah Alamat",
      onConfirm: () => {
        afterAddress.current = run;
        push({ name: "addressForm" }, "slide");
      },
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
      requireAddress("menambahkan buku ke keranjang", () => {
        setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + qty }));
        showToast(`Buku "${bookById(id).title}" ditambahkan ke keranjang`, "success");
      }),
    setQty: (id, qty) =>
      setCart((c) => {
        const next = { ...c };
        if (qty <= 0) delete next[id];
        else next[id] = qty;
        return next;
      }),
    openCart: () => requireAddress("membuka keranjang", () => push({ name: "cart" }, "slide")),
    checkout: () => {
      const now = new Date();
      const id = orderCode(now);
      const addr = addresses.find((a) => a.isDefault) ?? addresses[0];
      const order: Order = {
        id,
        date: formatDateTime(now),
        deadline: formatDateTime(new Date(now.getTime() + 60 * 60 * 1000)),
        items: Object.entries(cart).map(([bid, qty]) => ({ id: Number(bid), qty })),
        status: "pending",
        address: addr ? fullAddress(addr) : "Belum ada alamat pengiriman.",
      };
      setOrders((o) => [order, ...o]);
      setCart({});
      replace({ name: "order", orderId: id });
    },
    wishlist,
    toggleWish: (id) => {
      const has = wishlist.includes(id);
      setWishlist((w) => (has ? w.filter((x) => x !== id) : [...w, id]));
      showToast(
        `Buku "${bookById(id).title}" ${has ? "dihapus dari" : "ditambahkan ke"} wishlist`,
        "success",
        <HeartIcon size={18} fill={has ? "none" : "currentColor"} />,
      );
    },
    addresses,
    saveAddress: (a, id) => {
      setAddresses((list) => {
        const base = a.isDefault ? list.map((x) => ({ ...x, isDefault: false })) : list;
        return id ? base.map((x) => (x.id === id ? { ...a, id } : x)) : [...base, { ...a, id: Date.now() }];
      });
      const next = afterAddress.current;
      pop();
      if (next) setTimeout(next, 320); // setelah form selesai bergeser keluar
      showToast(id ? "Alamat berhasil diperbarui" : "Alamat berhasil ditambahkan");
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
      const paidAt = formatDateTime(new Date());
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: "processing", paidAt } : o)));
      showToast("Pembayaran berhasil.");
    },
    cancelOrder: (id) => {
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)));
      showToast("Pesanan dibatalkan");
    },
    user,
    setUser,
    editingProfile,
    setEditingProfile,
    catalogCategory,
    setCatalogCategory,
    openCatalog: (category = "All") => {
      setCatalogCategory(category);
      goTab("catalog");
    },
    showDialog: setDialog,
    showToast,
    // Keranjang di app hanya ada di memori, jadi hilang saat logout.
    logout: () => {
      setSignedIn(false);
      setIntroPlayed(true);
      setStack([]);
      setTab("home");
      setTabAnim(null);
      setEditingProfile(false);
      setCart({});
    },
  };

  // Snackbar tampil di atas navbar atau bar bawah layar yang sedang dibuka.
  const top = stack.at(-1)?.route;
  const pendingOrder =
    top?.name === "order" && orders.some((o) => o.id === top.orderId && o.status === "pending");
  const hasBar = top?.name === "detail" || top?.name === "address" || top?.name === "addressForm";
  const toastBottom = pendingOrder ? 236 : hasBar ? 108 : top || editingProfile || !signedIn ? 16 : 100;

  return (
    <ProtoContext.Provider value={ctx}>
      <PhoneShell className="proto select-none [--phone-scale:0.7] min-[360px]:[--phone-scale:0.8] [&_input]:select-text">
        <div className="relative h-full">
          {!signedIn ? (
            <AuthFlow start={start} playIntro={!introPlayed} onDone={() => setSignedIn(true)} />
          ) : (
            <>
              <div className="h-full" inert={stack.length > 0}>
                <MainShell />
              </div>
              {stack.map((s, i) => (
                <div
                  key={s.key}
                  inert={i < stack.length - 1}
                  className={`absolute inset-0 z-10 bg-background ${
                    leaving && i === stack.length - 1 ? `proto-${s.anim}-out` : `proto-${s.anim}-in`
                  }`}
                >
                  <RouteView route={s.route} />
                </div>
              ))}
            </>
          )}

          {toast && <Toast key={toast.key} toast={toast} bottom={toastBottom} />}
          {dialog && <Dialog state={dialog} onClose={() => setDialog(null)} />}
        </div>
      </PhoneShell>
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
    <div ref={ref} className="isolate flex flex-col items-center gap-4">
      <PrototypePhone key={session} start={inView} />
      <button onClick={() => setSession((s) => s + 1)} className="press btn btn-sm btn-mint">
        ↺ Ulangi dari awal
      </button>
    </div>
  );
}
