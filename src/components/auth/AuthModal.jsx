import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import { closeAuthModal, openAuthModal, addToast } from "../../redux/uiSlice";
import { login, register, googleLogin, completeProfile, clearAuthError } from "../../redux/authSlice";
import { authApi } from "../../api/authApi";
import { button, cx, formError, formSuccess, input, label } from "../../utils/ui";

const GOOGLE_ENABLED = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;

// URL-də ?ref=INT-AB12CD varsa referal kodu avtomatik doldur
const refFromUrl = () => new URLSearchParams(window.location.search).get("ref") || "";

const checkboxRow = "my-3.5 flex items-start gap-3 text-sm sm:text-[15px]";
const checkbox = "mt-0.5 h-5 w-5 shrink-0 accent-accent";
const docLink = "text-accent-2 underline";

function Divider() {
  return (
    <div className="my-5 flex items-center gap-3.5 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      və ya sürətli giriş
    </div>
  );
}

function GoogleButton() {
  const dispatch = useDispatch();
  if (!GOOGLE_ENABLED) return null;

  const onSuccess = async ({ credential }) => {
    const res = await dispatch(googleLogin(credential));
    if (res.meta.requestStatus !== "fulfilled") return;
    if (res.payload.needsProfile) dispatch(openAuthModal("completeProfile"));
    else dispatch(closeAuthModal());
  };

  return (
    <>
      <Divider />
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={onSuccess}
          onError={() => dispatch(addToast("Google girişi alınmadı", "error"))}
          theme="filled_black"
          size="large"
          text="continue_with"
          shape="pill"
        />
      </div>
    </>
  );
}

function Field({ title, children, right }) {
  return (
    <div className="mb-4">
      {right ? (
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className={cx(label, "mb-0")}>{title}</label>
          {right}
        </div>
      ) : (
        <label className={label}>{title}</label>
      )}
      {children}
    </div>
  );
}

function Terms({ form, set, full = true }) {
  return (
    <>
      <label className={checkboxRow}>
        <input type="checkbox" className={checkbox} checked={form.acceptTerms} onChange={set("acceptTerms")} />
        <span>
          <a href="/legal/user-agreement" target="_blank" rel="noreferrer" className={docLink}>İstifadəçi Razılaşmasını</a> və{" "}
          <a href="/legal/privacy-policy" target="_blank" rel="noreferrer" className={docLink}>Məxfilik Siyasətini</a>
          {full ? " (Brendex Group MMC)" : ""} oxudum və qəbul edirəm.
        </span>
      </label>
      <label className={checkboxRow}>
        <input type="checkbox" className={checkbox} checked={form.confirmAge} onChange={set("confirmAge")} />
        <span>
          18 yaşımın tamam olduğunu{full ? " və platformanın bilik/bacarıq əsaslı yarış qaydalarını" : ""} təsdiq edirəm.
        </span>
      </label>
    </>
  );
}

function LoginForm() {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const res = await dispatch(login(form));
    if (res.meta.requestStatus === "fulfilled") dispatch(closeAuthModal());
  };

  return (
    <form onSubmit={submit}>
      <Field title="E-poçt ünvanı">
        <input className={input} type="email" placeholder="ad@numune.az" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      </Field>
      <Field
        title="Şifrə"
        right={
          <button type="button" className="text-sm text-accent-2 sm:text-[15px]" onClick={() => dispatch(openAuthModal("forgot"))}>
            Şifrəni unutmusunuz?
          </button>
        }
      >
        <div className="relative">
          <input
            className={cx(input, "pr-20")}
            type={showPass ? "text" : "password"}
            placeholder="••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button type="button" className="absolute top-1/2 right-4 -translate-y-1/2 text-sm text-soft" onClick={() => setShowPass(!showPass)}>
            {showPass ? "Gizlət" : "Göstər"}
          </button>
        </div>
      </Field>
      <button className={button("primary", "lg", "mt-1 w-full")} disabled={loading}>
        {loading ? "Gözləyin..." : "Hesaba Daxil Ol"}
      </button>
      <GoogleButton />
    </form>
  );
}

function RegisterForm() {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "+994",
    password: "",
    confirmPassword: "",
    referralCode: refFromUrl(),
    acceptTerms: false,
    confirmAge: false,
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const res = await dispatch(register({ ...form, referralCode: form.referralCode.trim() || undefined }));
    if (res.meta.requestStatus === "fulfilled") {
      dispatch(closeAuthModal());
      dispatch(addToast("Qeydiyyat tamamlandı. Xoş gəldiniz!", "success"));
    }
  };

  return (
    <form onSubmit={submit}>
      <Field title="Ad və Soyad">
        <input className={input} placeholder="Məs: Murad Əliyev" value={form.fullName} onChange={set("fullName")} required />
      </Field>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field title="E-poçt ünvanı">
          <input className={input} type="email" placeholder="ad@numune.az" value={form.email} onChange={set("email")} required />
        </Field>
        <Field title="Mobil Nömrə">
          <input className={input} type="tel" value={form.phone} onChange={set("phone")} required />
        </Field>
        <Field title="Şifrə (min. 6 simvol)">
          <input className={input} type="password" minLength={6} placeholder="••••••" value={form.password} onChange={set("password")} required />
        </Field>
        <Field title="Şifrə Təkrarı">
          <input className={input} type="password" minLength={6} placeholder="••••••" value={form.confirmPassword} onChange={set("confirmPassword")} required />
        </Field>
      </div>
      <Field title="Dəvət (Referal) Kodu — istəyə bağlı">
        <input className={cx(input, "font-mono tracking-wider")} placeholder="MƏS: INT-AB12CD" value={form.referralCode} onChange={set("referralCode")} />
      </Field>

      <Terms form={form} set={set} />

      <button className={button("primary", "lg", "mt-2 w-full")} disabled={loading}>
        {loading ? "Gözləyin..." : "Qeydiyyatı Tamamla"}
      </button>
      <GoogleButton />
    </form>
  );
}

