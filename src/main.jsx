import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { store } from "./store";
import App from "./App";
import "./theme.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Google Client ID yoxdursa Google düyməsi sadəcə görünmür
const WithGoogle = ({ children }) =>
  GOOGLE_CLIENT_ID ? <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{children}</GoogleOAuthProvider> : children;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <WithGoogle>
        <App />
      </WithGoogle>
    </Provider>
  </StrictMode>
);