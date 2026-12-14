import Image from "next/image";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import AppPrototype from "@/components/AppPrototype";
import MobileNav from "@/components/MobileNav";
import NavLinks from "@/components/NavLinks";
import PressRipple from "@/components/PressRipple";
import {
  CartScreen,
  CatalogScreen,
  HomeScreen,
  PhoneFrame,
  ProfileScreen,
} from "@/components/PhoneMockup";
import {
  AndroidIcon,
  ArrowRightIcon,
  CartIcon,
  CardIcon,
  DownloadIcon,
  GithubIcon,
  HeartIcon,
  PinIcon,
  ReceiptIcon,
  SearchIcon,
  ShieldIcon,
  SparkIcon,
  SwipeIcon,
  UserIcon,
} from "@/components/icons";
import { site } from "@/components/site";

const NAV_LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#tampilan", label: "Tampilan" },
  { href: "#coba", label: "Coba App" },
  { href: "#faq", label: "FAQ" },
];

const FEATURES = [
  {
    icon: <SearchIcon />,
    title: "Katalog & pencarian",
    text: "Jelajahi seluruh koleksi buku, saring berdasarkan kategori, atau cari langsung lewat judul dan nama penulis.",
  },
  {
    icon: <HeartIcon />,
    title: "Wishlist",
    text: "Tandai buku yang menarik dengan satu ketukan. Wishlist tersimpan di akunmu dan siap dibuka kapan saja.",
  },
  {
    icon: <CartIcon />,
    title: "Keranjang praktis",
    text: "Kumpulkan beberapa buku sekaligus, atur jumlahnya, dan lihat total belanja beserta ongkir secara langsung.",
  },
  {
    icon: <CardIcon />,
    title: "Bayar langsung di aplikasi",
    text: "Bayar lewat Midtrans dengan QRIS, e-wallet, atau virtual account. Statusnya berubah otomatis setelah pembayaran diterima.",
  },
  {
    icon: <PinIcon />,
    title: "Kelola alamat",
    text: "Simpan beberapa alamat pengiriman, pilih alamat utama, dan ubah kapan pun dibutuhkan.",
  },
  {
    icon: <ReceiptIcon />,
    title: "Riwayat transaksi",
    text: "Pantau status setiap pesanan, dari menunggu pembayaran sampai selesai, dan batalkan selama belum dibayar.",
  },
  {
    icon: <UserIcon />,
    title: "Profil yang bisa diatur",
    text: "Ganti foto profil, username, email, dan password langsung dari aplikasi.",
  },
  {
    icon: <SwipeIcon />,
    title: "Navigasi yang luwes",
    text: "Pindah halaman lewat navbar atau cukup geser layar ke kiri dan kanan.",
  },
];

const STEPS = [
  {
    title: "Unduh & pasang",
    text: "Unduh file APK Ali Books, lalu pasang di HP Android kamu.",
  },
  {
    title: "Buat akun",
    text: "Daftar dengan email dan username, lalu tambahkan alamat pengiriman.",
  },
  {
    title: "Pilih buku",
    text: "Jelajahi katalog, simpan ke wishlist, dan masukkan buku ke keranjang.",
  },
  {
    title: "Checkout",
    text: "Tekan Bayar Sekarang, lalu bayar dengan QRIS, e-wallet, atau virtual account.",
  },
];

const TRY_STEPS = [
  {
    title: "Masuk ke akun",
    text: "Tekan Sign In atau Sign Up. Data akun sudah diisi contoh, jadi langsung tekan tombolnya.",
  },
  {
    title: "Buka keranjang",
    text: "Ketuk ikon keranjang di pojok kanan atas. Keranjang sudah berisi beberapa buku contoh yang jumlahnya bisa diatur.",
  },
  {
    title: "Jelajahi & simpan buku",
    text: "Cari di Katalog, pilih kategori, ketuk hati untuk Wishlist, atau geser layar ke kiri/kanan untuk pindah tab.",
  },
  {
    title: "Checkout pesanan",
    text: "Tekan Checkout, lalu Bayar Sekarang. Pembayarannya hanya simulasi. Pesanan muncul di Profile → Transaction History.",
  },
];

