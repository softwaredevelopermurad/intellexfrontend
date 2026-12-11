import { Atom } from "lucide-react";
import { useCategories } from "../../hooks/useCategories";
import { num } from "../../utils/format";
import { cardSm, choice, cx } from "../../utils/ui";

// "Elm Kateqoriyasını Seçin" / "Marafon Üçün Elm Kateqoriyası" / "Canlı Duel Kateqoriyası" bloku
// compact=true — dar sütunda (otaq yaratma formu) daha az sütun
export default function CategoryPicker({ value, onChange, title, compact = false }) {
  const { categories, loading } = useCategories();

  return (
    <div className={cx(cardSm, "rounded-3xl bg-panel sm:p-7")}>
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 font-semibold text-accent-2">
          <Atom size={20} className="shrink-0" /> {title}
        </div>
        <span className="font-mono text-xs text-muted sm:text-sm">Hər kateqoriyada 1,000 sual</span>
      </div>

      {loading ? (
        <div className="text-muted">Yüklənir...</div>
      ) : (
        <div
          className={cx(
            "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3",
            compact ? "lg:grid-cols-4 2xl:grid-cols-6" : "md:grid-cols-4 xl:grid-cols-6"
          )}
        >
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              title={c.name}
              onClick={() => onChange(c.slug)}
              className={choice(value === c.slug)}
            >
              <div className="truncate">{c.name}</div>
              <small className={cx("mt-1 block font-mono text-xs", value === c.slug ? "text-green" : "text-muted")}>
                {num(c.questionCount)} sual
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}