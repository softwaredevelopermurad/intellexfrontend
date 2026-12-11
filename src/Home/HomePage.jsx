import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Award, Brain, Copy, Gift, QrCode, Radio, Share2, TrendingUp, Trophy, Users, X, Zap } from "lucide-react";
import { useAuth, useToast } from "../hooks/useAuth";
import { marathonApi } from "../api/marathonApi";
import { openAuthModal } from "../redux/uiSlice";
import { copyText, money } from "../utils/format";
import { button, card, cx, page } from "../utils/ui";

// Referal bonusu (₼) — backend-dəki məbləğlə eyni olmalıdır
const REFERRAL_BONUS = 0.5;
const MIN_WITHDRAWAL = 5;

const MODES = [
  {
    to: "/live",
    icon: Radio,
    tag: "Real Zamanlı",
    title: "Canlı Otaqlar",
    text: "Linklə dostunu çağır və ya açıq otaqlarda real insanlarla 10 elm kateqoriyası üzrə canlı yarış.",
    cta: "Canlı Otaqları aç",
    tone: "gold",
  },
  {
    to: "/duels",
    icon: Users,
    tag: "1v1 · 1v2 · 1v3",
    title: "Duellər (1v1, 1v2, 1v3)",
    text: "Eyni çətinlik dərəcəli suallar üzrə real vaxtlı bilik və sürət yarışı. Qalib ən çox düzgün cavab və ən yüksək cavab sürəti ilə müəyyən edilir.",
    cta: "Duellər səhifəsini aç",
    tone: "gold",
  },
  {
    to: "/marathon",
    icon: TrendingUp,
    tag: "5 Mərhələ · M1-M5",
    title: "5 Mərhələli İntellektual Marafon",
    text: "Artan çətinlik dərəcəli 5 ardıcıl bilik mərhələsi. Keçid balını toplayan iştirakçı növbəti mərhələyə keçir və sabit mükafatlara iddialı olur.",
    cta: "Marafon səhifəsini aç",
    tone: "green",
  },
  {
    to: "/tournaments",
    icon: Award,
    tag: "32 · 64 · 128 · 256",
    title: "Turnirlər",
    text: "Sabit iştirak haqqı və «Brendex Group» MMC tərəfindən ayrılan sabit mükafat fondu ilə keçirilən müntəzəm/tematik bilik turnirləri.",
    cta: "Turnirlər səhifəsini aç",
    tone: "gold",
  },
];

const TONES = {
  gold: { card: "border-gold-line/60", icon: "border-gold-line bg-gold-dark text-accent-2", text: "text-accent-2" },
  green: { card: "border-green-line", icon: "border-green-line bg-green-dark text-green", text: "text-green" },
};

