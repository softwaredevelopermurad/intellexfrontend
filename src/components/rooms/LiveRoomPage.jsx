import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth, useToast } from "../../hooks/useAuth";
import { useLiveRoom } from "../../hooks/useLiveRoom";
import { useCountdown } from "../../hooks/useCountdown";
import { useCategories } from "../../hooks/useCategories";
import QuestionCard from "../common/QuestionCard";
import Spinner from "../common/Spinner";
import LoginBanner from "../common/LoginBanner";
import { copyText, feeLabel, money, roomLink } from "../../utils/format";
import {
  button, card, cx, eyebrowGreen, formError, h2, page, prize, statBox, statBoxGreen, tableWrap, td, th, title,
} from "../../utils/ui";

function Scoreboard({ room, answeredUsers = [], meId }) {
  const players = [...room.players].sort((a, b) => b.score - a.score);
  return (
    <div className={card}>
      <h2 className={cx(h2, "text-xl sm:text-2xl")}>Xal Cədvəli</h2>
      {players.map((p) => (
        <div key={p.user} className="flex items-center justify-between gap-3 border-b border-line py-3.5 last:border-b-0">
          <span className="min-w-0 truncate">
            {p.fullName} {String(p.user) === String(meId) && <span className="text-muted">(siz)</span>}
            {answeredUsers.includes(String(p.user)) && <span className="text-green"> ✓</span>}
          </span>
          <span className="shrink-0 font-mono text-accent-2">{p.score} xal</span>
        </div>
      ))}
    </div>
  );
}

// /rooms/:code — canlı duel
export default function LiveRoomPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, requireAuth } = useAuth();
  const { nameOf } = useCategories();
  const live = useLiveRoom(code.toUpperCase(), user);
  const { room } = live;

  const startIn = useCountdown(live.startsAt);
  const remaining = useCountdown(live.deadline);

  if (live.loading) return <Spinner />;
  if (!room) {
    return (
      <div className={page}>
        <div className={formError}>{live.error || "Otaq tapılmadı"}</div>
        <Link className={button()} to="/live">← Otaqlara qayıt</Link>
      </div>
    );
  }

  const copyLink = async () => toast((await copyText(roomLink(room.code))) ? "Link kopyalandı" : room.code, "success");

  const join = async () => {
    if (!requireAuth()) return;
    try {
      await live.join();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const leave = async () => {
    try {
      await live.leave();
      toast("Otaqdan çıxdınız, iştirak haqqı qaytarıldı", "success");
      navigate("/live");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const header = (
    <div className="mb-6 sm:mb-8">
      <div className={eyebrowGreen}>
        Canlı Duel · {room.format} · {nameOf(room.category)} · {feeLabel(room.entryFee)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={cx(title, "mb-0")}>
          Otaq <span className="font-mono text-accent-2">#{room.code}</span>
        </h1>
        {room.entryFee > 0 && <span className={prize}>Fond: {money(room.prizePool)}</span>}
      </div>
    </div>
  );

  // ---------- Oyun bitdi ----------
  if (room.status === "finished") {
    const ranked = [...room.players].sort((a, b) => (a.rank || 99) - (b.rank || 99));
    return (
      <div className={page}>
        <div className="mx-auto max-w-4xl">
          {header}
          <div className={tableWrap}>
            <table className="w-full min-w-[480px] border-collapse">
              <thead>
                <tr>
                  <th className={th}>Yer</th>
                  <th className={th}>Oyunçu</th>
                  <th className={cx(th, "text-right")}>Xal</th>
                  <th className={cx(th, "text-right")}>ELO</th>
                  <th className={cx(th, "text-right")}>Mükafat</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((p) => (
                  <tr key={p.user} className="[&:last-child>td]:border-b-0">
                    <td className={cx(td, "font-mono")}>{p.rank === 1 ? "🏆" : p.rank}</td>
                    <td className={td}>{p.fullName}</td>
                    <td className={cx(td, "text-right font-mono")}>{p.score}</td>
                    <td className={cx(td, "text-right font-mono", p.eloChange >= 0 ? "text-green" : "text-red")}>
                      {p.eloChange >= 0 ? "+" : ""}
                      {p.eloChange}
                    </td>
                    <td className={cx(td, "text-right font-mono text-green")}>{p.prize ? money(p.prize) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link className={button("primary", "lg", "mt-6 w-full sm:w-auto")} to="/live">
            Yeni Duel →
          </Link>
        </div>
      </div>
    );
  }

  if (room.status === "cancelled") {
    return (
      <div className={page}>
        {header}
        <div className={formError}>{live.error || "Otaq ləğv edildi. İştirak haqqı balansınıza qaytarıldı."}</div>
        <Link className={button()} to="/live">← Otaqlara qayıt</Link>
      </div>
    );
  }

  // ---------- Oyun gedir ----------
  if (room.status === "playing" && live.isPlayer) {
    return (
      <div className={page}>
        {header}
        <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
          {live.question ? (
            <div>
              <QuestionCard
                question={live.question.question}
                number={live.question.index + 1}
                total={live.question.total}
                remainingMs={remaining}
                timeLimitMs={live.question.timeLimitMs}
                selected={live.selected}
                correctIndex={live.result?.correctIndex}
                onSelect={live.answer}
              />
              {live.result && (
                <p className="mt-4 text-muted">{live.result.explanation || "Növbəti sual bir neçə saniyəyə..."}</p>
              )}
            </div>
          ) : (
            <div className={card}>
              <Spinner />
              <p className="text-center text-muted">Sual gözlənilir...</p>
            </div>
          )}
          <Scoreboard room={room} answeredUsers={live.answeredUsers} meId={user?.id} />
        </div>
      </div>
    );
  }

  // ---------- Gözləmə otağı ----------
  const slots = Array.from({ length: room.maxPlayers }, (_, i) => room.players[i]);

  return (
    <div className={page}>
      <div className="mx-auto max-w-4xl">
        {header}
        {!user && <LoginBanner title="Duelə Qoşulmaq Üçün Daxil Olun" text="Bu otağa qoşulmaq üçün hesabınıza daxil olun." />}
        {live.error && <div className={formError}>{live.error}</div>}

        <div className={card}>
          {live.startsAt ? (
            <div className="py-5 text-center">
              <div className="text-muted">Oyun başlayır</div>
              <div className="font-mono text-6xl font-bold text-accent-2">{Math.ceil(startIn / 1000)}</div>
            </div>
          ) : (
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-muted">
                Oyunçular gözlənilir: {room.players.length}/{room.maxPlayers}
              </span>
              <button className={button("default", "sm", "w-full sm:w-auto")} onClick={copyLink}>
                🔗 Dəvət linkini kopyala
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {slots.map((p, i) => (
              <div key={i} className={cx(p ? statBoxGreen : statBox, "text-center")}>
                {p ? (
                  <>
                    <div className="truncate font-bold">{p.fullName}</div>
                    <div className="text-xs text-muted sm:text-sm">
                      {p.city || "—"} · <span className="font-mono">{p.rating} ELO</span>
                    </div>
                  </>
                ) : (
                  <div className="py-2 text-muted">Boş yer</div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-7">
            {live.isPlayer ? (
              <button className={button("default", "md", "w-full sm:w-auto")} onClick={leave} disabled={!!live.startsAt}>
                Otaqdan çıx (pul qaytarılır)
              </button>
            ) : (
              room.players.length < room.maxPlayers && (
                <button className={button("primary", "lg", "w-full sm:w-auto")} onClick={join}>
                  Otağa Qoşul ({feeLabel(room.entryFee)})
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}