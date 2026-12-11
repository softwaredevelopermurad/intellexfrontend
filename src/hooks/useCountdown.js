import { useEffect, useState } from "react";

// deadline (ms timestamp) qədər qalan vaxt. deadline null olarsa 0
export const useCountdown = (deadline, tick = 200) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!deadline) return undefined;
    const id = setInterval(() => setNow(Date.now()), tick);
    return () => clearInterval(id);
  }, [deadline, tick]);

  return deadline ? Math.max(0, deadline - now) : 0;
};