import client from "./client";

export const roomApi = {
  listOpen: (params) => client.get("/rooms", { params }),
  get: (code) => client.get(`/rooms/${code}`),
  create: (data) => client.post("/rooms", data), // { format, visibility, entryFee, category }
  join: (code) => client.post(`/rooms/${code}/join`),
  leave: (code) => client.post(`/rooms/${code}/leave`),
};