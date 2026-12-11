import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openAuthModal, addToast } from "../redux/uiSlice";

// İstifadəçi + "giriş tələb olunur" yoxlaması
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, initialized, loading, error } = useSelector((s) => s.auth);

  // Oyun/ödəniş tələb edən düymələrdən əvvəl çağırın.
  // true qaytarırsa davam et, false — modal açıldı
  const requireAuth = useCallback(
    ({ needProfile = true } = {}) => {
      if (!user) {
        dispatch(openAuthModal("login"));
        return false;
      }
      if (needProfile && !user.profileCompleted) {
        dispatch(openAuthModal("completeProfile"));
        return false;
      }
      return true;
    },
    [user, dispatch]
  );

  return { user, initialized, loading, error, requireAuth };
};

export const useToast = () => {
  const dispatch = useDispatch();
  return useCallback((message, type = "info") => dispatch(addToast(message, type)), [dispatch]);
};