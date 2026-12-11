import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { marathonApi } from "../../api/marathonApi";
import { fetchMe } from "../../redux/authSlice";
import { useCountdown } from "../../hooks/useCountdown";
import QuestionCard from "../common/QuestionCard";
import Spinner from "../common/Spinner";
import { money } from "../../utils/format";
import { button, card, cardSm, cx, eyebrowGreen, formError, lead, page, prize, statBox, title } from "../../utils/ui";

const badgeClass = (state) =>
  cx(
    "flex h-11 w-11 items-center justify-center rounded-xl border font-mono font-bold sm:h-14 sm:w-14 sm:text-lg",
    state === "done" && "border-green bg-green text-[#052a22]",
    state === "fail" && "border-[#6b2433] bg-red-dark text-red",
    state === "current" && "border-accent bg-gold-dark text-accent-2",
    state === "todo" && "border-green-line bg-green-dark text-green opacity-40"
  );

// /marathon/play/:id — marafonun keçirilməsi
export default function MarathonPlay() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [run, setRun] = useState(null);
  const [q, setQ] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [selected, setSelected] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const submitted = useRef(false);

  const remaining = useCountdown(deadline);

  const loadQuestion = useCallback(async () => {
    setAnswer(null);
    setSelected(null);
    submitted.current = false;
    try {
      const r = await marathonApi.question(id);
      setQ(r);
      setDeadline(Date.now() + r.remainingMs);
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    marathonApi
      .get(id)
      .then((r) => {
        setRun(r.run);
        if (r.run.status === "active") loadQuestion();
      })
      .catch((e) => setError(e.message));
  }, [id, loadQuestion]);

  const submit = useCallback(
    async (index) => {
      if (submitted.current || !q) return;
      submitted.current = true;
      setSelected(index);
      setDeadline(null);
      setBusy(true);
      try {
        const r = await marathonApi.answer(id, q.question.id, index);
        setAnswer(r);
        setRun(r.run);
        if (r.stageResult) dispatch(fetchMe());
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy(false);
      }
    },
    [id, q, dispatch]
  );

  // Vaxt bitdi — cavabsız göndər (-1 = cavab yoxdur)
  useEffect(() => {
    if (deadline && remaining === 0 && !submitted.current) submit(-1);
  }, [remaining, deadline, submit]);

  if (error) {
    return (
      <div className={page}>
        <div className={formError}>{error}</div>
        <Link className={button()} to="/marathon">← Marafona qayıt</Link>
      </div>
    );
  }
  if (!run) return <Spinner />;

  const finished = run.status !== "active";

  return (
    <div className={page}>
      <div className="mx-auto max-w-4xl">
        <div className={eyebrowGreen}>5 Mərhələli İntellektual Marafon · Paket {money(run.entryFee)}</div>

        {/* Mərhələ göstəricisi */}
        <div className="mt-4 mb-8 flex flex-wrap gap-2.5 sm:gap-3">
          {[1, 2, 3, 4, 5].map((n) => {
            const st = run.stages.find((s) => s.stage === n);
            const state = st?.passed ? "done" : st?.passed === false ? "fail" : n === run.currentStage && !finished ? "current" : "todo";
            return (
              <div key={n} className={badgeClass(state)}>
                M{n}
              </div>
            );
          })}
        </div>

        {finished ? (
          <div className={cx(card, "text-center")}>
            <h1 className={title}>{run.status === "completed" ? "🏆 Final Çempionu!" : "Marafon başa çatdı"}</h1>
            <p className={cx(lead, "mx-auto mb-6")}>
              {run.status === "completed"
                ? "Bütün 5 mərhələni uğurla keçdiniz."
                : `${run.stages.filter((s) => s.passed).length} mərhələ keçildi. Növbəti dəfə daha yaxşı olacaq!`}
            </p>
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              <div className={statBox}>
                <div className="text-sm text-muted">Qazanılan mükafat</div>
                <div className={prize}>{money(run.totalPrize)}</div>
              </div>
              <div className={statBox}>
                <div className="text-sm text-muted">Turnir xalı</div>
                <div className={cx(prize, "text-accent-2")}>+{run.totalXp} XP</div>
              </div>
              <div className={statBox}>
                <div className="text-sm text-muted">Sertifikat</div>
                <div className="mt-1.5 text-lg font-bold">{run.certificate ? "🏅 Qazanıldı" : "—"}</div>
              </div>
            </div>
            <Link className={button("primary", "lg", "w-full sm:w-auto")} to="/marathon">
              Yeni Marafon
            </Link>
          </div>
        ) : !q ? (
          <Spinner />
        ) : (
          <>
            <div className="mb-4 text-lg font-bold sm:text-xl">
              {q.stage.stage}-ci Mərhələ · {q.stage.name}{" "}
              <span className="font-mono text-sm font-normal text-muted">(keçid balı {q.stage.passPercent}%)</span>
            </div>

            <QuestionCard
              question={q.question}
              number={q.questionNumber}
              total={q.questionsInStage}
              remainingMs={remaining}
              timeLimitMs={q.timeLimitMs}
              selected={selected}
              correctIndex={answer?.correctIndex}
              onSelect={submit}
              disabled={busy}
            />

            {answer && (
              <div className={cx(cardSm, "mt-5")}>
                <div className={cx("text-lg font-bold", answer.correct ? "text-green" : "text-red")}>
                  {answer.correct ? "✓ Düzgün cavab" : selected === -1 ? "⏱ Vaxt bitdi" : "✗ Səhv cavab"}
                </div>
                {answer.explanation && <p className="mt-2 text-muted">{answer.explanation}</p>}

                {answer.stageResult && (
                  <p className="mt-2">
                    Mərhələ nəticəsi: <b>{answer.stageResult.percent}%</b> (tələb: {answer.stageResult.passPercent}%) —{" "}
                    {answer.stageResult.passed ? (
                      <span className="text-green">
                        keçdiniz!
                        {answer.stageResult.reward?.prize ? ` +${money(answer.stageResult.reward.prize)}` : ""}
                        {answer.stageResult.reward?.xp ? ` +${answer.stageResult.reward.xp} XP` : ""}
                      </span>
                    ) : (
                      <span className="text-red">keçilmədi</span>
                    )}
                  </p>
                )}

                {run.status === "active" && (
                  <button className={button("primary", "md", "mt-4 w-full sm:w-auto")} onClick={loadQuestion}>
                    {answer.stageResult ? "Növbəti Mərhələ →" : "Növbəti Sual →"}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}