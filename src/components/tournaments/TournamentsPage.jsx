import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { tournamentApi } from "../../api/tournamentApi";
import { useAuth, useToast } from "../../hooks/useAuth";
import { fetchMe } from "../../redux/authSlice";
import { money, num } from "../../utils/format";
import Spinner from "../common/Spinner";
import { button, card, cardSm, cx, emptyBox, eyebrow, eyebrowGreen, h2, lead, page, prize, title } from "../../utils/ui";

const STATUS = { registration: "Qeydiyyat açıqdır", running: "Davam edir", finished: "Bitib", cancelled: "Ləğv edilib" };

function TournamentCard({ t, onChanged }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user, requireAuth } = useAuth();
  const [joined, setJoined] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Qeydiyyatda olub-olmadığımı yoxla
  useEffect(() => {
    if (!user) {
      setJoined(false);
      return;
    }
    tournamentApi.get(t.slug).then((r) => setJoined(r.joined)).catch(() => {});
  }, [user, t.slug]);

  const action = async () => {
    if (!requireAuth()) return;
    setBusy(true);
    try {
      if (joined) {
        await tournamentApi.leave(t.slug);
        toast("Qeydiyyat ləğv edildi, iştirak haqqı qaytarıldı", "success");
      } else {
        await tournamentApi.join(t.slug);
        toast(`${t.name} — qeydiyyat tamamlandı`, "success");
      }
      setJoined(!joined);
      dispatch(fetchMe());
      onChanged();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const fill = Math.min(100, (t.participantsCount / t.maxParticipants) * 100);

  return (
    <div className={card}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className={eyebrowGreen}>{STATUS[t.status]}</div>
          <h2 className={h2}>
            {t.name} ({t.maxParticipants})
          </h2>
          <div className="text-sm text-muted">Top {t.winnersCount} reytinq qalibinə sabit mükafat cədvəli</div>
        </div>
        <div className="sm:text-right">
          <div className={prize}>{num(t.prizeFund)} ₼</div>
          <div className="font-mono text-xs sm:text-sm">Sabit Mükafat Fondu</div>
        </div>
      </div>

      {/* Doluluq zolağı */}
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-panel-2">
        <div className="h-full bg-green" style={{ width: `${fill}%` }} />
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono text-sm">
          {t.participantsCount}/{t.maxParticipants} nəfər · İştirak Haqqı: {money(t.entryFee, 0)}
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button className={button("default", "sm")} onClick={() => setOpen(!open)}>
            {open ? "Cədvəli gizlət" : "Mükafat cədvəli"}
          </button>
          {t.status === "registration" && (
            <button className={button(joined ? "default" : "primary", "sm")} onClick={action} disabled={busy}>
              {joined ? "Qeydiyyatdan çıx" : `Qeydiyyat (${money(t.entryFee, 0)})`}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className={cx(cardSm, "mt-5 grid gap-x-8 sm:grid-cols-2")}>
          {t.prizeTable.map((r) => (
            <div key={r.place} className="flex justify-between border-b border-line py-2.5">
              <span>{r.place}-ci yer</span>
              <span className="font-mono text-green">{money(r.amount, 0)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TournamentsPage() {
  const [items, setItems] = useState(null);
  const load = () => tournamentApi.list().then((r) => setItems(r.tournaments)).catch(() => setItems([]));

  useEffect(() => {
    load();
  }, []);

  return (
    <div className={page}>
      <div className={eyebrow}>Rəsmi Turnir Cədvəli</div>
      <h1 className={title}>Turnirlər və Sabit Mükafat Fondları</h1>
      <p className={lead}>
        Bütün mükafatlar «Brendex Group» MMC-nin öz mükafat fondu hesabına maliyyələşdirilir. Turnir başlamazdan əvvəl
        qeydiyyatdan çıxsanız iştirak haqqı geri qaytarılır.
      </p>

      {items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className={emptyBox}>
          <b className="mb-1.5 block text-lg">Hazırda aktiv turnir yoxdur</b>
          <span className="text-sm text-muted">Yeni turnirlər tezliklə elan olunacaq.</span>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {items.map((t) => (
            <TournamentCard key={t.slug} t={t} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
}