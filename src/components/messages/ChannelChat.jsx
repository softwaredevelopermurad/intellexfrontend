import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { messageApi } from "../../api/messageApi";
import { useChannelChat } from "../../hooks/useChat";
import { useAuth, useToast } from "../../hooks/useAuth";
import { openAuthModal } from "../../redux/uiSlice";
import { timeHM } from "../../utils/format";
import Spinner from "../common/Spinner";
import { button, card, cx, input, tab } from "../../utils/ui";

// Mesaj yazma sahəsi (Enter — göndər, Shift+Enter — yeni sətir).
// PrivateChat.jsx də bunu buradan götürür
export function MessageInput({ onSend, placeholder = "Mesajınızı yazın..." }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSend(t);
      setText("");
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border-t border-line px-4 py-4 sm:px-7 sm:py-5">
      {error && <div className="mb-2 text-sm text-red">{error}</div>}
      <div className="flex gap-2.5">
        <textarea
          rows={1}
          maxLength={1000}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          className={cx(input, "min-w-0 flex-1 resize-none py-3")}
        />
        <button className={button("primary")} onClick={send} disabled={sending || !text.trim()}>
          Göndər
        </button>
      </div>
    </div>
  );
}

const CHANNELS = [
  { key: "general", name: "Ümumi Söhbət", hint: "Bütün iştirakçılar üçün açıq arena söhbəti" },
  { key: "tournament", name: "Turnir Müzakirəsi", hint: "Turnirlər, nəticələr və cədvəllər haqqında" },
  { key: "strategy", name: "Bilik & Strategiya", hint: "Sual mövzuları, taktika və təcrübə mübadiləsi" },
];

export default function ChannelChat() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const [channel, setChannel] = useState("general");
  const { messages, loading, send } = useChannelChat(channel);
  const listRef = useRef(null);

  // Yeni mesaj gələndə aşağı sürüşdür
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  const sendRequest = async (userId) => {
    try {
      const r = await messageApi.sendRequest(userId);
      toast(
        r.conversation.status === "accepted" ? "Söhbət açıqdır — Şəxsi Mesajlaşma bölməsinə keçin" : "Şəxsi istək göndərildi",
        "success"
      );
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const remove = async (id) => {
    try {
      await messageApi.remove(id);
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const current = CHANNELS.find((c) => c.key === channel);

  return (
    <div className={cx(card, "flex h-[calc(100vh-220px)] min-h-[520px] flex-col p-0 sm:p-0 lg:h-[680px]")}>
      <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:px-7 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {CHANNELS.map((c) => (
            <button key={c.key} className={tab(channel === c.key)} onClick={() => setChannel(c.key)}>
              {c.name}
            </button>
          ))}
        </div>
        <span className="hidden text-sm text-muted sm:block">{current.hint}</span>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-5 sm:px-7">
        {loading ? (
          <Spinner />
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-2 text-4xl">💬</div>
            <div className="text-lg font-bold">Bu kanalda hələ mesaj yoxdur</div>
            <div className="text-sm text-muted">Ümumi müzakirəyə başlamaq üçün aşağıdakı xanadan ilk mesajı paylaşın.</div>
          </div>
        ) : (
          messages.map((m) => {
            const mine = user && String(m.sender.id) === String(user.id);
            return (
              <div key={m.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                    <b className="text-white">{m.sender.fullName}</b>
                    {m.sender.city && <span>· {m.sender.city}</span>}
                    <span className="font-mono">· {m.sender.rating} ELO</span>
                    <span className="font-mono">· {timeHM(m.createdAt)}</span>
                  </div>
                  <div className="mt-1 text-base break-words whitespace-pre-wrap sm:text-lg">{m.text}</div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {user && !mine && (
                    <button className={button("default", "sm", "text-accent-2")} onClick={() => sendRequest(m.sender.id)}>
                      👤+ Şəxsi istək at
                    </button>
                  )}
                  {(mine || user?.role === "admin") && (
                    <button className={button("ghost", "sm")} onClick={() => remove(m.id)}>
                      Sil
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {user ? (
        <MessageInput onSend={send} />
      ) : (
        <div className="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
          <span className="text-sm sm:text-base">
            Ümumi söhbətə mesaj yazmaq və digər oyunçulara şəxsi istək göndərmək üçün hesabınıza daxil olun.
          </span>
          <button className={button("primary", "md", "w-full shrink-0 sm:w-auto")} onClick={() => dispatch(openAuthModal("login"))}>
            Daxil ol və yaz
          </button>
        </div>
      )}
    </div>
  );
}