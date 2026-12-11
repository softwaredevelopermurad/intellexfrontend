import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { authApi } from "../../api/authApi";
import { tokenStorage } from "../../api/client";
import { fetchMe } from "../../redux/authSlice";
import { addToast } from "../../redux/uiSlice";
import { button, card, formError, input, label, page, title } from "../../utils/ui";

// /reset-password/:token — email-dəki linkdən açılır
export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const r = await authApi.resetPassword(token, form.password, form.confirmPassword);
      tokenStorage.set(r.token);
      await dispatch(fetchMe());
      dispatch(addToast("Şifrə yeniləndi", "success"));
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={page}>
      <div className="mx-auto max-w-xl">
      <h1 className={title}>Yeni Şifrə</h1>
      <form className={card} onSubmit={submit}>
        {error && <div className={formError}>{error}</div>}
        <div className="mb-4">
          <label className={label}>Yeni şifrə (min. 6 simvol)</label>
          <input className={input} type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <div className="mb-5">
          <label className={label}>Şifrə təkrarı</label>
          <input className={input} type="password" minLength={6} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
        </div>
        <button className={button("primary", "lg", "w-full")} disabled={loading}>
          {loading ? "Gözləyin..." : "Şifrəni Yenilə"}
        </button>
      </form>
      </div>
    </div>
  );
}