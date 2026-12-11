// Backend-dəki config/constants.js ilə eyni olmalıdır

export const ROOM_FORMATS = [
  { key: "1v1", label: "1v1 (2 nəfər)" },
  { key: "1v2", label: "1v2 (3 nəfər)" },
  { key: "1v3", label: "1v3 (4 nəfər)" },
];

export const ROOM_ENTRY_FEES = [0, 3, 5, 10, 20, 40, 70, 100];

// Backend /categories cavab verməyəndə göstərilən siyahı (slug-lar backend ilə eyni olmalıdır)
export const DEFAULT_CATEGORIES = [
  { slug: "all", name: "Bütün Elmlər", questionCount: 10000 },
  { slug: "physics", name: "Fizika", questionCount: 1000 },
  { slug: "chemistry", name: "Kimya", questionCount: 1000 },
  { slug: "biology", name: "Biologiya", questionCount: 1000 },
  { slug: "mathematics", name: "Riyaziyyat", questionCount: 1000 },
  { slug: "astronomy", name: "Astronomiya və Kosmos", questionCount: 1000 },
  { slug: "informatics", name: "İnformatika və Süni İntellekt", questionCount: 1000 },
  { slug: "medicine", name: "Tibb və Anatomiya", questionCount: 1000 },
  { slug: "geography", name: "Geologiya və Coğrafiya", questionCount: 1000 },
  { slug: "psychology", name: "Psixologiya və Neyroelm", questionCount: 1000 },
  { slug: "engineering", name: "Mühəndislik və Texnologiya", questionCount: 1000 },
];

// ---------- Duellər və Paketlər (/duels) ----------
export const DUEL_FORMATS = [
  { key: "1v1", title: "1v1 Duel", opponents: 1 },
  { key: "1v2", title: "1v2 Üçlü", opponents: 2 },
  { key: "1v3", title: "1v3 Dördlü", opponents: 3 },
];

export const DUEL_MODES = [
  { key: "mixed", label: "Qarışıq Çempionat" },
  { key: "science", label: "Bilik Dueli" },
  { key: "logic", label: "Bacarıq Sınağı" },
];

// 5-li bilet paketləri yalnız bu format üçündür
export const DUEL_TICKET_FORMAT = "1v1";

// opponents — nümunə rəqib adları (format üzrə ilk 1, 2 və ya 3-ü göstərilir)
// welcomeTickets — giriş etməmiş istifadəçiyə göstərilən bilet sayı
export const DUEL_PACKAGES = [
  {
    fee: 3,
    name: "Start Paketi",
    questions: 5,
    seconds: 15,
    prizes: { "1v1": 5.1, "1v2": 7.5, "1v3": 10 },
    packPrice: 13,
    packNote: "-2 ₼",
    welcomeTickets: 1,
    opponents: ["Rəşad M.", "Səbinə K.", "Tural Ə."],
  },
  {
    fee: 5,
    name: "Klassik Paket",
    questions: 5,
    seconds: 14,
    prizes: { "1v1": 8.5, "1v2": 12.5, "1v3": 17 },
    packPrice: 22,
    packNote: "-3 ₼",
    opponents: ["Səbinə K.", "Tural Ə.", "Orxan V."],
  },
  {
    fee: 10,
    name: "Çempion Paketi",
    questions: 6,
    seconds: 13,
    prizes: { "1v1": 17.5, "1v2": 26, "1v3": 34 },
    packPrice: 44,
    packNote: "-6 ₼",
    opponents: ["Orxan V.", "Nigar Ə.", "Ləman H."],
  },
  {
    fee: 20,
    name: "Standart Arena",
    questions: 7,
    seconds: 12,
    prizes: { "1v1": 35, "1v2": 52, "1v3": 68 },
    packPrice: 86,
    packNote: "Kassa",
    opponents: ["Nigar Ə.", "Ləman H.", "Fərid N."],
  },
  {
    fee: 40,
    name: "Master Paketi",
    questions: 8,
    seconds: 11,
    prizes: { "1v1": 72, "1v2": 105, "1v3": 138 },
    packPrice: 172,
    packNote: "Kassa",
    opponents: ["Kamran Q.", "Fərid N.", "Zəhra M."],
  },
  {
    fee: 70,
    name: "Ekspert Liqası",
    questions: 9,
    seconds: 10,
    prizes: { "1v1": 128, "1v2": 185, "1v3": 245 },
    packPrice: 300,
    packNote: "Kassa",
    opponents: ["Zəhra M.", "Elvin R.", "Murad S."],
  },
  {
    fee: 100,
    name: "Grandmaster VIP",
    questions: 10,
    seconds: 9,
    prizes: { "1v1": 185, "1v2": 268, "1v3": 355 },
    packPrice: 430,
    packNote: "Kassa",
    opponents: ["Aysel H.", "Elvin R.", "Murad S."],
  },
];

export const MARATHON_FORMAT_INFO = {
  mixed: { title: "Qarışıq Çempionat", sub: "Elm + Sürətli Məntiq" },
  science: { title: "Elmi Bilik Testi", sub: "10 Elm Sahəsi Üzrə" },
  logic: { title: "Məntiq Sınağı", sub: "Ardıcıllıq və Hesablama" },
};

// Marafon xəritəsində sağ tərəfdəki yazılar
export const STAGE_LABELS = {
  1: { main: "Rəqəmsal Sertifikat + Turnir Xalı" },
  2: { main: "Turnir Xalı + Yarımfinala Vəsiqə" },
  3: { sub: "Sabit yarış mükafatı" },
  4: { main: "Finala Vəsiqə + Reytinq Bonusu", sub: "Təsnifat mərhələsi" },
  5: { sub: "Əsas Sabit Mükafat Fondu" },
};

export const NAV_ITEMS = [
  { to: "/", label: "Ana Səhifə", end: true },
  { to: "/duels", label: "Duellər" },
  { to: "/tournaments", label: "Turnirlər" },
  { to: "/marathon", label: "5 Mərhələli Marafon" },
  { to: "/live", label: "Canlı Otaqlar" },
  { to: "/leaderboard", label: "Liderlər" },
  { to: "/messages", label: "Mesajlar" },
  { to: "/legal", label: "Qaydalar və Hüquq" },
  { to: "/company", label: "Şirkət Haqqında" },
];

export const TRANSACTION_LABELS = {
  deposit: "Balans artımı",
  withdrawal: "Çıxarış",
  entry_fee: "İştirak haqqı",
  prize: "Mükafat",
  refund: "Geri qaytarma",
  bonus: "Bonus",
};

export const KYC_LABELS = {
  none: "Təsdiqlənməyib",
  pending: "Yoxlanılır",
  verified: "Təsdiqlənib",
  rejected: "Rədd edilib",
};

export const GAME_MODE_LABELS = { duel: "Duel", marathon: "Marafon", tournament: "Turnir" };