import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { messageApi } from "../../api/messageApi";
import { useAuth, useToast } from "../../hooks/useAuth";
import { useConversation } from "../../hooks/useChat";
import { useSocketEvent } from "../../hooks/useSocketEvent";
import { openAuthModal } from "../../redux/uiSlice";
import { timeHM } from "../../utils/format";
import { MessageInput } from "./ChannelChat";
import { button, card, cx } from "../../utils/ui";

function Conversation({ conversationId, other, meId, onBack }) {
  const { messages, send } = useConversation(conversationId);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-7">
        {/* Mobildə siyahıya qayıt */}
        <button className={button("default", "sm", "md:hidden")} onClick={onBack} aria-label="Geri">
          ←
        </button>
        <div className="min-w-0">
          <b className="block truncate">{other?.fullName}</b>
          <span className="text-sm text-muted">
            {other?.city ? `${other.city} · ` : ""}
            <span className="font-mono">{other?.rating} ELO</span>
          </span>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 sm:px-7">
        {messages.length === 0 && <div className="mt-20 text-center text-muted">İlk mesajı yazın</div>}
        {messages.map((m) => {
          const mine = String(m.sender.id) === String(meId);
          return (
            <div key={m.id} className={cx("my-2 flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cx(
                  "max-w-[85%] rounded-2xl border px-4 py-2.5 sm:max-w-[70%]",
                  mine ? "border-gold-line bg-gold-dark" : "border-line bg-panel-2"
                )}
              >
                <div className="break-words whitespace-pre-wrap">{m.text}</div>
                <div className="text-right font-mono text-xs text-muted">{timeHM(m.createdAt)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <MessageInput onSend={send} />
    </div>
  );
}

export default function PrivateChat() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const load = useCallback(() => {
    if (!user) return;
    messageApi.requests().then((r) => setRequests(r.requests)).catch(() => {});
    messageApi.conversations().then((r) => setConversations(r.conversations)).catch(() => {});
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  // Yeni istək / cavab / mesaj gələndə siyahını yenilə
  useSocketEvent("dm:request", load);
  useSocketEvent("dm:requestAnswered", load);
  useSocketEvent("dm:message", (m) => {
    setConversations((list) =>
      list
        .map((c) => (String(c._id) === String(m.conversation) ? { ...c, lastMessageText: m.text, lastMessageAt: m.createdAt } : c))
        .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0))
    );
  });

  const respond = async (id, accept) => {
    try {
      await messageApi.respond(id, accept);
      toast(accept ? "İstək qəbul edildi" : "İstək rədd edildi", accept ? "success" : "info");
      load();
      if (accept) setActiveId(id);
    } catch (e) {
      toast(e.message, "error");
    }
  };

  if (!user) {
    return (
      <div className={cx(card, "px-6 py-16 text-center sm:py-24")}>
        <div className="text-5xl text-accent-2">👤✓</div>
        <h3 className="my-3.5 text-xl font-bold sm:text-2xl">Şəxsi mesajlaşma üçün giriş tələb olunur</h3>
        <p className="mx-auto mb-7 max-w-2xl text-muted sm:text-lg">
          Qeydiyyatlı iştirakçılara şəxsi söhbət istəyi göndərmək, gələn istəkləri qəbul etmək və təkbətək mesajlaşmaq
          üçün hesabınıza daxil olun.
        </p>
        <button className={button("primary", "lg", "w-full sm:w-auto")} onClick={() => dispatch(openAuthModal("login"))}>
          Daxil ol / Qeydiyyat
        </button>
      </div>
    );
  }

  const other = (c) => c.participants.find((p) => String(p._id) !== String(user.id));
  const active = conversations.find((c) => String(c._id) === String(activeId));

  return (
    <div className={cx(card, "grid h-[calc(100vh-220px)] min-h-[520px] overflow-hidden p-0 sm:p-0 md:grid-cols-[300px_1fr] lg:h-[640px] lg:grid-cols-[340px_1fr]")}>
      {/* Siyahı: mobildə söhbət açıq olanda gizlənir */}
      <div className={cx("min-h-0 overflow-y-auto border-line md:block md:border-r", active ? "hidden" : "block")}>
        {requests.length > 0 && (
          <div className="border-b border-line">
            <div className="px-5 pt-4 pb-1.5 font-bold text-accent-2">Gələn istəklər ({requests.length})</div>
            {requests.map((r) => (
              <div key={r._id} className="px-5 py-2.5">
                <div className="truncate">
                  <b>{r.requestedBy.fullName}</b> <span className="font-mono text-xs text-muted">{r.requestedBy.rating} ELO</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <button className={button("green", "sm")} onClick={() => respond(r._id, true)}>Qəbul et</button>
                  <button className={button("default", "sm")} onClick={() => respond(r._id, false)}>Rədd et</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="px-5 pt-4 pb-1.5 font-bold text-muted">Söhbətlər</div>
        {conversations.length === 0 && (
          <div className="px-5 py-2 text-sm text-muted">Hələ söhbət yoxdur. Ümumi kanalda oyunçuya "Şəxsi istək at" göndərin.</div>
        )}
        {conversations.map((c) => {
          const o = other(c);
          return (
            <button
              key={c._id}
              onClick={() => setActiveId(c._id)}
              className={cx(
                "block w-full border-b border-line px-5 py-4 text-left",
                String(c._id) === String(activeId) ? "bg-gold-dark" : "hover:bg-panel"
              )}
            >
              <b className="block truncate">{o?.fullName}</b>
              <div className="truncate text-sm text-muted">{c.lastMessageText || "Söhbətə başlayın"}</div>
            </button>
          );
        })}
      </div>

      {active ? (
        <Conversation key={active._id} conversationId={active._id} other={other(active)} meId={user.id} onBack={() => setActiveId(null)} />
      ) : (
        <div className="hidden items-center justify-center text-muted md:flex">Söhbət seçin</div>
      )}
    </div>
  );
}