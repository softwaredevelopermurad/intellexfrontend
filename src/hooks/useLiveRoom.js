import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { roomApi } from "../api/roomApi";
import { emitAck, getSocket } from "../utils/socket";
import { useSocketEvent } from "./useSocketEvent";
import { fetchMe } from "../redux/authSlice";

// Canlı duel otağının bütün vəziyyəti: gözləmə → sual → nəticə → final
export const useLiveRoom = (code, user) => {
  const dispatch = useDispatch();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [startsAt, setStartsAt] = useState(null); // geri sayım
  const [question, setQuestion] = useState(null); // { index, total, question, timeLimitMs }
  const [deadline, setDeadline] = useState(null);
  const [selected, setSelected] = useState(null);
  const [answeredUsers, setAnsweredUsers] = useState([]);
  const [result, setResult] = useState(null); // { correctIndex, explanation, scores }

  const isPlayer = !!(user && room?.players.some((p) => String(p.user) === String(user.id)));

  const subscribe = useCallback(async () => {
    try {
      const res = await emitAck("room:subscribe", { code });
      setRoom(res.room);
    } catch (e) {
      setError(e.message);
    }
  }, [code]);

  // İlk yükləmə
  useEffect(() => {
    let alive = true;
    setLoading(true);
    roomApi
      .get(code)
      .then((r) => alive && setRoom(r.room))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [code]);

  // Oyunçuyamsa otaq kanalına qoşul (və bağlantı qopub-qayıdanda yenidən)
  useEffect(() => {
    if (!isPlayer) return undefined;
    subscribe();
    const socket = getSocket();
    socket.on("connect", subscribe);
    return () => {
      socket.off("connect", subscribe);
      socket.emit("room:unsubscribe", { code });
    };
  }, [isPlayer, code, subscribe]);

  useSocketEvent("room:update", (d) => setRoom(d.room));
  useSocketEvent("room:starting", (d) => setStartsAt(Date.now() + d.startsInMs));
  useSocketEvent("room:cancelled", (d) => {
    setError(d.reason || "Otaq ləğv edildi");
    dispatch(fetchMe());
    roomApi.get(code).then((r) => setRoom(r.room)).catch(() => {});
  });
  useSocketEvent("game:started", (d) => {
    setRoom(d.room);
    setStartsAt(null);
  });
  useSocketEvent("game:question", (d) => {
    setQuestion(d);
    setDeadline(Date.now() + d.timeLimitMs);
    setSelected(null);
    setResult(null);
    setAnsweredUsers([]);
  });
  useSocketEvent("game:playerAnswered", (d) => setAnsweredUsers((u) => [...new Set([...u, String(d.userId)])]));
  useSocketEvent("game:questionResult", (d) => {
    setResult(d);
    setDeadline(null);
    setRoom((r) =>
      r
        ? {
            ...r,
            players: r.players.map((p) => {
              const s = d.scores.find((x) => String(x.user) === String(p.user));
              return s ? { ...p, score: s.score, correctCount: s.correctCount } : p;
            }),
          }
        : r
    );
  });
  useSocketEvent("game:finished", (d) => {
    setRoom(d.room);
    setQuestion(null);
    setDeadline(null);
    dispatch(fetchMe()); // balans və reytinq dəyişdi
  });

  const join = async () => {
    const r = await roomApi.join(code);
    setRoom(r.room);
    dispatch(fetchMe());
  };

  const leave = async () => {
    await roomApi.leave(code);
    dispatch(fetchMe());
  };

  const answer = async (selectedIndex) => {
    if (selected !== null || !question || result) return;
    setSelected(selectedIndex);
    try {
      await emitAck("game:answer", { code, index: question.index, selectedIndex });
    } catch (e) {
      setError(e.message);
    }
  };

  return {
    room,
    loading,
    error,
    setError,
    isPlayer,
    startsAt,
    question,
    deadline,
    selected,
    answeredUsers,
    result,
    join,
    leave,
    answer,
  };
};