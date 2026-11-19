import { AlertTriangle, CheckCircle2, Info, Undo2, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { cn } from "@/utils/cn";

const TONE = {
  info: { ring: "border-info/45", text: "text-info", Icon: Info },
  success: { ring: "border-success/45", text: "text-success", Icon: CheckCircle2 },
  warn: { ring: "border-warn/45", text: "text-warn", Icon: AlertTriangle },
  danger: { ring: "border-danger/45", text: "text-danger", Icon: AlertTriangle },
} as const;

export default function Toasts() {
  const { toasts, dismiss, current } = useApp();
  return (
    <div
      className={cn(
        "pointer-events-none fixed left-1/2 z-[95] flex w-[min(94vw,420px)] -translate-x-1/2 flex-col gap-2",
        current ? "bottom-32 sm:bottom-36" : "bottom-6",
      )}
    >
      {toasts.map((t) => {
        const tone = TONE[t.tone];
        return (
          <div
            key={t.id}
            className={cn("glass anim-rise pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3", tone.ring)}
            role="status"
          >
            <tone.Icon className={cn("h-4 w-4 shrink-0", tone.text)} />
            <p className="flex-1 text-[12.5px] leading-6">{t.text}</p>
            {t.action && (
              <button
                className={cn("flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition hover:scale-105", tone.ring, tone.text)}
                onClick={() => {
                  t.action!.run();
                  dismiss(t.id);
                }}
              >
                <Undo2 className="h-3 w-3" /> {t.action.label}
              </button>
            )}
            <button className="shrink-0 text-faint transition hover:text-fg" onClick={() => dismiss(t.id)} aria-label="بستن پیام">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}