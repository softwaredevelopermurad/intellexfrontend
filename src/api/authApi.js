import client from "./client";

export const authApi = {
  register: (data) => client.post("/auth/register", data),
  login: (data) => client.post("/auth/login", data),
  google: (idToken) => client.post("/auth/google", { idToken }),
  me: () => client.get("/auth/me"),
  logout: () => client.post("/auth/logout"),
  forgotPassword: (email) => client.post("/auth/forgot-password", { email }),
  resetPassword: (token, password, confirmPassword) =>
    client.post(`/auth/reset-password/${token}`, { password, confirmPassword }),
  completeProfile: (data) => client.patch("/auth/complete-profile", data),
  completeOnboarding: () => client.patch("/auth/onboarding"),
};