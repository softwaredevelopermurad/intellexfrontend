import client from "./client";

export const tournamentApi = {
  list: (params) => client.get("/tournaments", { params }),
  get: (slug) => client.get(`/tournaments/${slug}`),
  join: (slug) => client.post(`/tournaments/${slug}/join`),
  leave: (slug) => client.post(`/tournaments/${slug}/leave`),
};