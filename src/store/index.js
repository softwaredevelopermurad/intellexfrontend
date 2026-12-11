import { configureStore } from "@reduxjs/toolkit";
import authReducer, { sessionExpired } from "../redux/authSlice";
import uiReducer from "../redux/uiSlice";
import { setUnauthorizedHandler } from "../api/client";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
});

// Backend 401 qaytaranda istifadəçini çıxart
setUnauthorizedHandler(() => {
  if (store.getState().auth.user) store.dispatch(sessionExpired());
});