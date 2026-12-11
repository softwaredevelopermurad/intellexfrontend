import client from "./client";

// Duel paketləri (5-li bilet paketləri)
export const duelApi = {
  buyPack: (data) => client.post("/duels/packs", data), // { entryFee, format }
};