import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { ShieldCheck, Users } from "lucide-react";
import { tournamentApi } from "../../api/tournamentApi";
import { infoApi } from "../../api/infoApi";
import { useAuth, useToast } from "../../hooks/useAuth";
import { useCategories } from "../../hooks/useCategories";
import { useCountdown } from "../../hooks/useCountdown";
import { fetchMe } from "../../redux/authSlice";
import { num, ordinal, pad2 } from "../../utils/format";
import Spinner from "../common/Spinner";
import { button, card, cx, emptyBox, eyebrow, lead, page, segment, segmented, title } from "../../utils/ui";

const STATUS = {
  registration: "Aktiv Qeydiyyat",
  running: "Canlı Mərhələ",
  finished: "Bitib",
  cancelled: "Ləğv edilib",
};

const FILTERS = [
  { key: "all", label: (n) => `Hamısı (${n})` },
  { key: "registration", label: () => "Aktiv Qeydiyyat" },
  { key: "running", label: () => "Canlı Mərhələ" },
];

const DEFAULT_RULES = [
  "Ümumi Cavab Sürəti",
  "Yüksək Çətinlikli Suallar",
  "Ardıcıl Düzgün Cavab Seriyası",
  "Həlledici Raund (Sudden Death) / Bərabər Bölgü",
];

// 1200 → "1,200 ₼"
const azn = (n) => `${num(n)} ₼`;

// Başlamağa qalan vaxt: "01s 45d qalıb" / "2 gün 05s qalıb"
const leftLabel = (ms) => {
  if (!ms) return null;
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return d > 0 ? `${d} gün ${pad2(h)}s qalıb` : `${pad2(h)}s ${pad2(m % 60)}d qalıb`;
};

// prizeTable: [{ place, amount }] və ya [{ from, to, amount }].
// Ardıcıl eyni məbləğli yerlər birləşdirilir: 7 və 8 → "7-8-ci yerlər (2 nəfər)"
const groupPrizes = (table = []) => {
  const rows = table
    .map((r) => ({ from: Number(r.from ?? r.place), to: Number(r.to ?? r.place), amount: Number(r.amount) }))
    .sort((a, b) => a.from - b.from);
  const groups = [];
  for (const r of rows) {
    const last = groups[groups.length - 1];
    if (last && last.amount === r.amount && last.to === r.from - 1 && r.from > 3) last.to = r.to;
    else groups.push({ ...r });
  }
  return groups.map((g) => ({
    ...g,
    count: g.to - g.from + 1,
    code: g.from === g.to ? pad2(g.from) : `${pad2(g.from)}–${g.to}`,
    label: g.from === g.to ? `${g.from}-${ordinal(g.from)} yer` : `${g.from}-${g.to}-${ordinal(g.to)} yerlər`,
  }));
};

// get(slug) cavabından turnir cədvəli (backend sahə adı fərqli ola bilər)
const pickStandings = (r) => {
  const list = r.standings || r.leaderboard || r.tournament?.standings || r.tournament?.participants || [];
  return list
    .map((p, i) => ({
      rank: p.rank ?? i + 1,
      name: p.fullName || p.user?.fullName || "—",
      score: p.score ?? p.points ?? 0,
      prize: p.prize ?? p.prizeAmount ?? 0,
    }))
    .sort((a, b) => a.rank - b.rank);
};

