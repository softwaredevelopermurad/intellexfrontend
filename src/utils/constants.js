// Backend-dəki config/constants.js ilə eyni olmalıdır

export const ROOM_FORMATS = [
  { key: "1v1", label: "1v1 (2 nəfər)" },
  { key: "1v2", label: "1v2 (3 nəfər)" },
  { key: "1v3", label: "1v3 (4 nəfər)" },
];

export const ROOM_ENTRY_FEES = [0, 3, 5, 10, 20, 40, 70, 100];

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