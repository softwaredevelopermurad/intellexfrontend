import client from "./client";

export const walletApi = {
  get: () => client.get("/wallet"),
  transactions: (page = 1) => client.get("/wallet/transactions", { params: { page } }),
  withdraw: (amount) => client.post("/wallet/withdraw", { amount }),
};