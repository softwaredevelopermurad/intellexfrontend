import { Atom } from "lucide-react";
import { useCategories } from "../../hooks/useCategories";
import { num } from "../../utils/format";
import { cx } from "../../utils/ui";

// "Elm Kateqoriyasını Seçin" / "Marafon Üçün Elm Kateqoriyası" / "Canlı Duel Kateqoriyası" bloku
// compact=true — dar sütunda (otaq yaratma formu) daha az sütun
export default function CategoryPicker({ value, onChange, title, compact = false }) {
  const { categories } = useCategories();

  return (
    <div className="rounded-3xl border border-line bg-panel p-4 sm:p-7">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 font-semibold text-accent-2 sm:text-lg">
          <Atom size={22} className="shrink-0" /> {title}
        </div>
        <span className="font-mono text-xs text-muted sm:text-sm">Hər kateqoriyada 1,000 sual</span>
      </div>

      <div
        className={cx(
          "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3",
          compact ? "lg:grid-cols-4 2xl:grid-cols-6" : "md:grid-cols-4 xl:grid-cols-6"
        )}
      >
        {categories.map((c) => {
          const active = value === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              title={c.name}
              onClick={() => onChange(c.slug)}
              className={cx(
                "w-full min-w-0 rounded-2xl border px-4 py-3.5 text-left transition-colors sm:px-5 sm:py-4",
                active ? "border-accent bg-gold-dark" : "border-line bg-panel-2 hover:border-line-2"
              )}
            >
              <div className={cx("truncate text-[15px] font-medium sm:text-base", active ? "text-accent-2" : "text-white")}>
                {c.name}
              </div>
              <div className={cx("mt-1 font-mono text-xs sm:text-sm", active ? "text-green" : "text-muted")}>
                {num(c.questionCount)} sual
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}