import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { marathonApi } from "../../api/marathonApi";
import { useAuth, useToast } from "../../hooks/useAuth";
import CategoryPicker from "../common/CategoryPicker";
import { MARATHON_FORMAT_INFO, STAGE_LABELS } from "../../utils/constants";
import { money } from "../../utils/format";
import {
  banner, button, card, cardSm, choice, cx, eyebrow, eyebrowGreen, h2, h3, lead, page, prize, statBox, statBoxGreen, title,
} from "../../utils/ui";

const stageBadge =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-green-line bg-green-dark font-mono text-lg font-bold text-green sm:h-15 sm:w-15 sm:text-xl";

// Sağ tərəf: "5 Mərhələli İntellektual Marafon Xəritəsi"
function StageMap({ config }) {
  if (!config) return null;
  return (
    <div className={card}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className={eyebrow}>Mərhələlər Üzrə Təsnifat və Sabit Mükafatlar</div>
          <h2 className={h2}>5 Mərhələli İntellektual Marafon Xəritəsi</h2>
        </div>
        <span className="shrink-0 font-mono text-sm text-muted">
          Cəmi {config.stages.length} mərhələ · {config.totalQuestions} sual
        </span>
      </div>

      <div className={cx(cardSm, "mt-6 p-0 sm:p-0")}>
        {config.stages.map((s) => {
          const label = STAGE_LABELS[s.stage] || {};
          return (
            <div key={s.stage} className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-4 last:border-b-0 sm:flex-nowrap sm:gap-5 sm:px-7 sm:py-6">
              <div className={stageBadge}>M{s.stage}</div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-bold sm:text-xl">
                  {s.stage}-{s.stage === 3 || s.stage === 4 ? "cü" : "ci"} Mərhələ · {s.name}
                </div>
                <div className="font-mono text-xs text-muted sm:text-sm">
                  Keçid balı: {s.passPercent}% · {s.questionCount} sual
                </div>
              </div>
              <div className="w-full pl-16 sm:w-auto sm:pl-0 sm:text-right">
                {s.reward.prize > 0 ? (
                  <div className={prize}>{money(s.reward.prize)}</div>
                ) : (
                  <div className="font-mono text-sm font-bold text-accent-2 sm:text-base">{label.main}</div>
                )}
                {label.sub && (
                  <div className={cx("font-mono text-xs font-semibold sm:text-sm", s.stage === 5 ? "text-accent-2" : "text-muted")}>
                    {label.sub}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
        <div className={statBox}>
          <div className="text-sm text-muted">1-ci Mərhələ ({config.stages[0].passPercent}%)</div>
          <div className="mt-1.5 text-lg font-bold sm:text-xl">🏅 Sertifikat + Xal</div>
        </div>
        <div className={statBox}>
          <div className="text-sm text-muted">3-cü Mərhələ · Yarımfinal ({config.stages[2].passPercent}%)</div>
          <div className={cx(prize, "mt-1.5 text-accent-2")}>{money(config.stages[2].reward.prize)}</div>
        </div>
        <div className={statBoxGreen}>
          <div className="text-sm text-green">5-ci Mərhələ · Final ({config.stages[4].passPercent}%)</div>
          <div className={cx(prize, "mt-1.5")}>{money(config.finalFund)}</div>
        </div>
      </div>
    </div>
  );
}

export default function MarathonPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, requireAuth } = useAuth();

  const [category, setCategory] = useState("all");
  const [fee, setFee] = useState(20);
  const [format, setFormat] = useState("mixed");
  const [config, setConfig] = useState(null);
  const [activeRun, setActiveRun] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    marathonApi.config(fee).then(setConfig).catch((e) => toast(e.message, "error"));
  }, [fee, toast]);

  // Yarımçıq marafon varsa "Davam et" göstər
  useEffect(() => {
    if (!user) {
      setActiveRun(null);
      return;
    }
    marathonApi.active().then((r) => setActiveRun(r.run)).catch(() => {});
  }, [user]);

  const start = async () => {
    if (!requireAuth()) return;
    setStarting(true);
    try {
      const r = await marathonApi.start({ entryFee: fee, format, category });
      navigate(`/marathon/play/${r.run.id}`);
    } catch (e) {
      toast(e.status === 402 ? `${e.message}. Balansınızı artırın.` : e.message, "error");
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className={page}>
      <div className={eyebrowGreen}>5 Mərhələli İntellektual Marafon (Təsnifat Turniri)</div>
      <h1 className={title}>
        Artan çətinlikli 5 ardıcıl bilik <br className="hidden md:block" />
        mərhələsi · Xal və Reytinq Sistemi
      </h1>
      <p className={lead}>
        İştirakçılar artan çətinlik dərəcəli 5 ardıcıl bilik mərhələsindən keçirlər. Hər mərhələdə minimum keçid balını
        toplayan iştirakçı növbəti tura vəsiqə qazanır.
      </p>

      {activeRun && (
        <div className={banner}>
          <div>
            <h3 className="mb-1 font-serif text-xl font-bold text-accent-2 sm:text-2xl">Yarımçıq marafonunuz var</h3>
            <div>
              {activeRun.currentStage}-ci mərhələdəsiniz · Paket: {money(activeRun.entryFee)}
            </div>
          </div>
          <Link className={button("primary", "md", "w-full lg:w-auto")} to={`/marathon/play/${activeRun.id}`}>
            Davam Et →
          </Link>
        </div>
      )}

      <div className="mb-8 sm:mb-10">
        <CategoryPicker value={category} onChange={setCategory} title="Marafon Üçün Elm Kateqoriyası (Hər birində 1,000 fərqli sual)" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.4fr] lg:gap-9">
        {/* Sol: paket, format, başla */}
        <div className={card}>
          <div className="mb-3.5 text-base text-muted sm:text-lg">1. Qeydiyyat və Xidmət Paketini Seçin (İştirak Haqqı)</div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
            {(config?.fees || [10, 20, 40, 70, 100]).map((f) => (
              <button key={f} onClick={() => setFee(f)} className={cx(choice(fee === f, "green"), "px-2 text-center font-mono text-base font-semibold whitespace-nowrap xl:text-lg")}>
                {f} ₼
              </button>
            ))}
          </div>

          <div className="mt-8 mb-3.5 text-base text-muted sm:text-lg">2. Sual və Bacarıq Formatı</div>
          <div className="grid gap-3">
            {Object.entries(MARATHON_FORMAT_INFO).map(([key, info]) => (
              <button key={key} onClick={() => setFormat(key)} className={cx(choice(format === key), "px-5 py-4 sm:px-6 sm:py-5")}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-white">{info.title}</div>
                    <div className="text-sm text-muted">{info.sub}</div>
                  </div>
                  {format === key && <span className="text-xl text-accent-2">✓</span>}
                </div>
              </button>
            ))}
          </div>

          <div className={cx(cardSm, "mt-8")}>
            <div className={cx(h3, "mb-2")}>
              <span className="text-green">🛡</span> Xidmət və İştirak Modeli · Tie-Breaker
            </div>
            <div className="text-sm text-muted sm:text-[15px]">
              İştirak haqqı sual bazasına giriş və təsnifat turnirinin təşkili üzrə xidmət haqqıdır. Eyni xalda: Ümumi
              Cavab Sürəti, Yüksək Çətinlikli Suallar, Ardıcıl Seriya və Həlledici Raund / Bərabər Bölgü meyarları
              tətbiq olunur.
            </div>
          </div>

          <div className="mt-8 mb-3.5 flex flex-col gap-1 border-t border-line pt-6 font-mono text-sm font-semibold sm:flex-row sm:justify-between sm:text-base">
            <span>İştirak haqqı: {money(fee)}</span>
            <span className="text-green">Final Fondu: {money(config?.finalFund)}</span>
          </div>
          <button className={button("green", "lg", "w-full")} onClick={start} disabled={starting || !!activeRun}>
            🏆 {starting ? "Başlayır..." : `Marafona Başla (${fee} ₼)`} →
          </button>
          {activeRun && <p className="mt-2 text-sm text-muted">Yeni marafon üçün əvvəlkini tamamlayın.</p>}
        </div>

        {/* Sağ: mərhələ xəritəsi */}
        <StageMap config={config} />
      </div>
    </div>
  );
}