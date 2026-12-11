import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
import { tokenStorage } from "../api/client";

// Xətanı mesaj kimi qaytar
const thunk = (type, fn) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await fn(arg);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  });

export const fetchMe = thunk("auth/fetchMe", () => authApi.me());
export const login = thunk("auth/login", (data) => authApi.login(data));
export const register = thunk("auth/register", (data) => authApi.register(data));
export const googleLogin = thunk("auth/google", (idToken) => authApi.google(idToken));
export const completeProfile = thunk("auth/completeProfile", (data) => authApi.completeProfile(data));
export const logout = thunk("auth/logout", async () => {
  try {
    await authApi.logout();
  } finally {
    tokenStorage.set(null);
  }
  return true;
});

const initialState = {
  user: null,
  initialized: false, // ilk /auth/me yoxlaması bitibmi
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    // Sessiya bitəndə (401)
    sessionExpired: (state) => {
      state.user = null;
      tokenStorage.set(null);
    },
    // Oyundan sonra balansı/reytinqi yeniləmək üçün
    patchUser: (state, { payload }) => {
      if (state.user) state.user = { ...state.user, ...payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload.user;
        state.initialized = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(completeProfile.fulfilled, (state, { payload }) => {
        state.user = payload.user;
        state.loading = false;
      });

    // login / register / google — eyni məntiq
    for (const t of [login, register, googleLogin]) {
      builder.addCase(t.fulfilled, (state, { payload }) => {
        tokenStorage.set(payload.token);
        state.user = payload.user;
        state.loading = false;
        state.error = null;
      });
    }

    builder
      .addMatcher(
        (a) => a.type.startsWith("auth/") && a.type.endsWith("/pending") && a.type !== "auth/fetchMe/pending",
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (a) => a.type.startsWith("auth/") && a.type.endsWith("/rejected") && a.type !== "auth/fetchMe/rejected",
        (state, { payload }) => {
          state.loading = false;
          state.error = payload || "Xəta baş verdi";
        }
      );
  },
});

export const { clearAuthError, sessionExpired, patchUser } = authSlice.actions;
export default authSlice.reducer;