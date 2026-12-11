import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { infoApi } from "../../api/infoApi";
import { dateLong } from "../../utils/format";
import Spinner from "../common/Spinner";
import { button, card, cardSm, cx, eyebrow, formError, lead, page, title } from "../../utils/ui";

const ICONS = ["⏱", "⚡", "🔥", "="];

// "Xalların Bərabərliyi (Tie-Breaker)" bloku
function TieBreakerBox() {
  const [rules, setRules] = useState([]);

  useEffect(() => {
    infoApi.tieBreaker().then((r) => setRules(r.rules)).catch(() => {});
  }, []);

  return (
    <div className={cx(card, "mb-8 sm:mb-10")}>
      <div className="mb-2 font-semibold text-accent-2">
        ⚖ Xalların Bərabərliyi (Tie-Breaker — Duellər, Turnirlər və Marafon Üçün)
      </div>
      <p className="mb-5 text-sm sm:text-base">
        Duel, turnir və ya 5 Mərhələli Marafon zamanı iki və ya daha çox iştirakçı eyni xalı topladıqda, qalib və ya
        reytinq/keçid üstünlüyü təsadüfi seçimlə deyil, aşağıdakı ardıcıl meyarlarla müəyyən edilir:
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {rules.map((r, i) => (
          <div key={r.order} className={cardSm}>
            <div className="mb-2 font-bold">
              <span className="text-accent-2">{ICONS[i]}</span> {r.order}. {r.title}
            </div>
            <div className="text-sm text-muted">{r.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Sənədin mətni (həm səhifədə, həm "Tam Pəncərədə")
export function LegalDocument({ slug, full = false }) {
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return undefined;
    let alive = true;
    infoApi
      .legalDoc(slug)
      .then((r) => alive && (setDoc(r.document), setError(null)))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [slug]);

  if (error) return <div className={formError}>{error}</div>;
  if (!doc || doc.slug !== slug) return <Spinner />;

  return (
    <div className={cx(card, "sm:px-12 sm:py-10")}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className={eyebrow}>Son yenilənmə: {dateLong(doc.updatedAt)}</div>
          <h2 className="mb-2 font-serif text-2xl font-bold sm:text-4xl">{doc.title}</h2>
          {doc.subtitle && <div className="text-sm sm:text-base">{doc.subtitle}</div>}
        </div>
        {!full && (
          <Link className={button("default", "sm", "shrink-0 sm:px-5 sm:py-3")} to={`/legal/doc/${doc.slug}`} target="_blank">
            Tam Pəncərədə Aç
          </Link>
        )}
      </div>
      <div className="mt-6 border-t border-line pt-2">
        {doc.sections.map((s, i) => (
          <section key={i}>
            <h3 className="mt-6 mb-2.5 text-lg font-bold">{s.heading}</h3>
            {s.body.split(/\n{2,}/).map((p, j) => (
              <p key={j} className="mb-3.5 text-base leading-relaxed whitespace-pre-wrap text-[#d5dbe8] sm:text-lg sm:leading-[1.75]">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

// /legal və /legal/:slug — "Qaydalar və Hüquq"
export default function LegalPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);

  useEffect(() => {
    infoApi.legalList().then((r) => setDocs(r.documents)).catch(() => {});
  }, []);

  const active = slug || docs[0]?.slug;

  return (
    <div className={page}>
      <div className={eyebrow}>Rəsmi Qaydalar, Hüquq və Tie-Breaker Standartları</div>
      <h1 className={title}>Qaydalar və Hüquq</h1>
      <p className={lead}>
        İntellex platformasında yarış formatları (1v1, 1v2, 1v3 Duellər, Turnirlər və 5 Mərhələli İntellektual Marafon),
        Xalların Bərabərliyi (Tie-Breaker) qaydası, KYC tələbləri və ödəniş/geri qaytarma şərtləri.
      </p>

      <TieBreakerBox />

      <div className="grid items-start gap-6 lg:grid-cols-[0.75fr_1.6fr] lg:gap-9">
        {/* Sənəd siyahısı: mobildə üfüqi sürüşür */}
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {docs.map((d) => (
            <button
              key={d.slug}
              onClick={() => navigate(`/legal/${d.slug}`)}
              className={cx(
                cardSm,
                "w-72 shrink-0 text-left lg:w-full",
                d.slug === active ? "border-2 border-white" : "hover:border-line-2"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="font-bold sm:text-lg">{d.title}</div>
                <span className={d.slug === active ? "text-accent-2" : "text-muted"}>🛡</span>
              </div>
              <div className="mt-1.5 text-sm text-muted">{d.subtitle}</div>
            </button>
          ))}
        </div>

        <div className="min-w-0">{active ? <LegalDocument slug={active} /> : <Spinner />}</div>
      </div>
    </div>
  );
}

// /legal/doc/:slug — yalnız sənəd (tam pəncərə)
export function LegalFullPage() {
  const { slug } = useParams();
  return (
    <div className={page}>
      <div className="mx-auto max-w-5xl">
        <LegalDocument slug={slug} full />
      </div>
    </div>
  );
}