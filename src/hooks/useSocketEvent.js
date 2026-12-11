import { useEffect, useLayoutEffect, useRef } from "react";
import { getSocket } from "../utils/socket";

// Socket hadisəsinə abunə ol; komponent bağlananda avtomatik çıx
export const useSocketEvent = (event, handler) => {
  const ref = useRef(handler);
  useLayoutEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const socket = getSocket();
    const fn = (...args) => ref.current(...args);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [event]);
};