// ---------- Hero ----------
function Hero() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
      <div className={cx(card, "lg:p-12")}>
        <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-accent-2 sm:text-base">
          <span>10 Elm Kateqoriyası · 10,000 Unikal Sual</span>
          <span className="hidden sm:inline">·</span>
          <span>Canlı Rəqiblər, Duellər və Rəsmi Turnirlər</span>
        </div>

        <h1 className="mb-6 font-serif text-4xl leading-[1.08] font-bold sm:text-5xl xl:text-6xl">
          İntellex — Bilik və Məntiq Turnirləri və Duelləri Platforması
        </h1>

        <p className="mb-7 text-base text-soft sm:text-lg xl:text-[22px] xl:leading-relaxed">
          10 fərqli elm və intellekt sahəsi üzrə 10.000 unikal sualla 1v1, 1v2, 1v3 duellərdə, turnirlərdə və 5 Mərhələli
          İntellektual Marafonda yarışın, bilik və cavab sürətinizi sınayın.
        </p>

        <div className="mb-7 rounded-2xl border border-line bg-panel-2 px-5 py-4 text-sm leading-relaxed sm:text-base">
          <b className="text-accent-2">Xidmət və İştirak Modeli:</b> Platformadakı bütün yarışlar yalnız iştirakçının
          intellektual biliyi, məntiqi təhlili və cavabvermə dəqiqliyi əsasında qiymətləndirilir. Təsadüfi şans, püşkatma
          və ya mərc mexanizmi yoxdur. Yaş həddi: 18+.
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-7 sm:flex-row sm:flex-wrap">
          <Link to="/live" className={button("primary", "lg")}>
            <Radio size={20} /> Canlı Otaqlar (Real Oyunçular)
          </Link>
          <Link to="/duels" className={button("default", "lg")}>
            Duellər (1v1 · 1v2 · 1v3) <ArrowRight size={20} />
          </Link>
          <Link to="/marathon" className={button("outlineGreen", "lg")}>
            <TrendingUp size={20} /> 5 Mərhələli Marafon
          </Link>
        </div>
      </div>

      {/* Şəkil kartı — şəkli public/hero.jpg kimi qoyun */}
      <div className="relative min-h-[420px] overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-[#1a2440] to-night sm:min-h-[520px]">
        <img
          src="/hero.jpg"
          alt="İntellektual yarış zalı"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
          <div className="mb-1.5 text-sm text-accent-2 sm:text-base">Canlı Rəqabət · 10 Elm Sahəsi</div>
          <h2 className="mb-2 font-serif text-2xl font-bold sm:text-3xl">Dostunu linklə çağır və ya onlayn yarış</h2>
          <p className="text-sm text-soft sm:text-base">
            Canlı Otaqlar bölməsindən 6 simvollu dəvət linki yaradın, WhatsApp və ya Telegramla göndərin və real vaxtda
            rəqabətə başlayın.
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------- 4 bölmə kartı ----------
function ModeCards() {
  return (
    <section className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
      {MODES.map((m) => {
        const t = TONES[m.tone];
        const Icon = m.icon;
        return (
          <Link
            key={m.to}
            to={m.to}
            className={cx(card, "group flex flex-col border transition-colors hover:border-accent sm:p-7", t.card)}
          >
            <div className="mb-6 flex items-start justify-between gap-3">
              <span className={cx("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border", t.icon)}>
                <Icon size={24} />
              </span>
              <span className={cx("pt-3 text-right font-mono text-sm font-bold", t.text)}>{m.tag}</span>
            </div>
            <h3 className="mb-3 font-serif text-2xl leading-tight font-bold xl:text-[26px]">{m.title}</h3>
            <p className="mb-6 flex-1 text-[15px] leading-relaxed text-soft">{m.text}</p>
            <span className={cx("inline-flex items-center gap-2 font-semibold", t.text)}>
              {m.cta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        );
      })}
    </section>
  );
}

// ---------- Statistika zolağı ----------
function StatsBar() {
  const { user } = useAuth();
  const [activeTickets, setActiveTickets] = useState(0);

  // "Aktiv Paket Biletləri" = davam edən marafon paketləri
  useEffect(() => {
    if (!user) {
      setActiveTickets(0);
      return;
    }
    marathonApi.active().then((r) => setActiveTickets(r.run ? 1 : 0)).catch(() => {});
  }, [user]);

  const stats = [
    { icon: Trophy, label: "Ümumi Mükafatınız", value: money(user?.totalEarnings), color: "text-green" },
    { icon: Brain, label: "Bacarıq Reytinqi (ELO)", value: user ? user.rating : "—", color: "text-white" },
    { icon: Zap, label: "Qələbə / Məğlubiyyət", value: user ? `${user.wins} / ${user.losses}` : "0 / 0", color: "text-white" },
    { icon: ArrowRight, label: "Aktiv Paket Biletləri", value: `${activeTickets} ədəd`, color: "text-accent-2" },
  ];

  return (
    <section className="mt-10 grid grid-cols-2 gap-6 rounded-3xl border border-line bg-panel px-5 py-6 sm:px-8 lg:grid-cols-4">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="flex items-start gap-3">
            <Icon size={26} className="mt-0.5 shrink-0 text-accent-2" />
            <div className="min-w-0">
              <div className="text-sm text-muted sm:text-base">{s.label}</div>
              <div className={cx("truncate font-mono text-2xl font-bold sm:text-3xl", s.color)}>{s.value}</div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

// ---------- QR pəncərəsi ----------
function QrModal({ link, onClose }) {
  const toast = useToast();

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "İntellex", text: "Mənimlə İntellex-də yarış!", url: link });
      } catch {
        /* istifadəçi ləğv etdi */
      }
    } else if (await copyText(link)) {
      toast("Link kopyalandı", "success");
    }
  };

  const text = encodeURIComponent(`Mənimlə İntellex-də yarış! ${link}`);

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-[#040810]/80 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full rounded-t-3xl border border-line-2 bg-night-2 p-6 sm:max-w-md sm:rounded-3xl sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-serif text-2xl font-bold">Paylaş &amp; QR</h3>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-panel-2" aria-label="Bağla">
            <X size={18} />
          </button>
        </div>
        <div className="mx-auto mb-5 w-fit rounded-2xl bg-white p-4">
          <QRCodeSVG value={link} size={200} />
        </div>
        <div className="mb-5 truncate rounded-xl border border-line bg-panel-2 px-4 py-3 text-center font-mono text-sm">{link}</div>
        <div className="grid grid-cols-2 gap-3">
          <a className={button("green", "md")} href={`https://wa.me/?text=${text}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className={button("default", "md")} href={`https://t.me/share/url?url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">Telegram</a>
          <button className={button("primary", "md", "col-span-2")} onClick={share}>
            <Share2 size={18} /> Paylaş
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Referal bloku ----------
function ReferralBanner() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const [qrOpen, setQrOpen] = useState(false);

  const link = user ? `${window.location.origin}/?ref=${user.referralCode}` : "";

  const needLogin = () => {
    dispatch(openAuthModal("register"));
    return false;
  };

  const getLink = async () => {
    if (!user) return needLogin();
    toast((await copyText(link)) ? "Referal linkiniz kopyalandı" : link, "success");
    return true;
  };

  return (
    <section className="mt-10 flex flex-col gap-5 rounded-3xl border border-gold-line/70 bg-panel px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gold-line bg-gold-dark text-accent-2">
          <Gift size={24} />
        </span>
        <div>
          <h3 className="mb-1 font-serif text-xl font-bold sm:text-2xl">
            Linkini Paylaş və Qazan — Hər Aktiv Dost Üçün {REFERRAL_BONUS.toFixed(2)} ₼
          </h3>
          <p className="text-sm leading-relaxed text-soft sm:text-base">
            WhatsApp, Telegram və ya QR kodla birbaşa giriş linkini göndər — dostun daxil olub ilk oyununu bitirdikdə
            balansına <b className="font-mono text-green">+{REFERRAL_BONUS.toFixed(2)} ₼</b> düşür (min.{" "}
            <b className="font-mono text-accent-2">{MIN_WITHDRAWAL.toFixed(2)} ₼</b> çıxarış və ya turnir/bilet).
          </p>
          {user && (
            <div className="mt-2 font-mono text-sm text-muted">
              Kodunuz: <span className="text-accent-2">{user.referralCode}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex">
        <button className={button("default", "md")} onClick={() => (user ? setQrOpen(true) : needLogin())}>
          <QrCode size={18} /> Paylaş &amp; QR
        </button>
        <button className={button("primary", "md")} onClick={getLink}>
          <Copy size={18} className="sm:hidden" /> Referal Linkimi Al
        </button>
      </div>

      {qrOpen && <QrModal link={link} onClose={() => setQrOpen(false)} />}
    </section>
  );
}

export default function HomePage() {
  return (
    <div className={page}>
      <Hero />
      <ModeCards />
      <StatsBar />
      <ReferralBanner />
    </div>
  );
}