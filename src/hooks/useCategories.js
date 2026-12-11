import { useEffect, useState } from "react";
import { infoApi } from "../api/infoApi";
import { DEFAULT_CATEGORIES } from "../utils/constants";

// Kateqoriyalar bir dəfə yüklənir və yaddaşda saxlanır.
// Backend cavab verməsə və ya boş siyahı qaytarsa, DEFAULT_CATEGORIES göstərilir
let cache = null;
let pending = null;

export const useCategories = () => {
  const [categories, setCategories] = useState(cache || DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cache) return undefined;
    let alive = true;
    setLoading(true);
    pending =
      pending ||
      infoApi
        .categories()
        .then((r) => {
          if (r.categories?.length) cache = r.categories;
          return cache;
        })
        .finally(() => {
          pending = null;
        });

    pending
      .then((list) => alive && list && setCategories(list))
      .catch(() => {})
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, []);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.name || "Bütün Elmlər";
  return { categories, loading, nameOf };
};