import { io } from "socket.io-client";
import { API_URL, tokenStorage } from "../api/client";

// Bütün tətbiq üçün TƏK socket bağlantısı
let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(API_URL || undefined, {
      withCredentials: true,
      auth: (cb) => cb({ token: tokenStorage.get() }), // hər qoşulmada təzə token
      transports: ["websocket", "polling"],
    });
  }
  return socket;
};

// Giriş/çıxışdan sonra yeni token ilə yenidən qoşul
export const reconnectSocket = () => {
  const s = getSocket();
  s.disconnect();
  s.connect();
};

// Ack ilə emit-i Promise-ə çevir: await emitAck("game:answer", {...})
export const emitAck = (event, data) =>
  new Promise((resolve, reject) => {
    getSocket()
      .timeout(10000)
      .emit(event, data, (err, res) => {
        if (err) return reject(new Error("Server cavab vermir"));
        if (!res?.success) return reject(new Error(res?.message || "Xəta baş verdi"));
        resolve(res);
      });
  });