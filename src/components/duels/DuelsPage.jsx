import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Check, Play, Ticket, Users } from "lucide-react";
import { roomApi } from "../../api/roomApi";
import { duelApi } from "../../api/duelApi";
import { fetchMe } from "../../redux/authSlice";
import { useAuth, useToast } from "../../hooks/useAuth";
import CategoryPicker from "../common/CategoryPicker";
import { DUEL_FORMATS, DUEL_MODES, DUEL_PACKAGES, DUEL_TICKET_FORMAT } from "../../utils/constants";
import { button, card, cx, eyebrow, lead, page, title } from "../../utils/ui";

// 5.1 → "5.10", 35 → "35"
const amount = (n) => (Number.isInteger(Number(n)) ? String(n) : Number(n).toFixed(2));

// Sağdakı "İştirak Haqqı və Sabit Mükafat Fondu" kartı
// Şəkli public/duel-coin.png kimi qoyun
function InfoCard() {
  return (
    <div className="flex items-center gap-5 rounded-3xl border border-line-2 bg-panel px-5 py-6 sm:gap-6 sm:px-6 sm:py-7">
      <img
        src="/duel-coin.png"
        alt=""
        className="hidden h-24 w-24 shrink-0 rounded-2xl object-cover sm:block"
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
      <div className="min-w-0">
        <div className="mb-1.5 font-bold text-white sm:text-lg">İştirak Haqqı və Sabit Mükafat Fondu</div>
        <p className="text-sm leading-relaxed text-[#9fb2d8] sm:text-base">
          İştirak Haqqı (Xidmət və Platforma Paketi) sual bazasına giriş və yarış təşkilatçılığı haqqıdır. Eyni xalda
          qalib: 1) Cavab Sürəti, 2) Çətin Suallar, 3) Ardıcıl Seriya, 4) Sudden Death / Bərabər Bölgü ilə müəyyən
          edilir.
        </p>
      </div>
    </div>
  );
}

