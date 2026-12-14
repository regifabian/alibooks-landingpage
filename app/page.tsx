import Image from "next/image";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import AppPrototype from "@/components/AppPrototype";
import { PaymentPreview, ShelfPreview } from "@/components/FeaturePreviews";
import MobileNav from "@/components/MobileNav";
import NavLinks from "@/components/NavLinks";
import PressEffect from "@/components/PressEffect";
import SiteHeader from "@/components/SiteHeader";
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
  PlusIcon,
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

const MAIN_FEATURES = [
  {
    icon: <SearchIcon />,
    title: "Katalog & pencarian",
    text: "Jelajahi seluruh koleksi buku, saring berdasarkan kategori, atau cari langsung lewat judul dan nama penulis.",
    preview: <ShelfPreview />,
    className: "lg:col-span-7",
  },
  {
    icon: <CardIcon />,
    title: "Bayar langsung di aplikasi",
    text: "Bayar lewat Midtrans dengan QRIS, e-wallet, atau virtual account. Statusnya berubah otomatis setelah pembayaran diterima.",
    preview: <PaymentPreview />,
    className: "lg:col-span-5",
  },
];

const FEATURES = [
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

const SCREENS = [
  { screen: <CatalogScreen />, label: "Katalog", text: "Cari & saring buku" },
  { screen: <CartScreen />, label: "Keranjang", text: "Atur jumlah & checkout" },
  { screen: <ProfileScreen />, label: "Profil", text: "Kelola akun & alamat" },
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
    a: "Bisa. Selama status pesanan masih Menunggu Pembayaran, kamu dapat membatalkannya dari menu Riwayat Transaksi.",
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
  return (
    <a
      href={site.apkUrl}
      className={`press btn ${variant === "dark" ? "btn-primary" : "btn-fresh"} ${className}`}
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
      <p className="label-pill">{eyebrow}</p>
      <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-brand sm:text-4xl">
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
      <SiteHeader>
        <nav className="mx-auto flex h-(--nav-h) max-w-6xl items-center justify-between px-5">
          <a href="#" className="flex items-center gap-2">
            <Image src="/logo.webp" alt="" width={34} height={34} preload />
            <span className="font-display text-lg font-bold text-brand">{site.name}</span>
          </a>
          <NavLinks links={NAV_LINKS} />
          <div className="flex items-center gap-2">
            <a
              href="#download"
              className="press btn btn-sm btn-primary"
            >
              Download
            </a>
            <MobileNav links={NAV_LINKS}>
              <DownloadButton className="w-full" />
            </MobileNav>
          </div>
        </nav>
      </SiteHeader>

      <main className="flex-1">
        {/* ───────────── Hero ───────────── */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-32 h-[520px] w-[520px] rounded-full bg-fresh-light/20 blur-3xl"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.1fr_1fr] md:pb-28 md:pt-20">
            <Reveal>
              <span className="label-pill">
                <span className="h-2 w-2 rounded-full bg-leaf" />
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
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <DownloadButton />
                <a
                  href="#fitur"
                  className="press btn btn-outline"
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
                className="grad-brand absolute inset-x-2 top-10 bottom-0 overflow-hidden rounded-section shadow-cover sm:inset-x-16 md:inset-x-0 lg:inset-x-4"
              >
                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-mint/35 blur-3xl" />
              </div>
              <PhoneFrame label="Layar Beranda di app Ali Books" className="animate-float [--phone-scale:0.67]">
                <HomeScreen />
              </PhoneFrame>
            </Reveal>
          </div>
        </section>

        {/* ───────────── Highlight strip ───────────── */}
        <section className="px-5">
          <div className="grad-brand-under-text mx-auto grid max-w-278 grid-cols-2 gap-x-4 gap-y-8 rounded-panel-lg px-5 py-10 text-center shadow-soft md:grid-cols-4 md:px-8 md:py-12">
            {[
              ["Gratis", "diunduh & dipakai"],
              ["Satu akun", "wishlist & alamat tersimpan"],
              ["QRIS & VA", "bayar langsung di aplikasi"],
              ["Android", "file APK siap pasang"],
            ].map(([big, small]) => (
              <div key={big}>
                <p className="font-display text-2xl font-bold text-fresh-light">{big}</p>
                <p className="mt-1 text-sm text-white/85">{small}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────── Features ───────────── */}
        <section id="fitur" className="anchor [--anchor-inset:6rem] py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <SectionHeading
                eyebrow="Fitur"
                title="Semua yang kamu butuhkan untuk belanja buku"
                text="Dari menemukan buku pertama sampai pesanan tiba, Ali Books menyiapkan alur yang sederhana dan jelas."
              />
            </Reveal>
            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
              {MAIN_FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={i * 80} className={`min-w-0 ${f.className}`}>
                  <div className="card flex h-full flex-col p-6 sm:p-7">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-mint text-forest">
                      {f.icon}
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold text-ink">{f.title}</h3>
                    <p className="mb-6 mt-2 max-w-lg leading-relaxed text-muted">{f.text}</p>
                    <div className="flex-1">{f.preview}</div>
                  </div>
                </Reveal>
              ))}
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 80} className="lg:col-span-4">
                  <div className="card h-full p-6">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-mint text-forest">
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
        <section id="cara-kerja" className="anchor [--anchor-inset:6rem] bg-surface-soft py-24">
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
                  <li className="card h-full p-6">
                    <span className="grid grad-brand-subtle h-12 w-12 place-items-center rounded-full font-display text-lg font-bold text-white">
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
        <section id="tampilan" className="anchor [--anchor-inset:6rem] overflow-hidden py-24">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal>
              <SectionHeading
                eyebrow="Tampilan"
                title="Bersih, hijau, dan mudah dipahami"
                text="Desain yang tenang dengan nuansa hijau membuat setiap halaman nyaman dilihat, dari katalog sampai profil."
              />
            </Reveal>
            <Reveal className="relative mt-10 md:mt-14">
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[45%] aspect-square w-[min(640px,130%)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,var(--color-fresh-light),transparent)] opacity-60"
              />
              {/* Di HP digeser satu per satu, mulai md berjajar. */}
              <div className="no-scrollbar relative -mx-5 flex snap-x snap-mandatory items-center overflow-x-auto py-6 md:mx-0 md:justify-center md:gap-4 md:overflow-visible lg:gap-12">
                {SCREENS.map((s, i) => (
                  <figure
                    key={s.label}
                    className="flex w-[82%] shrink-0 snap-center flex-col items-center first:ml-[9%] last:mr-[9%] md:w-auto md:first:ml-0 md:last:mr-0"
                  >
                    <PhoneFrame
                      label={`Layar ${s.label} di app Ali Books`}
                      className={
                        i === 1
                          ? "[--phone-scale:0.7] md:[--phone-scale:0.66] lg:[--phone-scale:0.78]"
                          : "[--phone-scale:0.7] md:[--phone-scale:0.56] lg:[--phone-scale:0.66]"
                      }
                    >
                      {s.screen}
                    </PhoneFrame>
                    <figcaption className="mt-7 text-center">
                      <p className="font-display text-lg font-bold text-brand">{s.label}</p>
                      <p className="text-sm text-muted">{s.text}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ───────────── Interactive prototype ───────────── */}
        <section id="coba" className="anchor [--anchor-inset:6rem] bg-background py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1fr_auto] md:gap-16">
            {/* Di lg, pb-14 = tombol "Ulangi dari awal", supaya card sejajar tepi bawah HP. */}
            <Reveal className="flex flex-col lg:pb-14">
              <p className="label-pill self-start">Coba langsung</p>
              <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-brand sm:text-4xl">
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
                    <span className="grid h-8 w-8 grad-brand-subtle shrink-0 place-items-center rounded-full font-display text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{s.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-auto hidden pt-8 min-[880px]:block">
                <div className="card flex items-center gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint text-forest">
                    <SwipeIcon />
                  </span>
                  <p className="text-sm leading-relaxed text-muted">
                    Geser layar ke kiri atau kanan untuk pindah tab, atau tekan{" "}
                    <span className="font-semibold text-ink">Ulangi dari awal</span> untuk mulai lagi.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={150} className="flex justify-center">
              <AppPrototype />
            </Reveal>
          </div>
        </section>

        {/* ───────────── Download CTA ───────────── */}
        <section id="download" className="anchor px-5 pb-24">
          <Reveal>
            <div className="relative mx-auto max-w-278 on-dark grad-brand overflow-hidden rounded-section px-6 py-14 text-white shadow-cover sm:px-14 sm:py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-mint/25 blur-3xl"
              />
              <div className="relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    Siap mulai membaca?
                  </h2>
                  <p className="mt-4 max-w-lg leading-relaxed text-white/85">
                    Unduh Ali Books sekarang dan temukan buku berikutnya yang ingin kamu
                    baca. Gratis, tanpa ribet.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <DownloadButton variant="light" />
                    <a
                      href={site.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press btn btn-outline-dark"
                    >
                      <GithubIcon size={18} />
                      Lihat di GitHub
                    </a>
                  </div>
                  <p className="mt-4 text-xs text-white/85">
                    Versi {site.version} · File APK untuk Android
                  </p>
                </div>
                <div className="rounded-card bg-brand-dark/50 p-6 sm:p-7">
                  <p className="font-display text-lg font-bold">Cara memasang APK</p>
                  <ol className="mt-4 space-y-4 text-sm leading-relaxed text-white/90">
                    {[
                      "Unduh file Ali-Books.apk dengan tombol Download untuk Android.",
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
        <section id="faq" className="anchor pb-24">
          <div className="mx-auto max-w-3xl px-5">
            <Reveal>
              <SectionHeading eyebrow="FAQ" title="Pertanyaan yang sering ditanyakan" />
            </Reveal>
            <div className="mt-12 space-y-3">
              {FAQS.map((f) => (
                <Reveal key={f.q}>
                  <details className="press card card-press group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card px-6 py-5 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint text-forest transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">
                        <PlusIcon size={18} strokeWidth={2.2} />
                      </span>
                    </summary>
                    <p className="press-none px-6 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ───────────── Footer ───────────── */}
      <footer className="bg-surface-soft">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 md:flex-row">
          <div className="flex items-center gap-2">
            <Image src="/logo.webp" alt="" width={30} height={30} />
            <div>
              <p className="font-display font-bold text-brand">{site.name}</p>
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
      <PressEffect />
    </>
  );
}
