import { useEffect, useState } from "react";
import { leaderboardApi } from "../../api/leaderboardApi";
import { useAuth } from "../../hooks/useAuth";
import { useCategories } from "../../hooks/useCategories";
import { GAME_MODE_LABELS } from "../../utils/constants";
import { dateShort, money, pad2 } from "../../utils/format";
import Spinner from "../common/Spinner";
import {
  cardSm, chip, cx, emptyBox, eyebrow, page, prize, segment, segmented, statBox, statBoxGreen, tableWrap, td, th, title,
} from "../../utils/ui";

function MyStats() {
  const { user } = useAuth();
  const { nameOf } = useCategories();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!user) {
      setData(null);
      return;
    }
    leaderboardApi.me().then(setData).catch(() => {});
  }, [user]);

  return (
    <div>
      <div className={eyebrow}>Şəxsi Statistika</div>
      <h1 className={title}>Son Oyunlarınız</h1>

      {data && (
        <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className={statBox}>
            <div className="text-xs text-muted sm:text-sm">Sıra</div>
            <div className={cx(prize, "text-accent-2")}>{data.stats.rank ? `#${data.stats.rank}` : "—"}</div>
          </div>
          <div className={statBox}>
            <div className="text-xs text-muted sm:text-sm">ELO</div>
            <div className={cx(prize, "text-white")}>{data.stats.elo}</div>
          </div>
          <div className={statBoxGreen}>
            <div className="text-xs text-muted sm:text-sm">Qazanc</div>
            <div className={cx(prize, "truncate")}>{money(data.stats.earnings, 0)}</div>
          </div>
        </div>
      )}

      {!data || data.recentGames.length === 0 ? (
        <div className={cx(emptyBox, "sm:py-24")}>
          <b className="mb-1.5 block text-lg">Hələ tamamlanmış oyun yoxdur</b>
          <span className="text-sm text-muted">
            {user
              ? "Yuxarıdakı arenadan paket seçib ilk bilik və bacarıq duelinizə başlayın."
              : "Statistikanı görmək üçün hesabınıza daxil olun."}
          </span>
        </div>
      ) : (
        <div className={cx(cardSm, "p-0 sm:p-0")}>
          {data.recentGames.map((g) => (
            <div key={g._id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-3.5 last:border-b-0 sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">
                  {GAME_MODE_LABELS[g.mode]} {g.format ? `· ${g.format}` : ""} · {nameOf(g.category)}
                </div>
                <div className="text-xs text-muted sm:text-sm">
                  {dateShort(g.createdAt)} · {g.correctCount}/{g.totalQuestions} düzgün
                </div>
              </div>
              <span className={g.won ? "text-green" : "text-muted"}>{g.won ? "Qələbə" : g.rank ? `${g.rank}-ci yer` : "—"}</span>
              {g.eloChange !== 0 && (
                <span className={cx("font-mono", g.eloChange > 0 ? "text-green" : "text-red")}>
                  {g.eloChange > 0 ? "+" : ""}
                  {g.eloChange}
                </span>
              )}
              {g.earnings > 0 && <span className="font-mono text-green">+{money(g.earnings)}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  const { categories } = useCategories();
  const [sort, setSort] = useState("elo");
  const [category, setCategory] = useState("all");
  const [players, setPlayers] = useState(null);

  useEffect(() => {
    let alive = true;
    leaderboardApi
      .list({ sort, category })
      .then((r) => alive && setPlayers(r.players))
      .catch(() => alive && setPlayers([]));
    return () => {
      alive = false;
    };
  }, [sort, category]);

  const change = (fn) => (v) => {
    setPlayers(null);
    fn(v);
  };

  return (
    <div className={page}>
      <div className="grid items-start gap-10 xl:grid-cols-[1.4fr_1fr] xl:gap-12">
        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className={eyebrow}>İntellektual Reytinq</div>
              <h1 className={cx(title, "mb-0")}>Liderlər Cədvəli</h1>
            </div>
            <div className={segmented}>
              <button className={segment(sort === "elo")} onClick={() => change(setSort)("elo")}>ELO Reytinqi</button>
              <button className={segment(sort === "earnings")} onClick={() => change(setSort)("earnings")}>Qazanc (₼)</button>
            </div>
          </div>

          {/* Kateqoriya filtri: mobildə üfüqi sürüşür */}
          <div className="no-scrollbar -mx-4 mb-6 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((c) => (
              <button key={c.slug} className={cx(chip(category === c.slug), "shrink-0")} onClick={() => change(setCategory)(c.slug)}>
                {c.slug === "all" ? "Hamısı" : c.name}
              </button>
            ))}
          </div>

          <div className={tableWrap}>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Sıra</th>
                  <th className={th}>Oyunçu</th>
                  <th className={cx(th, "text-right")}>ELO</th>
                  <th className={cx(th, "hidden text-right sm:table-cell")}>Qələbə</th>
                  <th className={cx(th, "text-right")}>Qazanc</th>
                </tr>
              </thead>
              <tbody>
                {players === null ? (
                  <tr>
                    <td colSpan={5}><Spinner /></td>
                  </tr>
                ) : players.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-muted">Bu kateqoriyada hələ nəticə yoxdur</td>
                  </tr>
                ) : (
                  players.map((p) => (
                    <tr key={p.userId} className="[&:last-child>td]:border-b-0">
                      <td className={cx(td, "font-mono text-muted")}>{pad2(p.rank)}</td>
                      <td className={td}>
                        <div className="text-base sm:text-lg">{p.fullName}</div>
                        <div className="text-xs text-muted sm:text-sm">{[p.city, p.category].filter(Boolean).join(" · ")}</div>
                      </td>
                      <td className={cx(td, "text-right font-mono text-base font-bold sm:text-xl")}>{p.elo}</td>
                      <td className={cx(td, "hidden text-right font-mono sm:table-cell")}>
                        {p.wins} ({p.winRate}%)
                      </td>
                      <td className={cx(td, "text-right font-mono text-base font-bold text-green sm:text-xl")}>{money(p.earnings, 0)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <MyStats />
      </div>
    </div>
  );
}