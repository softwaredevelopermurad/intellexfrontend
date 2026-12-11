import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { roomApi } from "../../api/roomApi";
import { useAuth, useToast } from "../../hooks/useAuth";
import { useCategories } from "../../hooks/useCategories";
import { useSocketEvent } from "../../hooks/useSocketEvent";
import { getSocket } from "../../utils/socket";
import { ROOM_FORMATS, ROOM_ENTRY_FEES } from "../../utils/constants";
import { copyText, feeLabel, num, roomLink } from "../../utils/format";
import CategoryPicker from "../common/CategoryPicker";
import LoginBanner from "../common/LoginBanner";
import {
  button, card, cardSm, choice, cx, emptyBox, eyebrowGreen, h2, input, lead, page, title,
} from "../../utils/ui";

function CreateRoomForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const { requireAuth } = useAuth();
  const { categories, nameOf } = useCategories();

  const [format, setFormat] = useState("1v1");
  const [visibility, setVisibility] = useState("public");
  const [entryFee, setEntryFee] = useState(0);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(false);

  const selectedCount = categories.find((c) => c.slug === category)?.questionCount || 0;

  const create = async () => {
    if (!requireAuth()) return;
    setLoading(true);
    try {
      const r = await roomApi.create({ format, visibility, entryFee, category });
      const copied = await copyText(roomLink(r.room.code));
      toast(copied ? "Otaq yaradıldı, link kopyalandı" : "Otaq yaradıldı", "success");
      navigate(`/rooms/${r.room.code}`);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={card}>
      <h2 className={h2}>Yeni Canlı Duel Otağı Yarat</h2>
      <p className="text-muted">Formatı, giriş məbləğini və 10 elm kateqoriyasından birini seçin.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <div className="mb-3 text-muted">Rəqib Formatı</div>
          <div className="flex flex-wrap gap-2.5">
            {ROOM_FORMATS.map((f) => (
              <button key={f.key} onClick={() => setFormat(f.key)} className={button(format === f.key ? "primary" : "default")}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-3 text-muted">Otaq Görünürlüyü</div>
          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => setVisibility("public")} className={button(visibility === "public" ? "outlineGreen" : "default")}>
              🌐 Açıq (Hamıya)
            </button>
            <button onClick={() => setVisibility("private")} className={button(visibility === "private" ? "outlineGreen" : "default")}>
              🔒 Yalnız Linklə
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted">Giriş Məbləği</span>
        <span className="font-mono text-sm font-bold text-green">
          {entryFee === 0 ? "Pulsuz Dostluq Qarşılaşması" : "Mükafatlı Duel"}
        </span>
      </div>
      <div className="mb-7 grid grid-cols-4 gap-2 sm:gap-3">
        {ROOM_ENTRY_FEES.map((f) => (
          <button
            key={f}
            onClick={() => setEntryFee(f)}
            className={cx(choice(entryFee === f, "green"), "px-2 text-center font-mono text-base font-semibold sm:text-lg")}
          >
            {feeLabel(f)}
          </button>
        ))}
      </div>

      <CategoryPicker compact value={category} onChange={setCategory} title="Canlı Duel Kateqoriyası (10 Elm Sahəsi)" />

      <div className="mt-7 flex flex-col gap-4 border-t border-line pt-6 xl:flex-row xl:items-center xl:justify-between">
        <span>
          Seçim: <b className="text-accent-2">{nameOf(category)}</b> ·{" "}
          <span className="font-mono">{num(selectedCount)} sual bazası</span>
        </span>
        <button className={button("primary", "lg", "w-full xl:w-auto")} onClick={create} disabled={loading}>
          + {loading ? "Yaradılır..." : "Canlı Otaq Yarat və Link Al"}
        </button>
      </div>
    </div>
  );
}

function OpenRooms() {
  const navigate = useNavigate();
  const toast = useToast();
  const { requireAuth } = useAuth();
  const { nameOf } = useCategories();
  const [rooms, setRooms] = useState([]);

  const load = useCallback(() => {
    roomApi.listOpen().then((r) => setRooms(r.rooms)).catch(() => {});
  }, []);

  // Lobbiyə abunə — yeni otaq yarananda siyahı yenilənir
  useEffect(() => {
    load();
    const socket = getSocket();
    const sub = () => socket.emit("lobby:subscribe");
    sub();
    socket.on("connect", sub);
    return () => {
      socket.off("connect", sub);
      socket.emit("lobby:unsubscribe");
    };
  }, [load]);

  useSocketEvent("lobby:update", load);

  const join = async (code) => {
    if (!requireAuth()) return;
    try {
      await roomApi.join(code);
      navigate(`/rooms/${code}`);
    } catch (e) {
      toast(e.message, "error");
      load();
    }
  };

  return (
    <div className={cx(card, "flex flex-col lg:min-h-[600px]")}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={h2}>Açıq Canlı Otaqlar</h2>
        <span className="shrink-0 font-mono text-sm font-bold text-green">{rooms.length} aktiv otaq</span>
      </div>
      <p className="text-muted">Platformaya daxil olan digər real oyunçuların gözləmə otaqlarına qoşulun.</p>

      <div className="mt-4 flex-1">
        {rooms.length === 0 ? (
          <div className={emptyBox}>
            <b className="mb-1.5 block text-lg">Hazırda gözləyən açıq otaq yoxdur</b>
            <span className="text-sm text-muted">
              Öz canlı otağınızı yaradın — digər oyunçular buradan qoşulacaq.
            </span>
          </div>
        ) : (
          <div className={cx(cardSm, "p-0 sm:p-0")}>
            {rooms.map((r) => (
              <div key={r.code} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-4 last:border-b-0 sm:px-5">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">
                    {r.format} · {nameOf(r.category)}
                  </div>
                  <div className="truncate font-mono text-xs text-muted">
                    #{r.code} · {r.players.length}/{r.maxPlayers} oyunçu · {r.players[0]?.fullName}
                  </div>
                </div>
                <span className="font-mono text-green">{feeLabel(r.entryFee)}</span>
                <button className={button("primary", "sm")} onClick={() => join(r.code)}>
                  Qoşul
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={cx(cardSm, "mt-6 text-sm text-muted")}>
        Canlı otaq başladıqdan sonra bütün iştirakçılar eyni sual ardıcıllığı ilə real vaxtda yarışır. Mükafatlı dueldə
        fond qalibin balansına köçürülür.
      </div>
    </div>
  );
}

// /live və /duels — "Canlı İnsanlarla Duel Otaqları"
export default function RoomsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, requireAuth } = useAuth();
  const [code, setCode] = useState("");

  const joinByCode = async (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c || !requireAuth()) return;
    try {
      await roomApi.join(c);
      navigate(`/rooms/${c}`);
    } catch (err) {
      toast(err.message, "error");
    }
  };

  return (
    <div className={page}>
      <div className="mb-8 flex flex-col gap-6 sm:mb-10 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className={eyebrowGreen}>Real Vaxtlı Canlı Rəqabət · Dostlar və Onlayn Oyunçular</div>
          <h1 className={title}>Canlı İnsanlarla Duel Otaqları</h1>
          <p className={cx(lead, "mb-0 max-w-4xl")}>
            10 elm kateqoriyasından istədiyinizi seçib canlı otaq yaradın, linki dostunuza göndərin və ya açıq otaqlarda
            sayta daxil olan digər real insanlarla eyni anda rəqabətə girin.
          </p>
        </div>
        <form className="flex w-full gap-2.5 sm:w-auto" onSubmit={joinByCode}>
          <input
            className={cx(input, "min-w-0 flex-1 font-mono tracking-widest uppercase sm:w-64 sm:flex-none")}
            placeholder="# OTAQ KODU"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <button className={button("green")}>Kodla Qoşul</button>
        </form>
      </div>

      {!user && (
        <LoginBanner
          title="Canlı Rəqabətə Başlamaq Üçün Hesabınıza Daxil Olun"
          text="Real vaxtlı otaq yaratmaq, açıq otaqlara qoşulmaq və dostlarınıza dəvət linki göndərmək üçün daxil olun."
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <CreateRoomForm />
        <OpenRooms />
      </div>
    </div>
  );
}