import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { walletApi } from "../../api/walletApi";
import { fetchMe } from "../../redux/authSlice";
import { useAuth, useToast } from "../../hooks/useAuth";
import { KYC_LABELS, TRANSACTION_LABELS } from "../../utils/constants";
import { dateShort, money, timeHM } from "../../utils/format";
import LoginBanner from "../common/LoginBanner";
import Spinner from "../common/Spinner";
import { button, card, cx, eyebrow, h2, input, label, page, tableWrap, td, th, title } from "../../utils/ui";

const STATUS_LABELS = { pending: "Gözləyir", rejected: "Rədd edildi", completed: "Tamamlandı" };

function Row({ name, children }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
      <span className="text-muted">{name}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

// /wallet — balans, əməliyyatlar, pul çıxarışı
export default function WalletPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => walletApi.get().then(setData).catch(() => {}), []);
  const userId = user?.id;

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  if (!user) {
    return (
      <div className={page}>
        <LoginBanner title="Balansınızı Görmək Üçün Daxil Olun" text="Əməliyyat tarixçəsi və pul çıxarışı yalnız hesab sahibinə görünür." />
      </div>
    );
  }
  if (!data) return <Spinner />;

  const withdraw = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await walletApi.withdraw(Number(amount));
      toast("Çıxarış sorğusu qəbul edildi", "success");
      setAmount("");
      dispatch(fetchMe());
      load();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const verified = data.kycStatus === "verified";

  return (
    <div className={page}>
      <div className={eyebrow}>Şəxsi Hesab</div>
      <h1 className={title}>Balans və Əməliyyatlar</h1>

      <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.4fr] lg:gap-9">
        <div className="flex flex-col gap-6">
          <div className={card}>
            <div className="text-muted">Cari balans</div>
            <div className="mb-3 font-mono text-4xl font-bold text-green sm:text-5xl">{money(data.balance)}</div>
            <Row name="Ümumi qazanc"><span className="font-mono text-green">{money(data.totalEarnings)}</span></Row>
            <Row name="KYC statusu"><span className={verified ? "text-green" : "text-accent-2"}>{KYC_LABELS[data.kycStatus]}</span></Row>
            <Row name="Referal kodunuz"><span className="font-mono text-accent-2">{user.referralCode}</span></Row>
          </div>

          <form className={card} onSubmit={withdraw}>
            <h2 className={cx(h2, "text-xl sm:text-2xl")}>Pul Çıxarışı</h2>
            {!verified && (
              <p className="mb-4 text-sm text-muted">Mükafat çıxarışı üçün Yaş və Şəxsiyyət Təsdiqi (KYC) tamamlanmalıdır.</p>
            )}
            <label className={label}>Məbləğ (₼, minimum 5)</label>
            <input
              className={cx(input, "mb-4 font-mono")}
              type="number"
              min="5"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <button className={button("primary", "md", "w-full")} disabled={busy || !verified}>
              Çıxarış Sorğusu Göndər
            </button>
          </form>
        </div>

        <div className={tableWrap}>
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                <th className={th}>Tarix</th>
                <th className={th}>Əməliyyat</th>
                <th className={th}>Status</th>
                <th className={cx(th, "text-right")}>Məbləğ</th>
              </tr>
            </thead>
            <tbody>
              {data.transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-muted">Hələ əməliyyat yoxdur</td>
                </tr>
              ) : (
                data.transactions.map((t) => (
                  <tr key={t._id} className="[&:last-child>td]:border-b-0">
                    <td className={cx(td, "font-mono text-xs whitespace-nowrap sm:text-sm")}>
                      {dateShort(t.createdAt)} {timeHM(t.createdAt)}
                    </td>
                    <td className={td}>
                      {TRANSACTION_LABELS[t.type]}
                      {t.note && <div className="text-xs text-muted sm:text-sm">{t.note}</div>}
                    </td>
                    <td className={cx(td, "text-sm")}>{STATUS_LABELS[t.status]}</td>
                    <td className={cx(td, "text-right font-mono whitespace-nowrap", t.direction === "credit" ? "text-green" : "text-red")}>
                      {t.direction === "credit" ? "+" : "−"}
                      {money(t.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}