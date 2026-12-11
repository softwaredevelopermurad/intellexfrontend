import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe } from "./redux/authSlice";
import { reconnectSocket } from "./utils/socket";

import Layout from "./components/layout/Layout";
import HomePage from "./Home/HomePage";
import DuelsPage from "./components/duels/DuelsPage";
import MarathonPage from "./components/marathon/MarathonPage";
import MarathonPlay from "./components/marathon/MarathonPlay";
import RoomsPage from "./components/rooms/RoomsPage";
import LiveRoomPage from "./components/rooms/LiveRoomPage";
import TournamentsPage from "./components/tournaments/TournamentsPage";
import LeaderboardPage from "./components/leaderboard/LeaderboardPage";
import MessagesPage from "./components/messages/MessagesPage";
import LegalPage, { LegalFullPage } from "./components/legal/LegalPage";
import CompanyPage from "./components/company/CompanyPage";
import WalletPage from "./components/wallet/WalletPage";
import ResetPasswordPage from "./components/auth/ResetPasswordPage";
import Spinner from "./components/common/Spinner";

export default function App() {
  const dispatch = useDispatch();
  const { user, initialized } = useSelector((s) => s.auth);

  // Səhifə açılanda sessiyanı yoxla
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // Giriş/çıxışdan sonra socket yeni token ilə qoşulsun
  useEffect(() => {
    if (initialized) reconnectSocket();
  }, [user?.id, initialized]);

  if (!initialized) return <Spinner />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/legal/doc/:slug" element={<LegalFullPage />} />
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="duels" element={<DuelsPage />} />
          <Route path="live" element={<RoomsPage />} />
          <Route path="rooms" element={<Navigate to="/live" replace />} />
          <Route path="rooms/:code" element={<LiveRoomPage />} />
          <Route path="marathon" element={<MarathonPage />} />
          <Route path="marathon/play/:id" element={<MarathonPlay />} />
          <Route path="tournaments" element={<TournamentsPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="legal" element={<LegalPage />} />
          <Route path="legal/:slug" element={<LegalPage />} />
          <Route path="company" element={<CompanyPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}