const FAQS = [
  {
    q: "Apakah Ali Books gratis?",
    a: "Ya. Aplikasi Ali Books gratis diunduh dan digunakan. Kamu hanya membayar buku yang kamu pesan.",
  },
  {
    q: "Apakah tersedia untuk iPhone (iOS)?",
    a: "Saat ini Ali Books baru tersedia untuk Android dalam bentuk file APK.",
  },
  {
    q: "Bagaimana cara membayar pesanan?",
    a: "Tekan Bayar Sekarang setelah checkout, lalu pilih QRIS, e-wallet, atau virtual account di halaman Midtrans. Selesaikan pembayaran dalam 60 menit. Statusnya berubah otomatis setelah pembayaran diterima. Saat ini pembayaran masih dalam mode uji coba (Sandbox), jadi pesanan belum diproses sebagai pembelian sungguhan.",
  },
  {
    q: "Muncul peringatan saat memasang APK, apakah aman?",
    a: "Android menampilkan peringatan untuk aplikasi yang dipasang di luar Play Store. Selama file diunduh dari halaman ini atau halaman rilis GitHub resmi Ali Books, kamu cukup mengizinkan pemasangan dari sumber tersebut.",
  },
  {
    q: "Apakah pesanan bisa dibatalkan?",
    a: "Bisa. Selama status pesanan masih Diproses, kamu dapat membatalkannya dari menu Riwayat Transaksi.",
  },
  {
    q: "Kenapa saya diminta menambahkan alamat dulu?",
    a: "Alamat pengiriman dibutuhkan agar pesanan bisa dikirim. Alamat pertama yang kamu tambahkan otomatis menjadi alamat utama.",
  },
];

