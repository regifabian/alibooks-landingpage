/** Buku contoh, sama dengan `dummyBooks` di app (lib/models/book_model.dart). */
export const SAMPLE_BOOKS = {
  atomicHabits: book("Atomic Habits", "James Clear", 108000, "atomic-habits"),
  filosofiTeras: book("Filosofi Teras", "Henry Manampiring", 95000, "filosofi-teras"),
  bicaraSeni: book("Bicara Ada Seninya", "Larry King", 85000, "bicara-ada-seninya"),
  bodoAmat: book("Bodo Amat", "Mark Manson", 89000, "bodo-amat"),
  beraniTidakDisukai: book("Berani Tidak Disukai", "Ichiro Kishimi", 99000, "berani-tidak-disukai"),
  psychologyOfMoney: book("Psychology of Money", "Morgan Housel", 115000, "psychology-of-money"),
};

export type SampleBook = ReturnType<typeof book>;

function book(title: string, author: string, price: number, cover: string) {
  return { title, author, price, cover: `/covers/${cover}.webp` };
}

export const rupiah = (n: number) =>
  "Rp " + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
