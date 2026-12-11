import client from "./client";

export const marathonApi = {
  config: (fee) => client.get("/marathon/config", { params: { fee } }),
  start: (data) => client.post("/marathon/start", data), // { entryFee, format, category }
  active: () => client.get("/marathon/active"),
  my: () => client.get("/marathon/my"),
  get: (id) => client.get(`/marathon/${id}`),
  question: (id) => client.get(`/marathon/${id}/question`),
  answer: (id, questionId, selectedIndex) => client.post(`/marathon/${id}/answer`, { questionId, selectedIndex }),
};