function ForgotForm() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ loading: false, message: null, error: null });

  const submit = async (e) => {
    e.preventDefault();
    setState({ loading: true, message: null, error: null });
    try {
      const r = await authApi.forgotPassword(email);
      setState({ loading: false, message: r.message, error: null });
    } catch (err) {
      setState({ loading: false, message: null, error: err.message });
    }
  };

  return (
    <form onSubmit={submit}>
      {state.message && <div className={formSuccess}>{state.message}</div>}
      {state.error && <div className={formError}>{state.error}</div>}
      <p className="mb-4 text-muted">
        E-poçt ünvanınızı yazın — şifrəni yeniləmək üçün link göndərəcəyik (15 dəqiqə etibarlıdır).
      </p>
      <Field title="E-poçt ünvanı">
        <input className={input} type="email" placeholder="ad@numune.az" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <button className={button("primary", "lg", "w-full")} disabled={state.loading}>
        {state.loading ? "Göndərilir..." : "Link Göndər"}
      </button>
      <div className="mt-5 text-center">
        <button type="button" className="text-accent-2" onClick={() => dispatch(openAuthModal("login"))}>
          ← Girişə qayıt
        </button>
      </div>
    </form>
  );
}

// Google ilə girəndən sonra: telefon + 18+ təsdiqi
function CompleteProfileForm() {
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ phone: "+994", referralCode: refFromUrl(), acceptTerms: false, confirmAge: false });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const res = await dispatch(completeProfile({ ...form, referralCode: form.referralCode.trim() || undefined }));
    if (res.meta.requestStatus === "fulfilled") {
      dispatch(closeAuthModal());
      dispatch(addToast("Profil tamamlandı", "success"));
    }
  };

  return (
    <form onSubmit={submit}>
      <p className="mb-4 text-muted">Yarışlara qoşulmaq üçün mobil nömrənizi və 18 yaş təsdiqini tamamlayın.</p>
      <Field title="Mobil Nömrə">
        <input className={input} type="tel" value={form.phone} onChange={set("phone")} required />
      </Field>
      <Field title="Dəvət (Referal) Kodu — istəyə bağlı">
        <input className={cx(input, "font-mono tracking-wider")} placeholder="MƏS: INT-AB12CD" value={form.referralCode} onChange={set("referralCode")} />
      </Field>
      <Terms form={form} set={set} full={false} />
      <button className={button("primary", "lg", "mt-2 w-full")} disabled={loading}>
        {loading ? "Gözləyin..." : "Profili Tamamla"}
      </button>
    </form>
  );
}

const TITLES = {
  login: "Hesaba Daxil Ol",
  register: "Yeni Hesab Yarat",
  forgot: "Şifrənin Bərpası",
  completeProfile: "Profili Tamamla",
};

export default function AuthModal() {
  const dispatch = useDispatch();
  const mode = useSelector((s) => s.ui.authModal);
  const error = useSelector((s) => s.auth.error);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [mode, dispatch]);

  // Esc ilə bağla + arxa fon sürüşməsin
  useEffect(() => {
    if (!mode) return undefined;
    const onKey = (e) => e.key === "Escape" && dispatch(closeAuthModal());
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mode, dispatch]);

  if (!mode) return null;

  const tabClass = (active) =>
    cx("rounded-xl px-3 py-3 text-base font-semibold sm:text-[17px]", active ? "bg-accent text-[#1b1203]" : "text-white");

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#040810]/80 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(e) => e.target === e.currentTarget && dispatch(closeAuthModal())}
    >
      {/* Mobildə aşağıdan açılan panel, böyük ekranda mərkəzdə pəncərə */}
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl border border-line-2 bg-night-2 sm:max-w-[770px] sm:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:gap-4 sm:px-8 sm:py-6">
          <img src="/logo.png" alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14" />
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-bold sm:text-3xl">{TITLES[mode]}</h2>
            <div className="truncate text-xs text-muted sm:text-base">Brendex Group MMC · İntellex Oyunçu Hesabı</div>
          </div>
          <button
            onClick={() => dispatch(closeAuthModal())}
            aria-label="Bağla"
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-panel-2 text-lg sm:h-13 sm:w-13"
          >
            ✕
          </button>
        </div>

        {(mode === "login" || mode === "register") && (
          <div className="grid grid-cols-2 border-b border-line p-2">
            <button className={tabClass(mode === "login")} onClick={() => dispatch(openAuthModal("login"))}>
              Daxil Ol
            </button>
            <button className={tabClass(mode === "register")} onClick={() => dispatch(openAuthModal("register"))}>
              Qeydiyyatdan Keç
            </button>
          </div>
        )}

        <div className="px-5 py-6 sm:px-8 sm:py-8">
          {error && <div className={formError}>{error}</div>}
          {mode === "login" && <LoginForm />}
          {mode === "register" && <RegisterForm />}
          {mode === "forgot" && <ForgotForm />}
          {mode === "completeProfile" && <CompleteProfileForm />}
        </div>
      </div>
    </div>
  );
}