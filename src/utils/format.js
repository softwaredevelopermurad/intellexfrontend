// 20 → "20.00 ₼"
export const money = (n, digits = 2) => `${Number(n || 0).toFixed(digits)} ₼`;

// 1000 → "1,000"
export const num = (n) => Number(n || 0).toLocaleString("en-US");

// 1 → "01"
export const pad2 = (n) => String(n).padStart(2, "0");

// Sıra şəkilçisi: 1 → "ci", 3 → "cü", 6 → "cı", 9 → "cu", 10 → "cu", 40 → "cı", 100 → "cü"
// İstifadə: `${n}-${ordinal(n)} yer`
const UNITS = { 1: "ci", 2: "ci", 3: "cü", 4: "cü", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cu" };
const TENS = { 1: "cu", 2: "ci", 3: "cu", 4: "cı", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cı" };
export const ordinal = (n) => {
  const x = Math.abs(Math.trunc(Number(n) || 0));
  if (x === 0) return "cı";
  if (x % 10) return UNITS[x % 10];
  if (x % 100) return TENS[(x % 100) / 10];
  if (x % 1000) return "cü"; // yüz-üncü
  return "ci"; // min-inci
};

// Tarix → "21:16"
export const timeHM = (d) =>
  new Date(d).toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit", hour12: false });

// Tarix → "08.12.2026"
export const dateShort = (d) => new Date(d).toLocaleDateString("az-AZ");

// Tarix → "08 Dekabr 2026"
const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "İyun", "İyul", "Avqust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];
export const dateLong = (d) => {
  const x = new Date(d);
  return `${pad2(x.getDate())} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
};

export const feeLabel = (fee) => (Number(fee) === 0 ? "Pulsuz" : `${fee} ₼`);

export const roomLink = (code) => `${window.location.origin}/rooms/${code}`;

export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};