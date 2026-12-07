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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
