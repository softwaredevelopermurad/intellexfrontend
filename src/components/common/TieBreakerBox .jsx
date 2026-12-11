import { useEffect, useState } from "react";
import { infoApi } from "../../api/infoApi";

const ICONS = ["⏱", "⚡", "🔥", "="];

// "Xalların Bərabərliyi (Tie-Breaker)" bloku — Qaydalar səhifəsi
export default function TieBreakerBox() {
  const [rules, setRules] = useState([]);

  useEffect(() => {
    infoApi.tieBreaker().then((r) => setRules(r.rules)).catch(() => {});
  }, []);

  return (
    <div className="card" style={{ marginBottom: 40 }}>
      <div className="card-title" style={{ marginBottom: 8 }}>
        ⚖ Xalların Bərabərliyi (Tie-Breaker — Duellər, Turnirlər və Marafon Üçün)
      </div>
      <p style={{ marginTop: 0 }}>
        Duel, turnir və ya 5 Mərhələli Marafon zamanı iki və ya daha çox iştirakçı eyni xalı topladıqda, qalib və ya
        reytinq/keçid üstünlüyü təsadüfi seçimlə deyil, aşağıdakı ardıcıl meyarlarla müəyyən edilir:
      </p>
      <div className="choices choices-4">
        {rules.map((r, i) => (
          <div key={r.order} className="card-sm">
            <div className="h3" style={{ marginBottom: 10 }}>
              <span className="accent">{ICONS[i]}</span> {r.order}. {r.title}
            </div>
            <div className="muted">{r.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}