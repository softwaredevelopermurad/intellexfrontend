import { useEffect, useState } from "react";
import { infoApi } from "../api/infoApi";

// Kateqoriyalar bir dəfə yüklənir və yaddaşda saxlanır
let cache = null;
let pending = null;

export const useCategories = () => {
  const [categories, setCategories] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return;
    pending = pending || infoApi.categories().then((r) => (cache = r.categories));
    pending
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.name || "Bütün Elmlər";
  return { categories, loading, nameOf };
};