import { useState } from "react";

// Mesaj yazma sahəsi (Enter — göndər, Shift+Enter — yeni sətir)
export default function MessageInput({ onSend, placeholder = "Mesajınızı yazın..." }) {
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
    <div className="chat-foot" style={{ flexDirection: "column", alignItems: "stretch" }}>
      {error && <div className="red small">{error}</div>}
      <div className="row">
        <textarea
          className="input"
          rows={1}
          maxLength={1000}
          style={{ resize: "none" }}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className="btn btn-primary" onClick={send} disabled={sending || !text.trim()}>
          Göndər
        </button>
      </div>
    </div>
  );
}