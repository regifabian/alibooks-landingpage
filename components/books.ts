/** Buku contoh, sama dengan `dummyBooks` di app (lib/models/book_model.dart). */
export type SampleBook = {
  id: number;
  title: string;
  author: string;
  price: number;
  cover: string;
  category: string;
  synopsis: string;
};

export const SAMPLE_BOOKS = {
  atomicHabits: {
    id: 1,
    title: "Atomic Habits",
    author: "James Clear",
    price: 108000,
    cover: "/covers/atomic-habits.webp",
    category: "Productivity",
    synopsis:
      "Atomic Habits karya James Clear adalah buku pengembangan diri yang membahas bagaimana perubahan kecil (atomis) yang dilakukan secara konsisten dapat menghasilkan perubahan besar dalam hidup. Melalui kerangka Four Laws of Behavior Change, Clear menjelaskan cara membangun kebiasaan baik dan menghilangkan kebiasaan buruk secara efektif.",
  },
  filosofiTeras: {
    id: 2,
    title: "Filosofi Teras",
    author: "Henry Manampiring",
    price: 95000,
    cover: "/covers/filosofi-teras.webp",
    category: "Mindset",
    synopsis:
      "Filosofi Teras adalah pengantar filsafat Stoa (Stoisisme) yang dikemas secara praktis dan relevan untuk mengatasi kekhawatiran, overthinking, serta emosi negatif dalam kehidupan sehari-hari.",
  },
  bicaraSeni: {
    id: 3,
    title: "Bicara Ada Seninya",
    author: "Larry King",
    price: 85000,
    cover: "/covers/bicara-ada-seninya.webp",
    category: "Communication",
    synopsis:
      "Bicara Ada Seninya membagikan rahasia komunikasi efektif dari sang maestro wawancara legendaris, bagaimana berbicara dengan percaya diri kepada siapa saja, kapan saja, dan dalam situasi apa saja.",
  },
  bodoAmat: {
    id: 4,
    title: "Bodo Amat",
    author: "Mark Manson",
    price: 89000,
    cover: "/covers/bodo-amat.webp",
    category: "Mindset",
    synopsis:
      "Sebuah Seni untuk Bersikap Bodo Amat adalah panduan realistis untuk fokus pada hal-hal yang benar-benar bermakna dalam hidup, dan melepaskan tekanan untuk selalu merasa positif di segala situasi.",
  },
  beraniTidakDisukai: {
    id: 5,
    title: "Berani Tidak Disukai",
    author: "Ichiro Kishimi",
    price: 99000,
    cover: "/covers/berani-tidak-disukai.webp",
    category: "Mindset",
    synopsis:
      "Berani Tidak Disukai mengupas psikologi Alfred Adler melalui dialog filosofis tentang bagaimana membebaskan diri dari ekspektasi orang lain dan menemukan kebahagiaan sejati.",
  },
  psychologyOfMoney: {
    id: 6,
    title: "Psychology of Money",
    author: "Morgan Housel",
    price: 115000,
    cover: "/covers/psychology-of-money.webp",
    category: "Finance",
    synopsis:
      "The Psychology of Money mengajarkan bahwa kesuksesan finansial bukan hanya soal kepintaran matematika atau rumus keuangan, melainkan tentang bagaimana perilaku dan psikologi kita memperlakukan uang.",
  },
  thinkAndGrowRich: {
    id: 7,
    title: "Think and Grow Rich",
    author: "Napoleon Hill",
    price: 79000,
    cover: "/covers/think-and-grow-rich.webp",
    category: "Finance",
    synopsis:
      "Karya klasik legendaris tentang rahasia keberhasilan dan kekayaan dari tokoh-tokoh paling sukses di dunia, berlandaskan kekuatan pikiran, tekad, dan rencana yang terorganisir.",
  },
  thinkingFastAndSlow: {
    id: 8,
    title: "Thinking Fast and Slow",
    author: "Daniel Kahneman",
    price: 125000,
    cover: "/covers/thinking-fast-and-slow.webp",
    category: "Productivity",
    synopsis:
      "Pemenang Nobel Daniel Kahneman membedah dua sistem yang mengendalikan cara berpikir manusia: Sistem 1 yang cepat dan intuitif, serta Sistem 2 yang lambat, logis, dan analitis.",
  },
  winFriends: {
    id: 9,
    title: "How to Win Friends",
    author: "Dale Carnegie",
    price: 92000,
    cover: "/covers/win-friends.webp",
    category: "Communication",
    synopsis:
      "Panduan abadi hubungan antarmanusia dan pengaruh interpersonal yang telah membantu jutaan orang meraih kesuksesan dalam bisnis maupun kehidupan pribadi.",
  },
} satisfies Record<string, SampleBook>;

/** Urutannya sama dengan `defaultCategories` di app. Gambarnya di public/categories/. */
export const CATEGORIES = ["Mindset", "Communication", "Productivity", "Finance"];

export const DELIVERY_FEE = 12000;

export const rupiah = (n: number) =>
  "Rp " + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
