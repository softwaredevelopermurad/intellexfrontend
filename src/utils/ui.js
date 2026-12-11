// Təkrarlanan Tailwind klasları bir yerdə — bütün .jsx faylları bunlardan istifadə edir
import { twMerge } from "tailwind-merge";

// Klasları birləşdir. Ziddiyyət olarsa (məs. p-4 və p-0) sonuncu qalib gəlir
export const cx = (...classes) => twMerge(classes.filter(Boolean).join(" "));

export const container = "mx-auto w-full max-w-[1660px] px-4 sm:px-6 lg:px-8";
export const page = cx(container, "py-8 pb-20 sm:py-12 lg:py-14");

// ---------- Mətn ----------
export const eyebrow = "mb-2 text-sm text-accent-2 sm:text-[15px]";
export const eyebrowGreen = "mb-2 text-sm text-green sm:text-[15px]";
export const title = "mb-4 font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl";
export const h2 = "mb-2 font-serif text-2xl font-bold sm:text-3xl";
export const h3 = "text-base font-bold sm:text-lg";
export const lead = "mb-8 max-w-5xl text-base text-soft sm:text-lg lg:text-[19px]";
export const prize = "font-mono text-xl font-bold text-green sm:text-2xl";

// ---------- Düymələr ----------
const BTN =
  "inline-flex items-center justify-center gap-2 border font-semibold transition-colors disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap";
const BTN_VARIANTS = {
  default: "border-line-2 bg-panel-2 text-ink hover:border-[#3b4f78]",
  primary: "border-accent bg-accent text-[#1b1203] hover:bg-[#ffb02e] hover:border-[#ffb02e]",
  green: "border-green bg-green text-[#052a22] hover:brightness-110",
  ghost: "border-transparent bg-transparent text-muted hover:text-ink",
  outlineGreen: "border-green bg-green-dark text-green",
};
const BTN_SIZES = {
  sm: "rounded-lg px-3.5 py-2 text-sm",
  md: "rounded-xl px-5 py-3 text-[15px] sm:text-base",
  lg: "rounded-2xl px-6 py-3.5 text-base sm:px-7 sm:py-4 sm:text-lg",
};
export const button = (variant = "default", size = "md", extra = "") =>
  cx(BTN, BTN_VARIANTS[variant], BTN_SIZES[size], extra);

// ---------- Kartlar ----------
export const card = "rounded-3xl border border-line bg-gradient-to-b from-[#111c33] to-[#0e172b] p-5 sm:p-8";
export const cardSm = "rounded-2xl border border-line bg-panel-2 p-4 sm:p-5";
export const statBox = "rounded-2xl border border-line bg-panel-2 p-4 sm:p-5";
export const statBoxGreen = "rounded-2xl border border-green-line bg-[#0f2a2f] p-4 sm:p-5";
export const emptyBox =
  "rounded-2xl border border-dashed border-line-2 bg-panel-2 px-6 py-12 text-center sm:py-16";

// ---------- Seçim düymələri (paket, kateqoriya) ----------
export const choice = (active, tone = "accent") =>
  cx(
    "w-full min-w-0 rounded-2xl border px-4 py-3.5 text-left text-[15px] transition-colors sm:text-base",
    active
      ? tone === "green"
        ? "border-green bg-green-dark text-green"
        : "border-accent bg-gold-dark text-accent-2"
      : "border-line bg-panel-2 text-ink hover:border-line-2"
  );

export const chip = (active) =>
  cx(
    "rounded-xl border px-3.5 py-2 text-sm transition-colors sm:px-4 sm:text-[15px]",
    active ? "border-white bg-[#2b2f3a] text-white" : "border-line bg-panel text-soft hover:border-line-2"
  );

export const segmented = "inline-flex w-full gap-1 rounded-2xl border border-line bg-panel-2 p-1 sm:w-auto";
export const segment = (active) =>
  cx(
    "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors sm:flex-none sm:px-5 sm:text-base",
    active ? "bg-accent text-[#1b1203]" : "text-soft hover:text-white"
  );

export const tab = (active) =>
  cx(
    "whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors sm:px-5 sm:text-base",
    active ? "border-gold-line bg-gold-dark text-accent-2" : "border-transparent text-white hover:text-accent-2"
  );

// ---------- Forma ----------
export const input =
  "w-full rounded-2xl border border-line-2 bg-panel-2 px-4 py-3.5 text-base text-ink outline-none transition-colors placeholder:text-muted focus:border-accent";
export const label = "mb-2 block text-sm font-semibold sm:text-[15px]";
export const formError = "mb-4 rounded-xl border border-[#6b2433] bg-red-dark px-4 py-3 text-[#ffb3bd]";
export const formSuccess = "mb-4 rounded-xl border border-green-line bg-green-dark px-4 py-3 text-green";

// ---------- Cədvəl ----------
export const tableWrap = "overflow-x-auto rounded-3xl border border-line bg-panel";
export const th = "whitespace-nowrap border-b border-line px-4 py-4 text-left font-medium text-soft sm:px-6";
export const td = "border-b border-line px-4 py-4 sm:px-6 sm:py-5";

// ---------- Banner ----------
export const banner =
  "mb-8 flex flex-col gap-5 rounded-3xl border border-gold-line bg-gradient-to-r from-[#2a2316] to-[#1d1c1b] p-6 sm:mb-10 sm:p-8 lg:flex-row lg:items-center lg:justify-between";