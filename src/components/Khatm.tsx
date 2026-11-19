import { Check, ChevronLeft, Flame, RotateCcw, Target } from "lucide-react";
import { JUZ, SURAHS, fa } from "@/data/surahs";
import { useApp } from "@/lib/store";
import { Reveal, SectionHeading, Slider } from "@/components/ui";
import { cn } from "@/utils/cn";

export default function Khatm() {
  const { khatm, toggleJuz, setGoal, resetKhatm, streak, openSurah } = useApp();
  const done = khatm.juz.length;
  const pct = Math.round((done / 30) * 100);
  const todayCount = khatm.today.date === new Date().toISOString().slice(0, 10) ? khatm.today.count : 0;
  const dayPct = Math.min(100, Math.round((todayCount / Math.max(1, khatm.goal)) * 100));
  const next = JUZ.find((j) => !khatm.juz.includes(j.n));

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      label: new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" }).format(d),
      on: khatm.days.includes(key),
    };
  });

  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <section id="khatm" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading
          eyebrow="مسیر سی‌جزء"
          title="ختم قرآن، جزء به جزء"
          desc="هر جزء که تمام می‌شود، نشانش بزن. حلقهٔ پیشرفت، هدف روزانه و روزهای پی‌درپی، مسیر را پیش چشمت نگه می‌دارند."
          action={
            next ? (
              <button
                className="btn btn-primary !py-2.5 !text-xs"
                onClick={() => {
                  openSurah(next.surah, next.ayah);
                  document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                ادامه از جزء {fa(next.n)} · {SURAHS[next.surah - 1].fa}
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="chip" data-on="true">
                ختم قرآن کامل شد — تقبل الله
              </span>
            )
          }
        />

        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Reveal className="glass sheen rounded-[26px] p-6">
            <div className="relative mx-auto grid h-40 w-40 place-items-center">
              <svg viewBox="0 0 128 128" className="absolute inset-0 h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="khatmGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--color-accent)" />
                    <stop offset="100%" stopColor="var(--color-accent2)" />
                  </linearGradient>
                </defs>
                <circle cx="64" cy="64" r={R} fill="none" stroke="currentColor" strokeWidth="9" className="text-fg/10" />
                <circle
                  cx="64"
                  cy="64"
                  r={R}
                  fill="none"
                  stroke="url(#khatmGrad)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C - (C * pct) / 100}
                  style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.2,0.8,0.2,1)" }}
                />
              </svg>
              <div className="text-center">
                <p className="text-3xl font-extrabold text-accent2">{fa(pct)}٪</p>
                <p className="mt-1 text-[11px] text-muted">{fa(done)} از {fa(30)} جزء</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[12px] font-semibold">
                  <span className="flex items-center gap-1.5 text-muted">
                    <Target className="h-3.5 w-3.5 text-accent2" /> هدف امروز
                  </span>
                  <span className="tabular-nums text-accent2">
                    {fa(todayCount)} / {fa(khatm.goal)} آیه
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-fg/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-accent to-accent2 transition-all duration-700"
                    style={{ width: `${dayPct}%` }}
                  />
                </div>
              </div>

              <Slider label="هدف روزانه (آیه)" value={khatm.goal} min={5} max={100} step={5} onChange={setGoal} />

              <div className="flex items-center justify-between rounded-2xl border px-3 py-2.5" style={{ borderColor: "var(--edge)" }}>
                <span className="flex items-center gap-2 text-[12px] font-semibold text-muted">
                  <Flame className={cn("h-4 w-4", streak > 0 ? "text-warn" : "text-faint")} /> روزهای پی‌درپی
                </span>
                <span className="text-sm font-extrabold text-accent2">{fa(streak)} روز</span>
              </div>

              <div className="flex items-center justify-between gap-1">
                {week.map((d) => (
                  <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "grid h-8 w-full place-items-center rounded-xl border text-[10px] font-bold transition-all duration-300",
                        d.on ? "border-transparent bg-gradient-to-br from-accent to-accent2 on-accent" : "text-faint",
                      )}
                      style={!d.on ? { borderColor: "var(--edge)" } : undefined}
                    >
                      {d.on ? <Check className="h-3.5 w-3.5" /> : "—"}
                    </span>
                    <span className="text-[10px] text-faint">{d.label}</span>
                  </div>
                ))}
              </div>

              <button className="btn w-full !py-2 !text-[11.5px]" onClick={resetKhatm}>
                <RotateCcw className="h-3.5 w-3.5" /> بازنشانی پیشرفت
              </button>
            </div>
          </Reveal>

          <Reveal delay={100} className="glass rounded-[26px] p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {JUZ.map((j) => {
                const on = khatm.juz.includes(j.n);
                return (
                  <button
                    key={j.n}
                    onClick={() => toggleJuz(j.n)}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl border px-2 py-3 text-center transition-all duration-300 hover:-translate-y-1",
                      on ? "border-transparent" : "hover:border-accent/50",
                    )}
                    style={{
                      borderColor: on ? undefined : "var(--edge)",
                      background: on
                        ? "linear-gradient(150deg, color-mix(in oklab, var(--color-accent) 55%, transparent), color-mix(in oklab, var(--color-accent2) 35%, transparent))"
                        : "color-mix(in oklab, var(--color-surface) 35%, transparent)",
                    }}
                    title={`جزء ${fa(j.n)} — از ${SURAHS[j.surah - 1].fa} آیهٔ ${fa(j.ayah)}`}
                  >
                    <span className={cn("block text-base font-extrabold", on ? "on-accent" : "text-accent2")}>{fa(j.n)}</span>
                    <span className={cn("mt-0.5 block truncate text-[10px]", on ? "on-accent opacity-80" : "text-faint")}>
                      {SURAHS[j.surah - 1].fa}
                    </span>
                    {on && (
                      <span className="absolute left-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-black/15">
                        <Check className="h-2.5 w-2.5 on-accent" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-center text-[11px] leading-7 text-faint">
              با زدن هر جزء، وضعیت خوانده‌شده تغییر می‌کند و بی‌درنگ روی دستگاهت ذخیره می‌شود.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}