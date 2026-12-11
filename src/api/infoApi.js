import client from "./client";

// Kateqoriyalar, hüquqi sənədlər, şirkət məlumatı, profil
export const infoApi = {
  categories: () => client.get("/categories"),
  legalList: () => client.get("/legal"),
  legalDoc: (slug) => client.get(`/legal/${slug}`),
  tieBreaker: () => client.get("/legal/tie-breaker"),
  company: () => client.get("/company"),
  userProfile: (id) => client.get(`/users/${id}`),
  updateMe: (data) => client.patch("/users/me", data),
};