import { useCallback, useEffect, useState } from "react";
import { messageApi } from "../api/messageApi";
import { getSocket } from "../utils/socket";
import { useSocketEvent } from "./useSocketEvent";

// Mesaj siyahısına təkrarsız əlavə
const addUnique = (list, msg) => (list.some((m) => m.id === msg.id) ? list : [...list, msg]);

// Ümumi kanal: "general" | "tournament" | "strategy"
export const useChannelChat = (channel) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setMessages([]);
    messageApi
      .channelMessages(channel)
      .then((r) => alive && setMessages(r.messages))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));

    const socket = getSocket();
    const join = () => socket.emit("chat:join", { channel });
    join();
    socket.on("connect", join);
    return () => {
      alive = false;
      socket.off("connect", join);
      socket.emit("chat:leave", { channel });
    };
  }, [channel]);

  useSocketEvent("chat:message", (m) => {
    if (m.channel === channel) setMessages((list) => addUnique(list, m));
  });
  useSocketEvent("chat:deleted", ({ id }) => setMessages((list) => list.filter((m) => m.id !== id)));

  const send = useCallback(
    async (text) => {
      const r = await messageApi.sendToChannel(channel, text);
      setMessages((list) => addUnique(list, r.message));
    },
    [channel]
  );

  // Köhnə mesajları yüklə
  const loadOlder = useCallback(async () => {
    if (!messages.length) return 0;
    const r = await messageApi.channelMessages(channel, { before: messages[0].createdAt });
    setMessages((list) => [...r.messages, ...list]);
    return r.messages.length;
  }, [channel, messages]);

  return { messages, loading, error, send, loadOlder };
};

// Şəxsi söhbət
export const useConversation = (conversationId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!conversationId) return undefined;
    let alive = true;
    setLoading(true);
    messageApi
      .conversationMessages(conversationId)
      .then((r) => alive && setMessages(r.messages))
      .catch(() => alive && setMessages([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [conversationId]);

  useSocketEvent("dm:message", (m) => {
    if (String(m.conversation) === String(conversationId)) setMessages((list) => addUnique(list, m));
  });

  const send = useCallback(
    async (text) => {
      const r = await messageApi.sendDirect(conversationId, text);
      setMessages((list) => addUnique(list, r.message));
    },
    [conversationId]
  );

  return { messages, loading, send };
};