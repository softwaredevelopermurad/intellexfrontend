import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openAuthModal } from "../../redux/uiSlice";
import { authApi } from "../../api/authApi";
import { button, cx } from "../../utils/ui";

const KEY = "intellex_onboarding_seen";

// Tanıtım kartının şəkli — Cloudinary-dən (public qovluğuna ehtiyac yoxdur)
const ONBOARDING_IMAGE =
  "https://res.cloudinary.com/dwdvr0oxa/image/upload/v1797087571/Screenshot_20261208_223157_ad7d5607_t5lsvw.jpg";

const SLIDES = [
  {
    title: "01. Bilik Sənin Gücündür",
    text: "Məntiq, sürət və dəqiqliklə fərq yarat — intellektual bilik turnirlərinin rəsmi rəqəmsal arenasına xoş gəldin.",
    button: "Davam Et (1/3)",
    hint: "Növbəti addım üçün ekrana və ya düyməyə toxunun",
  },
  {
    title: "02. Hər Saniyə Dəyərlidir",
    text: "1v1, 1v2, 1v3 duellər, 5 mərhələli intellektual marafon və müntəzəm bilik turnirləri səni gözləyir.",
    button: "Davam Et (2/3)",
    hint: "Növbəti addım üçün ekrana və ya düyməyə toxunun",
  },
  {
    title: "03. Çempionlar Arenasına Başla",
    text: "«Brendex Group» MMC təminatı ilə şəffaf Xal və Reytinq Sistemi — dostlarını dəvət et və yarışa dərhal başla.",
    button: "Arenanı Aç (3/3)",
    hint: "Platformaya daxil olmaq üçün son dəfə klikləyin",
  },
];

// Kartın arxasındakı dairələr hər addımda bir az böyüyür
const RING_SCALE = ["scale-100", "scale-[1.05]", "scale-[1.1]"];

// Şəkil kartı: qızılı çərçivə + içində Cloudinary şəkli + arxada dairələr
function ImageCard({ step }) {
  return (
    <div className="relative flex items-center justify-center">
      {/* Xarici nöqtəli (yaşıl) dairə */}
      <span
        className={cx(
          "pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[132%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-green/20 transition-transform duration-700",
          RING_SCALE[step]
        )}
      />
      {/* Daxili qızılı dairə */}
      <span
        className={cx(
          "pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-line/50 transition-transform duration-700",
          RING_SCALE[step]
        )}
      />

      <div className="relative w-48 rounded-3xl border border-gold-line bg-[#0b1324] p-2.5 shadow-2xl shadow-black/60 sm:w-64 sm:p-3 lg:w-[336px]">
        <div className="relative aspect-[449/522] overflow-hidden rounded-2xl bg-[#081a33]">
          <img
            src={ONBOARDING_IMAGE}
            alt="İntellex — Bilik və bacarıq platforması"
            onError={(e) => {
              // Cloudinary açılmasa — logo
              if (!e.currentTarget.src.endsWith("/logo.png")) {
                e.currentTarget.src = "/logo.png";
                e.currentTarget.style.objectFit = "contain";
              }
            }}
            className="h-full w-full object-cover"
          />
          {/* Aşağıda qaranlıq keçid (dizayndakı kimi) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060c18] to-transparent" />
        </div>
      </div>
    </div>
  );
}

// İlk girişdə göstərilən 3 addımlı tanıtım
export default function Onboarding() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [visible, setVisible] = useState(() => !localStorage.getItem(KEY));
  const [step, setStep] = useState(0);

  if (!visible) return null;

  const finish = () => {
    localStorage.setItem(KEY, "1");
    setVisible(false);
    if (user) authApi.completeOnboarding().catch(() => {});
    else dispatch(openAuthModal("register"));
  };

  const next = () => (step < SLIDES.length - 1 ? setStep(step + 1) : finish());
  const slide = SLIDES[step];

  return (
    <div
      onClick={next}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-x-hidden overflow-y-auto bg-[radial-gradient(900px_500px_at_50%_30%,#13213d,var(--color-night))] px-5 py-16 text-center"
    >
      <button
        className={button("default", "sm", "absolute top-4 right-4 z-10 sm:top-8 sm:right-8 sm:px-5 sm:py-3 sm:text-base")}
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Keç →
      </button>

      <div className="relative z-10 mb-6 flex gap-2.5 sm:mb-9 sm:gap-3">
        {SLIDES.map((_, i) => (
          <span key={i} className={cx("h-1.5 w-14 rounded-full transition-colors sm:w-22", i <= step ? "bg-accent-2" : "bg-[#3b4458]")} />
        ))}
      </div>

      <ImageCard step={step} />

      <h1 className="relative mt-8 mb-3 font-serif text-3xl font-bold sm:mt-10 sm:text-4xl lg:text-5xl">{slide.title}</h1>
      <p className="relative mb-8 max-w-2xl text-base text-soft sm:text-lg lg:text-xl">{slide.text}</p>

      <button
        className={button("primary", "lg", "relative w-full max-w-xs sm:w-auto")}
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
      >
        {slide.button} →
      </button>
      <p className="relative mt-6 text-sm text-muted">{slide.hint}</p>
    </div>
  );
}