function DownloadButton({
  variant = "dark",
  className = "",
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const styles =
    variant === "dark"
      ? "bg-brand text-white hover:bg-leaf"
      : "bg-fresh-light text-brand-dark hover:bg-white focus-visible:outline-fresh-light";
  return (
    <a
      href={site.apkUrl}
      className={`btn-press inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold ${styles} ${className}`}
    >
      <DownloadIcon size={18} />
      Download untuk Android
    </a>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-leaf">
        {eyebrow}
      </p>
      <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-brand sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-4 leading-relaxed text-muted">{text}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ───────────── Navbar ───────────── */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-background/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#" className="flex items-center gap-2">
            <Image src="/logo.webp" alt="" width={34} height={34} preload />
            <span className="font-display text-lg font-bold text-brand">{site.name}</span>
          </a>
          <NavLinks links={NAV_LINKS} />
          <div className="flex items-center gap-2">
            <a
              href="#download"
              className="btn-press rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-leaf"
            >
              Download
            </a>
            <MobileNav links={NAV_LINKS}>
              <DownloadButton className="w-full" />
            </MobileNav>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* ───────────── Hero ───────────── */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-fresh-light/20 blur-3xl"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.1fr_1fr] md:pb-28 md:pt-20">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-3.5 py-1.5 text-xs font-medium text-brand">
                <span className="h-2 w-2 rounded-full bg-fresh" />
                Versi {site.version} untuk Android
              </span>
              <h1 className="font-display mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-brand sm:text-5xl lg:text-6xl">
                Temukan buku favoritmu, pesan dari genggaman.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Ali Books adalah aplikasi toko buku yang membuat mencari, menyimpan,
                dan memesan buku jadi mudah — semuanya dari satu aplikasi yang ringan
                dan nyaman dipakai.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <DownloadButton />
                <a
                  href="#fitur"
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-brand/20 bg-white px-6 py-3.5 text-sm font-semibold text-brand hover:border-brand/40"
                >
                  Lihat fitur
                  <ArrowRightIcon size={16} />
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2">
                  <AndroidIcon size={18} className="text-leaf" /> Android
                </span>
                <span className="flex items-center gap-2">
                  <SparkIcon size={18} className="text-leaf" /> Gratis
                </span>
                <span className="flex items-center gap-2">
                  <ShieldIcon size={18} className="text-leaf" /> Akun pribadi
                </span>
              </div>
            </Reveal>

            <Reveal delay={150} className="relative flex justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-x-8 top-10 bottom-0 rounded-[3rem] bg-brand md:inset-x-4"
              />
              <PhoneFrame className="animate-float relative">
                <HomeScreen />
              </PhoneFrame>
            </Reveal>
          </div>
        </section>

        {/* ───────────── Highlight strip ───────────── */}
        <section className="bg-brand text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 text-center md:grid-cols-4">
            {[
              ["Gratis", "diunduh & dipakai"],
              ["Satu akun", "wishlist & alamat tersimpan"],
              ["QRIS & VA", "bayar langsung di aplikasi"],
              ["Android", "file APK siap pasang"],
            ].map(([big, small]) => (
              <div key={big}>
                <p className="font-display text-2xl font-bold text-fresh-light">{big}</p>
                <p className="mt-1 text-sm text-white/70">{small}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────── Features ───────────── */}
        <section id="fitur" className="scroll-mt-20 py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <SectionHeading
                eyebrow="Fitur"
                title="Semua yang kamu butuhkan untuk belanja buku"
                text="Dari menemukan buku pertama sampai pesanan tiba, Ali Books menyiapkan alur yang sederhana dan jelas."
              />
            </Reveal>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 4) * 80}>
                  <div className="h-full rounded-2xl border border-black/5 bg-white p-6 transition-shadow hover:shadow-lg hover:shadow-brand/5">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand/8 text-brand">
                      {f.icon}
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-ink">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── How it works ───────────── */}
        <section id="cara-kerja" className="scroll-mt-20 bg-surface-soft py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <SectionHeading
                eyebrow="Cara kerja"
                title="Empat langkah sampai buku di tanganmu"
              />
            </Reveal>
            <ol className="mt-14 grid gap-6 md:grid-cols-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} delay={i * 100}>
                  <li className="relative h-full rounded-2xl bg-white p-6">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-ink">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────────── Screens showcase ───────────── */}
        <section id="tampilan" className="scroll-mt-20 overflow-hidden py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <SectionHeading
                eyebrow="Tampilan"
                title="Bersih, hijau, dan mudah dipahami"
                text="Desain yang tenang dengan nuansa hijau membuat setiap halaman nyaman dilihat, dari katalog sampai profil."
              />
            </Reveal>
            <div className="mt-16 flex flex-wrap justify-center gap-10 lg:flex-nowrap lg:gap-8">
              {[
                { screen: <CatalogScreen />, label: "Katalog", text: "Cari & saring buku" },
                { screen: <CartScreen />, label: "Keranjang", text: "Atur jumlah & checkout" },
                { screen: <ProfileScreen />, label: "Profil", text: "Kelola akun & alamat" },
              ].map((s, i) => (
                <Reveal key={s.label} delay={i * 120} className={i === 1 ? "lg:-mt-6" : "lg:mt-6"}>
                  <PhoneFrame>{s.screen}</PhoneFrame>
                  <div className="mt-5 text-center">
                    <p className="font-semibold text-brand">{s.label}</p>
                    <p className="text-sm text-muted">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Interactive prototype ───────────── */}
        <section id="coba" className="scroll-mt-20 bg-surface-soft py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[1fr_auto] md:gap-16">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-widest text-leaf">
                Coba langsung
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-brand sm:text-4xl">
                Rasakan alurnya sebelum mengunduh
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">
                Ini prototype interaktif yang meniru alur app Ali Books. Semua tombolnya bisa
                diklik — dari login, belanja, sampai checkout. Datanya hanya contoh dan tidak
                tersimpan ke mana pun.
              </p>
              <ol className="mt-8 space-y-4">
                {TRY_STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{s.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={150} className="flex justify-center">
              <AppPrototype />
            </Reveal>
          </div>
        </section>

        {/* ───────────── Download CTA ───────────── */}
        <section id="download" className="scroll-mt-20 px-5 pb-24">
          <Reveal>
            <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-brand px-6 py-16 text-white sm:px-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-fresh-light/15 blur-3xl"
              />
              <div className="relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    Siap mulai membaca?
                  </h2>
                  <p className="mt-4 max-w-lg leading-relaxed text-white/75">
                    Unduh Ali Books sekarang dan temukan buku berikutnya yang ingin kamu
                    baca. Gratis, tanpa ribet.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <DownloadButton variant="light" />
                    <a
                      href={site.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold hover:bg-white/10 focus-visible:outline-fresh-light"
                    >
                      <GithubIcon size={18} />
                      Lihat di GitHub
                    </a>
                  </div>
                  <p className="mt-4 text-xs text-white/50">
                    Versi {site.version} · File APK untuk Android
                  </p>
                </div>
                <div className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/10">
                  <p className="font-semibold">Cara memasang APK</p>
                  <ol className="mt-4 space-y-4 text-sm text-white/75">
                    {[
                      "Unduh file Ali-Books.apk dengan tombol di samping.",
                      "Buka file tersebut dari notifikasi unduhan atau folder Download.",
                      "Jika diminta, izinkan pemasangan dari sumber ini.",
                      "Buka Ali Books, buat akun, dan mulai jelajahi buku.",
                    ].map((t, i) => (
                      <li key={t} className="flex gap-3">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-fresh-light text-xs font-bold text-brand-dark">
                          {i + 1}
                        </span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ───────────── FAQ ───────────── */}
        <section id="faq" className="scroll-mt-20 pb-24">
          <div className="mx-auto max-w-3xl px-5">
            <Reveal>
              <SectionHeading eyebrow="FAQ" title="Pertanyaan yang sering ditanyakan" />
            </Reveal>
            <div className="mt-12 space-y-3">
              {FAQS.map((f) => (
                <Reveal key={f.q}>
                  <details className="group rounded-2xl border border-black/5 bg-white px-6 py-5 open:shadow-sm">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint text-brand transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ───────────── Footer ───────────── */}
      <footer className="border-t border-black/5 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 md:flex-row">
          <div className="flex items-center gap-2">
            <Image src="/logo.webp" alt="" width={30} height={30} />
            <div>
              <p className="font-bold text-brand">{site.name}</p>
              <p className="text-xs text-muted">Temukan & pesan buku dari genggaman.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-brand">
                {l.label}
              </a>
            ))}
            <a
              href={site.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-brand"
            >
              <GithubIcon size={16} /> GitHub
            </a>
          </div>
          <p className="text-xs text-muted">© {site.year} {site.name}</p>
        </div>
      </footer>
      <PressRipple />
    </>
  );
}
