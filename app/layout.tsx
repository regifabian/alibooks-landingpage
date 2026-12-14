import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

/** Judul, angka, dan harga. */
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

/** Teks lainnya. */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ali Books — Temukan & pesan buku dari genggamanmu",
  description:
    "Ali Books adalah aplikasi toko buku untuk Android. Jelajahi koleksi buku, simpan wishlist, dan pesan dengan mudah. Gratis diunduh.",
  openGraph: {
    title: "Ali Books",
    description:
      "Jelajahi koleksi buku, simpan wishlist, dan pesan dengan mudah dari satu aplikasi.",
    images: ["/logo.webp"],
  },
};

/**
 * Saat halaman di-refresh, mulai lagi dari paling atas: posisi scroll lama tidak
 * dipulihkan dan tujuan menu (mis. #faq) dihapus dari URL. Link langsung ke
 * section tetap berfungsi. scrollRestoration diatur di setiap kunjungan, bukan
 * hanya saat refresh, karena browser membacanya sebelum script ini berjalan.
 */
const SCROLL_TOP_ON_RELOAD = `
history.scrollRestoration = "manual";
if (location.hash && performance.getEntriesByType("navigation")[0]?.type === "reload") {
  history.replaceState(history.state, "", location.pathname + location.search);
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${bricolage.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: SCROLL_TOP_ON_RELOAD }} />
        {children}
      </body>
    </html>
  );
}
