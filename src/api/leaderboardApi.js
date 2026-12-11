import client from "./client";

export const leaderboardApi = {
  list: (params) => client.get("/leaderboard", { params }), // { sort: "elo"|"earnings", category, page }
  me: () => client.get("/leaderboard/me"),
};