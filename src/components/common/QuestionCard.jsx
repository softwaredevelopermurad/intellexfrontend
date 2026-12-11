import { card, cx } from "../../utils/ui";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

// Sual + variantlar + vaxt zolağı (marafon və canlı duel üçün)
// correctIndex verilərsə düzgün/səhv rənglənir
export default function QuestionCard({
  question,
  number,
  total,
  remainingMs,
  timeLimitMs,
  selected,
  correctIndex = null,
  onSelect,
  disabled,
}) {
  const percent = timeLimitMs ? Math.max(0, (remainingMs / timeLimitMs) * 100) : 0;
  const revealed = correctIndex !== null && correctIndex !== undefined;

  const optionClass = (i) => {
    if (revealed && i === correctIndex) return "border-green bg-green-dark text-green";
    if (revealed && i === selected) return "border-red bg-red-dark text-[#ffb3bd]";
    if (!revealed && i === selected) return "border-accent bg-gold-dark";
    return "border-line-2 bg-panel-2 hover:enabled:border-accent";
  };

  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-3 text-sm sm:text-base">
        <span className="text-muted">
          Sual {number} / {total}
          {question.difficulty ? ` · Çətinlik ${question.difficulty}/5` : ""}
        </span>
        <span className="font-mono font-semibold text-accent-2">
          {revealed ? "Nəticə" : `${Math.ceil(remainingMs / 1000)} san.`}
        </span>
      </div>

      <div className="mt-4 mb-6 h-2 overflow-hidden rounded-full bg-panel-2">
        <div
          className={cx("h-full transition-[width] duration-200 ease-linear", percent < 25 ? "bg-red" : "bg-accent")}
          style={{ width: `${revealed ? 0 : percent}%` }}
        />
      </div>

      <p className="mb-6 text-lg font-bold sm:text-2xl">{question.text}</p>

      <div className="grid gap-3 md:grid-cols-2">
        {question.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled || revealed || selected !== null}
            onClick={() => onSelect(i)}
            className={cx(
              "flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-base transition-colors sm:px-5 sm:py-4 sm:text-[17px]",
              optionClass(i)
            )}
          >
            <span className="font-mono text-muted">{LETTERS[i]}</span>
            <span>{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}