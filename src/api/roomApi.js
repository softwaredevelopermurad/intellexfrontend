import client from "./client";

export const roomApi = {
  listOpen: (params) => client.get("/rooms", { params }),
  get: (code) => client.get(`/rooms/${code}`),
  create: (data) => client.post("/rooms", data), // { format, visibility, entryFee, category, mode?, useTicket? }
  join: (code, data = {}) => client.post(`/rooms/${code}/join`, data), // { useTicket? }
  leave: (code) => client.post(`/rooms/${code}/leave`),
};