/** Pengaturan link & info rilis. Ubah di sini kalau versi / repo berganti. */
export const site = {
  name: "Ali Books",
  /**
   * Alamat website, mis. "https://contoh.com", untuk URL gambar pratinjau link.
   * Kosong = Next.js memakai domain dari Vercel, atau localhost di luar Vercel.
   */
  url: "",
  version: "1.1.0",
  /** Tahun di footer (ditulis tetap karena halaman di-prerender). */
  year: 2026,
  /** Repo app Flutter Ali Books (dipakai di footer). */
  repoUrl: "https://github.com/regifabian/alibooks",
  /** Link tombol "Lihat di GitHub" (repo app Flutter). */
  releasesUrl: "https://github.com/regifabian/alibooks",
  /**
   * Link unduh langsung APK dari rilis terbaru repo `alibooks`. Nama file di
   * bagian Assets rilis GitHub harus persis "Ali-Books.apk".
   */
  apkUrl:
    "https://github.com/regifabian/alibooks/releases/latest/download/Ali-Books.apk",
};