// ---------- Sol: turnir kartı ----------
function TournamentCard({ t, selected, joined, busy, onSelect, onAction }) {
  const { nameOf } = useCategories();
  const startsAt = t.startsAt || t.startAt;
  const left = useCountdown(startsAt ? new Date(startsAt).getTime() : null, 30000);

  const groups = groupPrizes(t.prizeTable);
  const first = groups[0];
  const lastGroup = groups.length > 1 ? groups[groups.length - 1] : null;

  const theme = t.theme || t.subtitle || (t.category ? nameOf(t.category) : "Qarışıq Elm və Məntiq");
  const meta = [...new Set([STATUS[t.status], t.stageLabel, t.scheduleLabel || leftLabel(left)].filter(Boolean))].join(" · ");
  const canJoin = t.status === "registration";

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      className={cx(card, "cursor-pointer transition-colors sm:px-9 sm:py-8", selected ? "border-accent/60" : "hover:border-line-2")}
    >
      <div className="flex flex-col gap-1 text-sm text-muted sm:flex-row sm:justify-between sm:gap-4 sm:text-[15px]">
        <span className="truncate">
          {theme} · Top {t.winnersCount} qalib
        </span>
        <span className="shrink-0">{meta}</span>
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="mb-2 font-serif text-2xl leading-tight font-bold sm:text-[30px]">
            {t.name} ({t.maxParticipants})
          </h2>
          <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm font-bold sm:text-base">
            <span>
              Sabit Mükafat Fondu: <span className="text-green">{azn(t.prizeFund)}</span>
            </span>
            <span>İştirak Haqqı: {azn(t.entryFee)}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 font-mono text-sm font-bold sm:text-base">
            <Users size={17} className="text-muted" />
            {t.participantsCount}/{t.maxParticipants}
          </div>
        </div>

        <button
          className={button(joined ? "default" : "primary", "md", "w-full shrink-0 sm:w-auto")}
          onClick={stop(onAction)}
          disabled={busy || !canJoin}
        >
          {busy
            ? "Gözləyin..."
            : !canJoin
              ? t.status === "running" ? "Turnir davam edir" : STATUS[t.status]
              : joined
                ? "Qeydiyyatdan çıx"
                : `Turnirə Qoşul (${azn(t.entryFee)})`}
        </button>
      </div>

      {first && (
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 font-mono text-sm sm:grid-cols-3 sm:text-base">
          <div>
            <div className="text-muted">1-ci yer mükafatı</div>
            <div className="font-bold text-accent-2">{azn(first.amount)}</div>
          </div>
          {lastGroup && (
            <div>
              <div className="text-muted">{lastGroup.label}</div>
              <div className="font-bold text-white">{azn(lastGroup.amount)}</div>
            </div>
          )}
          <div className="col-span-2 sm:col-span-1 sm:text-right">
            <div className="text-muted">Qalib cədvəli</div>
            <div className="font-bold text-white">Top {t.winnersCount} qalib</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Sağ: seçilmiş turnirin detalları ----------
function TournamentDetail({ t }) {
  const [tab, setTab] = useState("prizes");
  const [standings, setStandings] = useState(null);
  const groups = groupPrizes(t.prizeTable);

  // Turnir cədvəli yalnız tab açılanda yüklənir
  useEffect(() => {
    if (tab !== "standings" || standings) return undefined;
    let alive = true;
    tournamentApi
      .get(t.slug)
      .then((r) => alive && setStandings(pickStandings(r)))
      .catch(() => alive && setStandings([]));
    return () => {
      alive = false;
    };
  }, [tab, standings, t.slug]);

  const tabClass = (active) =>
    cx("rounded-xl px-3 py-3 text-[15px] font-semibold transition-colors sm:text-base", active ? "bg-accent text-[#1b1203]" : "text-white hover:text-accent-2");

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-[#111c33] to-[#0e172b]">
      {/* Şəkli public/tournament-cup.jpg kimi qoyun (və ya backend-dən t.image) */}
      <div className="relative h-60 shrink-0 bg-gradient-to-b from-[#1a2440] to-[#111c33] sm:h-72">
        <img
          src={t.image || "/tournament-cup.jpg"}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111c33] via-[#111c33]/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-6 sm:px-8">
          <div className="mb-1 text-sm text-accent-2 sm:text-base">
            {t.maxParticipants} İştirakçı · Top {t.winnersCount} Sabit Cədvəl
          </div>
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            {t.name} ({t.maxParticipants})
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 border-y border-line px-6 py-5 font-mono text-sm sm:px-8 sm:text-base">
        <div>
          <div className="font-semibold text-muted">İştirak Haqqı</div>
          <div className="font-bold text-white">{azn(t.entryFee)}</div>
        </div>
        <div>
          <div className="font-semibold text-muted">İştirakçı Limiti</div>
          <div className="font-bold text-white">{t.maxParticipants} nəfər</div>
        </div>
        <div className="text-right">
          <div className="font-semibold text-muted">Mükafat Fondu</div>
          <div className="font-bold text-green">{azn(t.prizeFund)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-b border-line p-2">
        <button className={tabClass(tab === "prizes")} onClick={() => setTab("prizes")}>
          Top {t.winnersCount} Sabit Cədvəl
        </button>
        <button className={tabClass(tab === "standings")} onClick={() => setTab("standings")}>
          Turnir Cədvəli
        </button>
      </div>

      <div className="flex-1 px-6 py-3 sm:px-8 sm:py-4">
        {tab === "prizes" ? (
          <>
            <div className="flex justify-between border-b border-line py-3.5 text-muted">
              <span>Sıra (Top {t.winnersCount})</span>
              <span>Sabit Mükafat</span>
            </div>
            {groups.map((g) => (
              <div key={g.code} className="flex items-center justify-between gap-3 border-b border-line py-4 last:border-b-0">
                <div className="flex min-w-0 items-center gap-4">
                  <span className={cx("shrink-0 font-mono text-sm font-bold sm:text-base", g.from <= 3 ? "text-accent-2" : "text-muted")}>
                    {g.code}
                  </span>
                  <span className="truncate sm:text-lg">
                    {g.label}
                    {g.count > 1 && ` (${g.count} nəfər)`}
                  </span>
                </div>
                <span className="shrink-0 font-mono font-bold text-green">
                  {azn(g.amount)}
                  {g.count > 1 && <span className="font-normal text-muted"> / nəfər</span>}
                </span>
              </div>
            ))}
          </>
        ) : standings === null ? (
          <Spinner />
        ) : standings.length === 0 ? (
          <div className="py-12 text-center text-muted">Turnir başladıqdan sonra nəticələr burada görünəcək.</div>
        ) : (
          <>
            <div className="flex justify-between border-b border-line py-3.5 text-muted">
              <span>Oyunçu</span>
              <span>Xal · Mükafat</span>
            </div>
            {standings.map((p) => (
              <div key={p.rank} className="flex items-center justify-between gap-3 border-b border-line py-4 last:border-b-0">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="shrink-0 font-mono text-sm font-bold text-muted sm:text-base">{pad2(p.rank)}</span>
                  <span className="truncate sm:text-lg">{p.name}</span>
                </div>
                <span className="shrink-0 font-mono text-sm font-bold sm:text-base">
                  {p.score} xal
                  {p.prize > 0 && <span className="text-green"> · +{azn(p.prize)}</span>}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Tie-Breaker qeydi ----------
function TieBreakerNote() {
  const [rules, setRules] = useState(DEFAULT_RULES);

  useEffect(() => {
    infoApi
      .tieBreaker()
      .then((r) => r.rules?.length && setRules(r.rules.map((x) => x.title)))
      .catch(() => {});
  }, []);

  return (
    <div className={card}>
      <div className="mb-2 flex items-center gap-2.5 font-semibold text-accent-2 sm:text-lg">
        <ShieldCheck size={22} className="shrink-0" /> Xalların Bərabərliyi (Tie-Breaker) Hesablama Qaydası
      </div>
      <p className="text-sm leading-relaxed text-soft sm:text-base">
        Turnir cədvəlində iki və ya daha çox iştirakçı eyni xalı topladıqda, sıra üstünlüyü təsadüfi seçimlə deyil,
        ardıcıl olaraq{" "}
        {rules.map((r, i) => (
          <Fragment key={i}>
            {i > 0 && (i === rules.length - 1 ? " və " : ", ")}
            <b className="font-semibold text-white">
              {i + 1}) {r}
            </b>
          </Fragment>
        ))}{" "}
        meyarları ilə müəyyən edilir.
      </p>
    </div>
  );
}

// /tournaments — "Müntəzəm və Tematik Bilik Turnirləri"
export default function TournamentsPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user, requireAuth } = useAuth();

  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("all");
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [joined, setJoined] = useState({}); // { [slug]: true/false }
  const [busySlug, setBusySlug] = useState(null);

  const load = useCallback(
    () =>
      tournamentApi
        .list()
        .then((r) => {
          const list = r.tournaments || [];
          setItems(list);
          // Backend list cavabında "joined" göndərirsə, birbaşa götür
          setJoined((j) => {
            const next = { ...j };
            list.forEach((t) => typeof t.joined === "boolean" && (next[t.slug] = t.joined));
            return next;
          });
        })
        .catch(() => setItems([])),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // "joined" list-də yoxdursa — qeydiyyatı açıq turnirlər üçün bir dəfə yoxla
  const slugsKey = items?.map((t) => t.slug).join(",") || "";
  useEffect(() => {
    if (!user) {
      setJoined({});
      return;
    }
    (items || [])
      .filter((t) => t.status === "registration" && typeof t.joined !== "boolean")
      .forEach((t) =>
        tournamentApi
          .get(t.slug)
          .then((r) => setJoined((j) => ({ ...j, [t.slug]: !!r.joined })))
          .catch(() => {})
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, slugsKey]);

  const filtered = useMemo(
    () => (items || []).filter((t) => filter === "all" || t.status === filter),
    [items, filter]
  );
  const selected = (items || []).find((t) => t.slug === selectedSlug) || items?.[0];

  const action = async (t) => {
    if (!requireAuth()) return;
    const isJoined = !!joined[t.slug];
    setBusySlug(t.slug);
    try {
      if (isJoined) {
        await tournamentApi.leave(t.slug);
        toast("Qeydiyyat ləğv edildi, iştirak haqqı qaytarıldı", "success");
      } else {
        await tournamentApi.join(t.slug);
        toast(`${t.name} — qeydiyyat tamamlandı`, "success");
      }
      setJoined((j) => ({ ...j, [t.slug]: !isJoined }));
      dispatch(fetchMe());
      load();
    } catch (e) {
      toast(e.status === 402 ? `${e.message}. Balansınızı artırın.` : e.message, "error");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className={page}>
      <div className="mb-8 flex flex-col gap-6 sm:mb-10 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <div className={eyebrow}>Açıq İntellektual Çempionat · Rəsmi Turnirlər</div>
          <h1 className={title}>Müntəzəm və Tematik Bilik Turnirləri</h1>
          <p className={cx(lead, "mb-0 max-w-4xl")}>
            Əvvəlcədən elan olunmuş sabit iştirak/xidmət haqqı və «Brendex Group» MMC tərəfindən ayrılan sabit mükafat
            fondu ilə keçirilən müntəzəm və tematik bilik turnirləri.
          </p>
        </div>
        <div className={cx(segmented, "shrink-0")}>
          {FILTERS.map((f) => (
            <button key={f.key} className={segment(filter === f.key)} onClick={() => setFilter(f.key)}>
              {f.label(items?.length || 0)}
            </button>
          ))}
        </div>
      </div>

      {items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className={emptyBox}>
          <b className="mb-1.5 block text-lg">Hazırda aktiv turnir yoxdur</b>
          <span className="text-sm text-muted">Yeni turnirlər tezliklə elan olunacaq.</span>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-9">
          <div className="flex min-w-0 flex-col gap-6">
            {filtered.length === 0 ? (
              <div className={emptyBox}>
                <b className="mb-1.5 block text-lg">Bu bölmədə turnir yoxdur</b>
                <span className="text-sm text-muted">Digər filtrləri yoxlayın.</span>
              </div>
            ) : (
              filtered.map((t) => (
                <TournamentCard
                  key={t.slug}
                  t={t}
                  selected={selected?.slug === t.slug}
                  joined={!!joined[t.slug]}
                  busy={busySlug === t.slug}
                  onSelect={() => setSelectedSlug(t.slug)}
                  onAction={() => action(t)}
                />
              ))
            )}
            <TieBreakerNote />
          </div>

          {selected && (
            <div className="min-w-0">
              <TournamentDetail key={selected.slug} t={selected} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}