// 1v1 / 1v2 / 1v3 seçimi
function FormatSwitch({ value, onChange }) {
  return (
    <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-panel-2 p-1.5 sm:inline-flex">
      {DUEL_FORMATS.map((f) => {
        const active = value === f.key;
        return (
          <button
            key={f.key}
            type="button"
            onClick={() => onChange(f.key)}
            className={cx(
              "flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-[15px] font-bold whitespace-nowrap transition-colors sm:px-5 sm:text-base",
              active ? "bg-accent text-[#1b1203]" : "text-white hover:text-accent-2"
            )}
          >
            <Users size={18} />
            {f.title}
            <span className={cx("text-sm font-normal", active ? "text-[#1b1203]/80" : "text-muted")}>
              ({f.opponents} rəqib)
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Qarışıq Çempionat / Bilik Dueli / Bacarıq Sınağı
function ModeSwitch({ value, onChange }) {
  return (
    <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-panel-2 p-1.5 sm:inline-flex">
      {DUEL_MODES.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onChange(m.key)}
          className={cx(
            "shrink-0 rounded-xl px-4 py-2.5 text-[15px] font-medium whitespace-nowrap transition-colors sm:px-5 sm:text-base",
            value === m.key ? "bg-line-2/70 text-accent-2" : "text-soft hover:text-white"
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

function PackageCard({ pkg, format, tickets, busy, onPlay, onBuy }) {
  const opponentsCount = DUEL_FORMATS.find((f) => f.key === format)?.opponents || 1;
  const opponents = pkg.opponents.slice(0, opponentsCount).join(", ");
  const withTicket = format === DUEL_TICKET_FORMAT && tickets > 0;

  return (
    <div className={cx(card, "flex flex-col transition-colors hover:border-gold-line sm:px-9 sm:py-8")}>
      <div className="flex items-center justify-between gap-2 text-sm sm:text-[15px]">
        <span className="text-muted">
          {format} · {pkg.questions} sual
        </span>
        <span className="text-muted">·</span>
        <span className="font-mono font-bold text-soft">{pkg.seconds} san/sual</span>
      </div>

      <h3 className="mt-3 font-serif text-2xl leading-tight font-bold sm:text-[30px]">
        {pkg.fee} ₼ · {pkg.name}
      </h3>
      <div className="mt-2 text-sm text-soft sm:text-[15px]">
        {opponentsCount} rəqib: {opponents}
      </div>

      <div className="my-6 border-t border-line" />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-muted">{format} İştirak Haqqı</div>
          <div className="mt-1 font-mono text-2xl font-bold text-white">{pkg.fee} ₼</div>
        </div>
        <div>
          <div className="text-sm text-muted">Rəsmi Qalib Mükafatı</div>
          <div className="mt-1 font-mono text-2xl font-bold text-green sm:text-[26px]">{amount(pkg.prizes[format])} ₼</div>
        </div>
      </div>

      <div className="my-6 border-t border-line" />

      <ul className="mb-8 flex flex-col gap-3 text-sm sm:text-[15px]">
        <li className="flex items-start gap-3">
          <Check size={18} className="mt-0.5 shrink-0 text-green" />
          <span className="text-soft">Sabit Mükafat Fondu · Xal və Reytinq Sistemi</span>
        </li>
        <li className="flex items-start gap-3">
          <Ticket size={18} className="mt-0.5 shrink-0 text-accent-2" />
          <span className="font-mono font-bold text-white">
            {DUEL_TICKET_FORMAT} xidmət paketi bileti: {tickets} ədəd
          </span>
        </li>
      </ul>

      <div className="mt-auto flex flex-col gap-3">
        <button className={button("primary", "lg", "w-full")} onClick={() => onPlay(pkg)} disabled={!!busy}>
          <Play size={20} />
          {busy === "play"
            ? "Rəqib axtarılır..."
            : withTicket
              ? `${format} Biletlə Oyna`
              : `${format} Oyna (${pkg.fee} ₼)`}
        </button>
        <button className={button("default", "md", "w-full text-sm sm:text-[15px]")} onClick={() => onBuy(pkg)} disabled={!!busy}>
          {busy === "buy" ? (
            "Gözləyin..."
          ) : (
            <span className="truncate">
              5-li {DUEL_TICKET_FORMAT} Paket Al · {pkg.packPrice} ₼ <span className="text-green">({pkg.packNote})</span>
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

// /duels — "Duellər və Paketlər (1v1, 1v2, 1v3)"
export default function DuelsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();
  const { user, requireAuth } = useAuth();

  const [format, setFormat] = useState("1v1");
  const [mode, setMode] = useState("mixed");
  const [category, setCategory] = useState("all");
  const [busy, setBusy] = useState(null); // { fee, action: "play" | "buy" }

  // Bilet sayı backend-dən (user.duelTickets = { "3": 1, "5": 0, ... })
  const ticketsOf = (pkg) => (user ? Number(user.duelTickets?.[pkg.fee] || 0) : pkg.welcomeTickets || 0);

  const errorToast = (e) => toast(e.status === 402 ? `${e.message}. Balansınızı artırın.` : e.message, "error");

  // Uyğun açıq otaq varsa qoşul, yoxdursa yenisini yarat
  const play = async (pkg) => {
    if (!requireAuth()) return;
    const useTicket = format === DUEL_TICKET_FORMAT && ticketsOf(pkg) > 0;
    setBusy({ fee: pkg.fee, action: "play" });
    try {
      const { rooms = [] } = await roomApi.listOpen({ format, entryFee: pkg.fee, category });
      const match = rooms.find(
        (r) =>
          r.format === format &&
          Number(r.entryFee) === pkg.fee &&
          r.category === category &&
          r.players.length < r.maxPlayers &&
          !r.players.some((p) => String(p.user) === String(user.id))
      );

      let code;
      if (match) {
        await roomApi.join(match.code, { useTicket });
        code = match.code;
      } else {
        const r = await roomApi.create({ format, visibility: "public", entryFee: pkg.fee, category, mode, useTicket });
        code = r.room.code;
      }
      dispatch(fetchMe());
      navigate(`/rooms/${code}`);
    } catch (e) {
      errorToast(e);
    } finally {
      setBusy(null);
    }
  };

  const buy = async (pkg) => {
    if (!requireAuth()) return;
    setBusy({ fee: pkg.fee, action: "buy" });
    try {
      await duelApi.buyPack({ entryFee: pkg.fee, format: DUEL_TICKET_FORMAT });
      toast(`${pkg.name} — 5 bilet hesabınıza əlavə edildi`, "success");
      dispatch(fetchMe());
    } catch (e) {
      errorToast(e);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={page}>
      <div className="mb-8 grid items-start gap-6 sm:mb-10 xl:grid-cols-[1.6fr_1fr] xl:gap-12">
        <div className="min-w-0">
          <div className={eyebrow}>Duellər və Paketlər · 1v1, 1v2 və 1v3 Formatları</div>
          <h1 className={title}>Duellər və Paketlər (1v1, 1v2, 1v3)</h1>
          <p className={cx(lead, "mb-7 max-w-4xl")}>
            Hər bir duel raundunda iştirakçılara eyni çətinlik dərəcəsində suallar təqdim olunur. Qalib təsadüfi seçimlə
            deyil, ən çox düzgün cavab və ən yüksək cavab sürəti (Xal və Reytinq Sistemi) ilə müəyyən edilir.
          </p>

          <div className="flex flex-col items-start gap-4">
            <FormatSwitch value={format} onChange={setFormat} />
            <ModeSwitch value={mode} onChange={setMode} />
          </div>
        </div>

        <div className="xl:mt-12">
          <InfoCard />
        </div>
      </div>

      <div className="mb-8 sm:mb-10">
        <CategoryPicker value={category} onChange={setCategory} title="Elm Kateqoriyasını Seçin (10 Elm Sahəsi · 10,000 Unikal Sual)" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-4">
        {DUEL_PACKAGES.map((pkg) => (
          <PackageCard
            key={pkg.fee}
            pkg={pkg}
            format={format}
            tickets={ticketsOf(pkg)}
            busy={busy?.fee === pkg.fee ? busy.action : busy ? "other" : null}
            onPlay={play}
            onBuy={buy}
          />
        ))}
      </div>
    </div>
  );
}