import Image from "next/image";
import { HeartIcon } from "./icons";

/*
 * Cuplikan UI app untuk dua card besar di section Fitur. Hanya gambar, jadi
 * disembunyikan dari pembaca layar. Judul dan harga dari dummyBooks di app.
 */

const SHELF = [
  { title: "Atomic Habits", author: "James Clear", price: "Rp 108.000", cover: "atomic-habits" },
  { title: "Filosofi Teras", author: "Henry Manampiring", price: "Rp 95.000", cover: "filosofi-teras" },
  { title: "Psychology of Money", author: "Morgan Housel", price: "Rp 115.000", cover: "psychology-of-money" },
  { title: "Berani Tidak Disukai", author: "Ichiro Kishimi", price: "Rp 99.000", cover: "berani-tidak-disukai" },
  { title: "Bicara Ada Seninya", author: "Larry King", price: "Rp 85.000", cover: "bicara-ada-seninya" },
];

/** Rak buku seperti di Beranda app. Sengaja terpotong di sisi kanan. */
export function ShelfPreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full items-center gap-3 overflow-hidden rounded-inner bg-mint/60 p-4"
    >
      {SHELF.map((b, i) => (
        <div key={b.cover} className="w-[136px] shrink-0 rounded-card bg-white p-2.5 shadow-soft">
          <div className="relative">
            <Image
              src={`/covers/${b.cover}.webp`}
              alt=""
              width={116}
              height={174}
              className="aspect-[2/3] w-full rounded-inner object-cover shadow-cover-small"
            />
            <span
              className={`absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-white shadow-on-cover ${
                i === 1 ? "text-danger" : "text-muted"
              }`}
            >
              <HeartIcon size={14} fill={i === 1 ? "currentColor" : "none"} />
            </span>
          </div>
          <p className="mt-3 truncate text-[13px] font-bold text-ink">{b.title}</p>
          <p className="truncate text-[11px] text-muted">{b.author}</p>
          <p className="font-display mt-1 text-sm font-bold text-forest">{b.price}</p>
        </div>
      ))}
    </div>
  );
}

/** Kartu pesanan yang belum dibayar, seperti di Detail Transaksi. */
export function PaymentPreview() {
  return (
    <div
      aria-hidden="true"
      className="grid h-full place-items-center rounded-inner bg-mint/60 p-4"
    >
      <div className="w-full max-w-sm rounded-card bg-white p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-sm font-semibold text-ink">AB-261214-7K2Q</p>
          <span className="rounded-full bg-status-pending-soft px-2.5 py-1 text-[11px] font-semibold text-status-pending">
            Menunggu Pembayaran
          </span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Image
            src="/covers/atomic-habits.webp"
            alt=""
            width={44}
            height={66}
            className="aspect-[2/3] w-11 rounded-lg object-cover shadow-cover-small"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">Atomic Habits</p>
            <p className="text-[11px] text-muted">James Clear</p>
            <p className="mt-1 text-xs text-muted">1 x Rp 108.000</p>
          </div>
        </div>
        <div className="mt-4 space-y-1.5 rounded-inner bg-surface-soft p-3 text-xs text-muted">
          <p className="flex justify-between">
            Ongkir <span className="font-semibold text-ink">Rp 12.000</span>
          </p>
          <p className="flex items-baseline justify-between font-semibold text-ink">
            Total
            <span className="font-display text-base font-bold text-forest">Rp 120.000</span>
          </p>
        </div>
        <div className="grad-brand-subtle mt-4 rounded-full py-3.5 text-center text-sm font-semibold text-white [--grad-angle:105deg]">
          Bayar Sekarang
        </div>
      </div>
    </div>
  );
}
