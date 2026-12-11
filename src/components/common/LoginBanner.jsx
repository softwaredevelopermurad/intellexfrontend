import { useDispatch } from "react-redux";
import { openAuthModal } from "../../redux/uiSlice";
import { banner, button } from "../../utils/ui";

// "Canlı Rəqabətə Başlamaq Üçün Hesabınıza Daxil Olun"
export default function LoginBanner({ title, text }) {
  const dispatch = useDispatch();
  return (
    <div className={banner}>
      <div>
        <h3 className="mb-1.5 font-serif text-xl font-bold text-accent-2 sm:text-2xl lg:text-[28px]">{title}</h3>
        <p className="text-sm sm:text-base">{text}</p>
      </div>
      <button className={button("primary", "md", "w-full lg:w-auto")} onClick={() => dispatch(openAuthModal("login"))}>
        Daxil Ol / Qeydiyyat
      </button>
    </div>
  );
}