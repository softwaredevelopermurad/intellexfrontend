import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAuth } from "../../hooks/useAuth";
import { openAuthModal } from "../../redux/uiSlice";
import { logout } from "../../redux/authSlice";
import { NAV_ITEMS } from "../../utils/constants";
import { money } from "../../utils/format";
import { button, container, cx } from "../../utils/ui";

export default function Header() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Səhifə dəyişəndə mobil menyunu bağla
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Mobil menyu açıqkən arxa fon sürüşməsin
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navClass = ({ isActive }) =>
    cx(
      "whitespace-nowrap border-b-[3px] py-8 text-[15px] font-medium transition-colors xl:text-base 2xl:text-[17px]",
      isActive ? "border-accent text-accent-2" : "border-transparent text-[#d5dbe8] hover:text-white"
    );

  const mobileNavClass = ({ isActive }) =>
    cx(
      "block rounded-xl px-4 py-3.5 text-lg font-medium",
      isActive ? "bg-gold-dark text-accent-2" : "text-[#d5dbe8] hover:bg-panel"
    );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-night/90 backdrop-blur-md">
        <div className={cx(container, "flex h-16 items-center gap-4 lg:h-20 xl:h-24")}>
          <Link to="/" className="flex shrink-0 items-center gap-3 font-serif text-2xl font-extrabold lg:text-3xl">
            <img src="/logo.png" alt="İntellex" className="h-10 w-10 rounded-xl bg-panel object-cover lg:h-12 lg:w-12" />
            İntellex
          </Link>

          {/* Böyük ekran menyusu */}
          <nav className="no-scrollbar mx-auto hidden gap-4 overflow-x-auto lg:flex xl:gap-5 2xl:gap-6">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            {user ? (
              <>
                <Link
                  to="/wallet"
                  title="Balans"
                  className="rounded-xl border border-[#1a6b5d] bg-green-dark px-3 py-2 font-mono text-sm text-green sm:px-4"
                >
                  {money(user.balance)}
                </Link>
                <button className={button("default", "sm", "hidden sm:inline-flex")} onClick={() => dispatch(logout())}>
                  Çıxış
                </button>
              </>
            ) : (
              <button className={button("primary", "sm", "sm:px-5 sm:py-3 sm:text-base")} onClick={() => dispatch(openAuthModal("login"))}>
                Daxil ol
              </button>
            )}

            {/* Hamburger — yalnız mobil/planşet */}
            <button
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-2 bg-panel-2 text-xl lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menyu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>

      {/* Mobil menyu */}
      {menuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-night/98 p-4 backdrop-blur-md lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={mobileNavClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-line pt-6">
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="text-soft">
                  {user.fullName} · <span className="font-mono">{user.rating} ELO</span>
                </div>
                <button className={button("default", "md", "w-full")} onClick={() => dispatch(logout())}>
                  Hesabdan çıx
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button className={button("primary")} onClick={() => dispatch(openAuthModal("login"))}>
                  Daxil ol
                </button>
                <button className={button()} onClick={() => dispatch(openAuthModal("register"))}>
                  Qeydiyyat
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alt zolaq */}
      <div className="border-b border-line bg-night-2">
        <div className={cx(container, "flex min-h-12 items-center justify-between gap-4 py-2 text-sm text-soft sm:text-[15px]")}>
          <span className="truncate">
            Brendex Group MMC · 18+ <span className="hidden sm:inline">Bilik və bacarıq əsaslı yarış platforması</span>
          </span>
          {user ? (
            <span className="hidden shrink-0 sm:inline">
              {user.fullName} · <span className="font-mono">{user.rating} ELO</span>
            </span>
          ) : (
            <span className="hidden shrink-0 gap-6 sm:flex">
              <button className="text-accent-2" onClick={() => dispatch(openAuthModal("login"))}>
                Daxil ol
              </button>
              <button className="text-white" onClick={() => dispatch(openAuthModal("register"))}>
                Qeydiyyatdan keç
              </button>
            </span>
          )}
        </div>
      </div>
    </>
  );
}