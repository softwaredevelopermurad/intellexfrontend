import { Link } from "react-router-dom";
import { container, cx } from "../../utils/ui";

const LINKS = [
  { to: "/legal/user-agreement", label: "İstifadəçi Razılaşması" },
  { to: "/legal/privacy-policy", label: "Məxfilik Siyasəti" },
  { to: "/legal/kyc-rules", label: "KYC Qaydaları" },
  { to: "/company", label: "Brendex Group MMC" },
];

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line">
      <div className={cx(container, "flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:justify-between")}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link to="/" className="flex items-center gap-3 font-serif text-xl font-extrabold">
            <img src="/logo.png" alt="" className="h-9 w-9 rounded-lg object-cover" />
            İntellex
          </Link>
          <span className="text-sm text-soft sm:text-base">
            <span className="hidden sm:inline">· </span>© {new Date().getFullYear()} Brendex Group MMC çətiri altında bilik və
            bacarıq əsaslı platforma (18+)
          </span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft sm:text-base">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}