import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { infoApi } from "../../api/infoApi";
import { num } from "../../utils/format";
import Spinner from "../common/Spinner";
import { card, cardSm, cx, eyebrow, formError, h2, page, title } from "../../utils/ui";

const FEATURE_ICONS = ["🛡", "🔒", "📄"];

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-3.5 last:border-b-0 sm:flex-row sm:justify-between sm:gap-4">
      <span className="text-muted">{label}</span>
      <span className="break-words sm:text-right">{children}</span>
    </div>
  );
}

export default function CompanyPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    infoApi.company().then(setData).catch(() => setData({ error: true }));
  }, []);

  if (!data) return <Spinner />;
  if (data.error) {
    return (
      <div className={page}>
        <div className={formError}>Məlumat yüklənmədi</div>
      </div>
    );
  }

  const { company, tournaments, legalDocuments } = data;

  return (
    <div className={page}>
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_0.8fr] lg:gap-12">
        <div className={cx(card, "lg:p-12")}>
          <div className={eyebrow}>🏢 Korporativ Kimlik və Hüquqi Zəmanət</div>
          <h1 className={title}>{company.headline}</h1>
          <p className="mb-8 text-base text-soft sm:text-lg lg:text-xl">{company.description}</p>

          <div className="grid gap-6 border-y border-line py-7 md:grid-cols-3">
            {company.features.map((f, i) => (
              <div key={f.title}>
                <div className="mb-2 font-bold">
                  <span className={i === 0 ? "text-green" : "text-accent-2"}>{FEATURE_ICONS[i]}</span> {f.title}
                </div>
                <div className="text-sm text-muted">{f.text}</div>
              </div>
            ))}
          </div>

          <div className={cx(eyebrow, "mt-8 mb-4")}>Rəsmi Turnir Cədvəli (Sabit Mükafat Fondları)</div>
          <div className={cx(cardSm, "p-0 sm:p-0")}>
            {tournaments.map((t) => (
              <Link
                key={t.slug}
                to="/tournaments"
                className="flex flex-col gap-2 border-b border-line px-4 py-4 last:border-b-0 hover:bg-panel sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
              >
                <div className="min-w-0">
                  <div className="text-lg font-bold sm:text-xl">
                    {t.name} ({t.maxParticipants})
                  </div>
                  <div className="text-sm text-muted">Top {t.winnersCount} reytinq qalibinə sabit mükafat cədvəli</div>
                </div>
                <div className="sm:text-right">
                  <div className="font-mono text-base font-bold text-green sm:text-xl">{num(t.prizeFund)} ₼ Sabit Mükafat Fondu</div>
                  <div className="font-mono text-xs font-semibold sm:text-sm">
                    {t.maxParticipants} nəfər · İştirak Haqqı: {t.entryFee} ₼
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 border-t border-line pt-6 text-sm sm:text-base">
            <span className="text-muted">Rəsmi əlaqə: </span>
            <span className="font-mono font-semibold break-words">
              {company.email} · {company.phone}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:gap-10">
          <div className={card}>
            <div className={eyebrow}>Rəsmi Rekvizitlər</div>
            <h2 className={h2}>{company.legalName}</h2>
            <div className="mt-4">
              <Row label="Hüquqi Şəxs">{company.legalName}</Row>
              <Row label="VÖEN">{company.voen}</Row>
              <Row label="Hüquqi Ünvan">{company.address}</Row>
              <Row label="Rəsmi E-poçt"><a href={`mailto:${company.email}`}>{company.email}</a></Row>
              <Row label="Hüquqi Şöbə"><a href={`mailto:${company.legalEmail}`}>{company.legalEmail}</a></Row>
              <Row label="Dəstək Xətti"><a href={`tel:${company.phone.replace(/\s/g, "")}`}>{company.phone}</a></Row>
            </div>
          </div>

          <div className={card}>
            <div className={eyebrow}>Hüquqi Sənədlər</div>
            {legalDocuments.map((d) => (
              <Link key={d.slug} to={`/legal/${d.slug}`} className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-b-0">
                <span className="min-w-0">
                  <span className="block text-lg font-bold">{d.title}</span>
                  <span className="block truncate text-sm text-muted">{d.subtitle}</span>
                </span>
                <span className="shrink-0">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}