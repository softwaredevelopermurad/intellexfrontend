import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import AuthModal from "../auth/AuthModal";
import Onboarding from "../auth/Onboarding";
import Toasts from "../common/Toasts";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Onboarding />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
      <Toasts />
    </div>
  );
}