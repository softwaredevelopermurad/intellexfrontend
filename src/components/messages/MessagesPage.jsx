import { useState } from "react";
import ChannelChat from "./ChannelChat";
import PrivateChat from "./PrivateChat";
import { cx, lead, page, segment, segmented, title } from "../../utils/ui";

export default function MessagesPage() {
  const [tab, setTab] = useState("public");

  return (
    <div className={page}>
      <div className="mb-8 flex flex-col gap-5 sm:mb-10 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-2 font-mono text-sm font-semibold text-accent-2">Canlı Ünsiyyət &amp; Şəxsi Mesajlaşma</div>
          <h1 className={title}>Ümumi Mesaj Bölməsi və Şəxsi Söhbətlər</h1>
          <p className={cx(lead, "mb-0 max-w-4xl")}>
            Ümumi kanallarda bütün iştirakçılarla yazışın və ya seçdiyiniz oyunçuya şəxsi istək göndərib təkbətək
            mesajlaşın.
          </p>
        </div>
        <div className={segmented}>
          <button className={segment(tab === "public")} onClick={() => setTab("public")}>
            👥 Ümumi Mesaj
          </button>
          <button className={segment(tab === "private")} onClick={() => setTab("private")}>
            💬 Şəxsi Mesajlaşma
          </button>
        </div>
      </div>

      {tab === "public" ? <ChannelChat /> : <PrivateChat />}
    </div>
  );
}