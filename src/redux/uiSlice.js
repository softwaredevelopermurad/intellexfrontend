import { createSlice } from "@reduxjs/toolkit";

let toastId = 0;

// Modal pəncərələr və bildirişlər (toast)
const uiSlice = createSlice({
  name: "ui",
  initialState: {
    // null | "login" | "register" | "forgot" | "completeProfile"
    authModal: null,
    toasts: [],
  },
  reducers: {
    openAuthModal: (state, { payload = "login" }) => {
      state.authModal = payload;
    },
    closeAuthModal: (state) => {
      state.authModal = null;
    },
    addToast: {
      reducer: (state, { payload }) => {
        state.toasts.push(payload);
      },
      prepare: (message, type = "info") => ({ payload: { id: ++toastId, message, type } }),
    },
    removeToast: (state, { payload }) => {
      state.toasts = state.toasts.filter((t) => t.id !== payload);
    },
  },
});

export const { openAuthModal, closeAuthModal, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;