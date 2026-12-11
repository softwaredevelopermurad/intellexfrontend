import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeToast } from "../../redux/uiSlice";
import { cx } from "../../utils/ui";

const BORDER = { info: "border-l-accent", success: "border-l-green", error: "border-l-red" };

function Toast({ toast }) {
  const dispatch = useDispatch();
  useEffect(() => {
    const id = setTimeout(() => dispatch(removeToast(toast.id)), 4000);
    return () => clearTimeout(id);
  }, [toast.id, dispatch]);

  return (
    <div
      role="status"
      onClick={() => dispatch(removeToast(toast.id))}
      className={cx(
        "cursor-pointer rounded-xl border border-l-4 border-line-2 bg-panel px-5 py-3.5 shadow-2xl shadow-black/40",
        BORDER[toast.type] || BORDER.info
      )}
    >
      {toast.message}
    </div>
  );
}

// Bildirişlər: mobildə aşağıda tam en, böyük ekranda sağ altda
export default function Toasts() {
  const toasts = useSelector((s) => s.ui.toasts);
  return (
    <div className="fixed inset-x-4 bottom-4 z-[300] flex flex-col gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[400px]">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} />
      ))}
    </div>
  );
}