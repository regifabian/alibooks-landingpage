import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: SCROLL_TOP_ON_RELOAD }} />
        {children}
      </body>
    </html>
  );
}
