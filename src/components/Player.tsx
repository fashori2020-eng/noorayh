import { AlertTriangle, Loader2, Pause, Play, Repeat, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { byNumber, fa } from "@/data/surahs";
import { cn } from "@/utils/cn";

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "۰:۰۰";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${fa(m)}:${fa(String(sec).padStart(2, "0"))}`;
};

export default function Player() {
  const {
    current,
    playing,
    audioLoading,
    audioError,
    time,
    duration,
    togglePlay,
    step,
    seek,
    stop,
    settings,
    set,
    reciter,
    playAyah,
  } = useApp();

  if (!current) return null;
  const meta = byNumber(current.surah);
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] px-2 pb-2 sm:px-4 sm:pb-3">
      <div className="glass sheen anim-rise mx-auto flex max-w-[1500px] flex-col gap-2 rounded-[24px] px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="flex items-center gap-3">
          {/* now playing */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center">
              <svg viewBox="0 0 48 48" className={cn("absolute inset-0 h-full w-full text-accent", playing && "anim-spin-slow")} style={{ animationDuration: "12s" }} fill="none" stroke="currentColor" strokeWidth="1.3">
                <rect x="11" y="11" width="26" height="26" rx="4" />
                <rect x="11" y="11" width="26" height="26" rx="4" transform="rotate(45 24 24)" />
              </svg>
              <span className="flex items-end gap-[2px]" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-full bg-accent2"
                    style={{
                      height: 14,
                      animation: playing ? `bar ${0.55 + i * 0.15}s ease-in-out infinite` : undefined,
                      transform: playing ? undefined : "scaleY(0.28)",
                    }}
                  />
                ))}
              </span>
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-extrabold">
                سورهٔ {meta.fa} <span className="text-accent2">· آیهٔ {fa(current.ayah)}</span>
                <span className="text-faint"> / {fa(meta.ayahs)}</span>
              </p>
              <p className="truncate text-[10.5px] text-muted">
                {audioError ? (
                  <span className="text-warn">تلاوت در دسترس نیست</span>
                ) : audioLoading ? (
                  "در حال دریافت صوت…"
                ) : (
                  reciter.name
                )}
              </p>
            </div>
          </div>

          {/* transport */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-fg/8 hover:text-fg" onClick={() => step(-1)} title="آیهٔ قبل" aria-label="آیهٔ قبل">
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={() => (audioError ? playAyah(current.surah, current.ayah) : togglePlay())}
              className={cn(
                "grid h-12 w-12 place-items-center rounded-full on-accent transition-transform duration-200 hover:scale-105",
                "bg-gradient-to-br from-accent to-accent2 shadow-lg",
                playing && "anim-pulse",
              )}
              aria-label={playing ? "توقف" : "پخش"}
            >
              {audioError ? (
                <AlertTriangle className="h-5 w-5" />
              ) : audioLoading && playing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : playing ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 translate-x-[1px]" />
              )}
            </button>
            <button className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-fg/8 hover:text-fg" onClick={() => step(1)} title="آیهٔ بعد" aria-label="آیهٔ بعد">
              <SkipBack className="h-4 w-4" />
            </button>
          </div>

          {/* options */}
          <div className="hidden flex-1 items-center justify-end gap-2 md:flex">
            <button
              className={"chip"}
              data-on={settings.loopSurah}
              onClick={() => set("loopSurah", !settings.loopSurah)}
              title="تکرار سوره"
            >
              <Repeat className="h-3 w-3" /> تکرار سوره
            </button>
            {settings.repeatAyah > 1 && <span className="chip !cursor-default">تکرار آیه ×{fa(settings.repeatAyah)}</span>}
            <button
              className="chip"
              onClick={() => {
                const steps = [0.75, 1, 1.25, 1.5, 2];
                const i = steps.findIndex((s) => Math.abs(s - settings.rate) < 0.01);
                set("rate", steps[(i + 1) % steps.length] ?? 1);
              }}
              title="سرعت تلاوت"
            >
              {fa(settings.rate.toFixed(2))}×
            </button>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => set("muted", !settings.muted)}
                className={cn("grid h-8 w-8 place-items-center rounded-full transition", settings.muted ? "text-danger" : "text-muted hover:text-fg")}
                aria-label={settings.muted ? "روشن کردن صدا" : "بی‌صدا"}
              >
                {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={settings.volume}
                onChange={(e) => set("volume", Number(e.target.value))}
                className="!w-20"
                style={{ ["--fill" as any]: `${settings.volume}%` }}
                aria-label="بلندی صدا"
              />
            </div>
            <button className="grid h-8 w-8 place-items-center rounded-full text-faint transition hover:text-danger" onClick={stop} title="بستن پخش‌کننده" aria-label="بستن پخش‌کننده">
              <X className="h-4 w-4" />
            </button>
          </div>

          <button className="grid h-8 w-8 place-items-center rounded-full text-faint md:hidden" onClick={stop} aria-label="بستن پخش‌کننده">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* seek */}
        <div className="flex items-center gap-2.5">
          <span className="w-9 shrink-0 text-[10.5px] tabular-nums text-faint">{fmt(time)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(time, duration || 1)}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ ["--fill" as any]: `${pct}%` }}
            aria-label="جابه‌جایی در تلاوت"
          />
          <span className="w-9 shrink-0 text-left text-[10.5px] tabular-nums text-faint">{fmt(duration)}</span>
        </div>
      </div>
    </div>
  );
}