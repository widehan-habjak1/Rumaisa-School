import { useEffect } from "react";

const toneClasses = {
  error: "border-[#F8C9DA] bg-[#FFF7FA] text-[#D95786]",
  success: "border-[#BDEBE7] bg-[#EFFFFD] text-[#208E83]",
  info: "border-[#B3E5FC] bg-[#EEF6FF] text-[#176FBD]",
};

export default function NoticePopup({ notice, onClose, duration = 3200 }) {
  const text = typeof notice === "string" ? notice : notice?.text;
  const type = typeof notice === "string" ? "info" : notice?.type || "info";

  useEffect(() => {
    if (!text || !duration) return undefined;

    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onClose, text]);

  if (!text) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-5 z-[100] flex justify-center sm:inset-x-auto sm:right-6 sm:w-[min(420px,calc(100vw-3rem))]">
      <div
        aria-live="polite"
        className={`pointer-events-auto flex w-full items-start gap-4 rounded-[12px] border px-5 py-4 text-sm font-extrabold shadow-[0_18px_45px_rgba(11,27,77,0.16)] ${toneClasses[type] || toneClasses.info}`}
        role="alert"
      >
        <p className="m-0 flex-1 leading-[1.55]">{text}</p>
        <button
          aria-label="Tutup pesan"
          className="shrink-0 text-lg leading-none opacity-65 transition hover:opacity-100"
          type="button"
          onClick={onClose}
        >
          x
        </button>
      </div>
    </div>
  );
}
