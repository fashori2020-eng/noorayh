import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Link2,
  ListFilter,
  Pause,
  Play,
  Bookmark,
  RotateCcw,
  ScrollText,
  Wifi,
  WifiOff,
  X,
  Loader2,
} from "lucide-react";
import { useApp, download } from "@/lib/store";
import { SURAHS, byNumber, fa } from "@/data/surahs";
import { isOffline, BISMILLAH } from "@/data/quranText";
import { loadTafsir, normalize, type Ayah } from "@/lib/api";
import { Rosette, SectionHeading, Segmented } from "@/components/ui";
import ControlsRail from "@/components/ControlsRail";
import { cn } from "@/utils/cn";

export default function Reader() {
  const { settings, set } = useApp();
  const [mobileList, setMobileList] = useState(false);

  return (
    <section id="reader" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[1500px]">
        <SectionHeading
          eyebrow="میز مطالعه"
          title="قرائتِ زنده، آیه به آیه"
          desc="سوره را از فهرست برگزین، متن و ترجمه را کنار هم بخوان و با یک اشاره تلاوت را از همان آیه آغاز کن. ستون تنظیمات، شکل صفحه را در لحظه تغییر می‌دهد."
          action={
            <div className="flex items-center gap-2">
              <Segmented
                value={settings.flowing ? "flow" : "verse"}
                onChange={(v) => set("flowing", v === "flow")}
                options={[
                  { value: "verse", label: "آیه به آیه" },
                  { value: "flow", label: "متن پیوسته" },
                ]}
              />
              <button className="btn !py-2 !text-xs xl:hidden" onClick={() => setMobileList(true)}>
                <ListFilter className="h-3.5 w-3.5" /> فهرست سوره‌ها
              </button>
            </div>
          }
        />

        <div className="grid gap-5 xl:grid-cols-[290px_minmax(0,1fr)_300px]">
          <div className="hidden xl:block">
            <div className="sticky top-24">
              <SurahList />
            </div>
          </div>

          <div className="order-2 min-w-0 xl:order-none">
            <ReadingPane />
          </div>

          <div className="order-1 xl:order-none [&>div>aside]:max-h-[44vh] xl:[&>div>aside]:max-h-[calc(100vh-8rem)]">
            <div className="xl:sticky xl:top-24">
              <ControlsRail />
            </div>
          </div>
        </div>
      </div>

      {mobileList && (
        <div className="fixed inset-0 z-[80] xl:hidden">
          <div className="absolute inset-0" style={{ background: "var(--scrim)" }} onClick={() => setMobileList(false)} />
          <div className="glass anim-rise absolute inset-y-0 right-0 w-[min(92vw,360px)] overflow-hidden rounded-l-[26px] p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-sm font-bold">فهرست سوره‌ها · {fa(114)}</span>
              <button className="btn !px-2 !py-1" onClick={() => setMobileList(false)} aria-label="بستن">
                <X className="h-4 w-4" />
              </button>
            </div>
            <SurahList onPick={() => setMobileList(false)} compact />
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
function SurahList({ onPick, compact = false }: { onPick?: () => void; compact?: boolean }) {
  const { active, openSurah } = useApp();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "makkah" | "madinah" | "offline">("all");
  const [sort, setSort] = useState<"mushaf" | "most" | "least" | "alpha">("mushaf");

  const list = useMemo(() => {
    const nq = normalize(q);
    let out = SURAHS.filter((s) => {
      if (filter === "makkah" && s.place !== "makkah") return false;
      if (filter === "madinah" && s.place !== "madinah") return false;
      if (filter === "offline" && !isOffline(s.n)) return false;
      if (!nq) return true;
      return (
        String(s.n) === q.trim() ||
        fa(s.n) === q.trim() ||
        normalize(s.fa).includes(nq) ||
        normalize(s.ar).includes(nq) ||
        normalize(s.meaning).includes(nq)
      );
    });
    out = [...out];
    if (sort === "most") out.sort((a, b) => b.ayahs - a.ayahs);
    if (sort === "least") out.sort((a, b) => a.ayahs - b.ayahs);
    if (sort === "alpha") out.sort((a, b) => a.fa.localeCompare(b.fa, "fa"));
    return out;
  }, [q, filter, sort]);

  return (
    <div className={cn("glass sheen flex flex-col overflow-hidden rounded-[26px] p-3", compact ? "h-[calc(100%-3rem)]" : "max-h-[calc(100vh-8rem)]")}>
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-2 text-sm font-extrabold">
          <BookOpen className="h-4 w-4 text-accent2" /> فهرست سوره‌ها
        </h3>
        <span className="rounded-full bg-accent/12 px-2 py-0.5 text-[10.5px] font-bold text-accent2">{fa(list.length)}</span>
      </div>

      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="نام یا شمارهٔ سوره…"
        className="mb-2 w-full"
        aria-label="جست‌وجوی سوره"
      />

      <div className="mb-2 flex flex-wrap gap-1.5">
        {(
          [
            ["all", "همه"],
            ["makkah", "مکی"],
            ["madinah", "مدنی"],
            ["offline", "آفلاین"],
          ] as const
        ).map(([v, l]) => (
          <button key={v} className="chip" data-on={filter === v} onClick={() => setFilter(v)}>
            {l}
          </button>
        ))}
      </div>

      <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="mb-2 w-full" aria-label="ترتیب فهرست">
        <option value="mushaf">ترتیب مصحف</option>
        <option value="most">بیشترین آیه</option>
        <option value="least">کمترین آیه</option>
        <option value="alpha">الفبایی</option>
      </select>

      <div className="-mx-1 flex-1 overflow-y-auto px-1">
        {list.length === 0 && <p className="px-2 py-8 text-center text-xs text-muted">سوره‌ای با این مشخصات پیدا نشد.</p>}
        {list.map((s) => {
          const on = s.n === active;
          return (
            <button
              key={s.n}
              onClick={() => {
                openSurah(s.n, 1);
                onPick?.();
              }}
              className={cn(
                "group mb-1 flex w-full items-center gap-2.5 rounded-2xl px-2 py-2 text-right transition-all duration-200",
                on ? "bg-gradient-to-l from-accent/22 to-accent2/10 ring-1 ring-accent/45" : "hover:bg-fg/5",
              )}
            >
              <Rosette n={s.n} size={34} active={on} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className={cn("truncate text-[13px] font-bold", on && "text-accent2")}>{s.fa}</span>
                  {isOffline(s.n) && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" title="متن آفلاین موجود است" />}
                </span>
                <span className="block truncate text-[10.5px] text-faint">{s.meaning}</span>
              </span>
              <span className="shrink-0 text-left">
                <span className="block font-naskh text-[13px] text-muted">{s.ar}</span>
                <span className="block text-[10px] text-faint">
                  {fa(s.ayahs)} آیه · {s.place === "makkah" ? "مکی" : "مدنی"}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ReadingPane() {
  const {
    active,
    payload,
    loading,
    loadError,
    retry,
    openSurah,
    settings,
    current,
    playing,
    playAyah,
    focus,
    notify,
  } = useApp();
  const meta = byNumber(active);
  const [flash, setFlash] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focus) return;
    const el = containerRef.current?.querySelector<HTMLElement>(`[data-ayah="${focus.ayah}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlash(focus.ayah);
      const t = setTimeout(() => setFlash(null), 2200);
      return () => clearTimeout(t);
    }
  }, [focus, payload]);

  useEffect(() => {
    if (!settings.autoScroll || !playing || !current || current.surah !== active) return;
    // never hijack the page while the reader is off-screen (bookmarks, khatm, search…)
    const section = document.getElementById("reader");
    if (section) {
      const r = section.getBoundingClientRect();
      if (r.bottom < 120 || r.top > window.innerHeight - 120) return;
    }
    const el = containerRef.current?.querySelector<HTMLElement>(`[data-ayah="${current.ayah}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [current, playing, settings.autoScroll, active]);

  const exportText = () => {
    if (!payload) return;
    const body = payload.ayahs
      .map((a) => `${a.ar}\n(${fa(a.n)}) ${a.fa}\n`)
      .join("\n");
    download(`bayanquran-${meta.n}-${meta.fa}.txt`, `سورهٔ ${meta.fa} — ${meta.ar}\n\n${body}`, "text/plain");
    notify("متن سوره به صورت پروندهٔ متنی ذخیره شد.", "success");
  };

  return (
    <div ref={containerRef} className="min-w-0">
      {/* surah header */}
      <div className="glass sheen relative overflow-hidden rounded-[28px] px-5 py-7 text-center sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(80% 120% at 50% -20%, color-mix(in oklab, var(--color-accent) 28%, transparent), transparent 70%)",
          }}
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <button
              className="btn !px-2.5 !py-1.5"
              onClick={() => openSurah(Math.min(114, active + 1), 1)}
              disabled={active === 114}
              title="سورهٔ بعد"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div>
              <p className="font-naskh text-3xl font-bold text-accent2 sm:text-4xl">{meta.ar}</p>
              <h3 className="mt-1.5 text-lg font-extrabold sm:text-xl">سورهٔ {meta.fa}</h3>
              <p className="mt-1 text-[11.5px] text-muted">{meta.meaning}</p>
            </div>
            <button
              className="btn !px-2.5 !py-1.5"
              onClick={() => openSurah(Math.max(1, active - 1), 1)}
              disabled={active === 1}
              title="سورهٔ قبل"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            <span className="chip !cursor-default">{meta.place === "makkah" ? "مکی" : "مدنی"}</span>
            <span className="chip !cursor-default">{fa(meta.ayahs)} آیه</span>
            <span className="chip !cursor-default">
              {payload?.source === "offline" ? (
                <>
                  <WifiOff className="h-3 w-3" /> متن آفلاین
                </>
              ) : (
                <>
                  <Wifi className="h-3 w-3" /> {payload?.source === "cache" ? "حافظهٔ محلی" : "متن برخط"}
                </>
              )}
            </span>
            {loading && (
              <span className="chip !cursor-default">
                <Loader2 className="h-3 w-3 animate-spin" /> به‌روزرسانی
              </span>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button className="btn btn-primary !py-2 !text-xs" onClick={() => playAyah(active, 1)}>
              <Play className="h-3.5 w-3.5" /> تلاوت از آیهٔ یکم
            </button>
            <button className="btn !py-2 !text-xs" onClick={exportText} disabled={!payload}>
              <Download className="h-3.5 w-3.5" /> خروجی متن
            </button>
          </div>

          {active !== 1 && active !== 9 && (
            <p className="font-quran mt-6 text-[clamp(1.1rem,2.6vw,1.6rem)] leading-loose text-accent2/90">{BISMILLAH}</p>
          )}
        </div>
      </div>

      {payload && <ReaderBar total={meta.ayahs} name={meta.fa} containerRef={containerRef} payloadKey={payload.ayahs.length} />}

      {payload?.intro && (
        <div className="glass-soft mt-4 flex gap-3 rounded-3xl p-4">
          <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-accent2" />
          <p className="text-[12.5px] leading-8 text-muted">
            <span className="font-bold text-fg">درآمدی بر سوره: </span>
            {payload.intro}
          </p>
        </div>
      )}

      {loadError && (
        <div className="glass mt-4 rounded-3xl p-8 text-center">
          <p className="text-sm font-bold text-warn">متن این سوره هنوز روی دستگاه شما ذخیره نشده است.</p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-7 text-muted">
            برای دریافت متن کامل ۱۱۴ سوره به اینترنت نیاز است. سوره‌های نشان‌دار با نقطهٔ سبز، همیشه آفلاین در دسترس‌اند.
          </p>
          <button className="btn btn-primary mt-4 !py-2 !text-xs" onClick={retry}>
            <RotateCcw className="h-3.5 w-3.5" /> تلاش دوباره
          </button>
        </div>
      )}

      {!payload && loading && (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="skeleton h-28 rounded-3xl" />
          ))}
        </div>
      )}

      {payload && settings.flowing && (
        <div className="glass mt-4 rounded-[28px] p-5 sm:p-7">
          <p className="ayah-ar text-justify">
            {payload.ayahs.map((a) => {
              const on = current?.surah === active && current.ayah === a.n;
              return (
                <span
                  key={a.n}
                  data-ayah={a.n}
                  onClick={() => playAyah(active, a.n)}
                  className={cn(
                    "cursor-pointer rounded-lg transition-colors duration-300",
                    on && "bg-accent/20 text-accent2",
                    flash === a.n && "bg-accent2/25",
                  )}
                >
                  {a.ar}
                  {settings.showNumbers && <span className="ayah-mark">{fa(a.n)}</span>}{" "}
                </span>
              );
            })}
          </p>
          {settings.showTranslation && (
            <div className="mt-6 space-y-2 border-t pt-5" style={{ borderColor: "var(--edge)" }}>
              {payload.ayahs.map((a) => (
                <p key={a.n} className="ayah-tr">
                  <span className="ml-1 font-bold text-accent2">{fa(a.n)}.</span> {a.fa}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {payload && !settings.flowing && (
        <div className="mt-4 space-y-3">
          {payload.ayahs.map((a) => (
            <AyahCard key={a.n} ayah={a} surah={active} flash={flash === a.n} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ReaderBar({
  total,
  name,
  containerRef,
  payloadKey,
}: {
  total: number;
  name: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  payloadKey: number;
}) {
  const { active, current, playing, playAyah, togglePlay, setFocusAyah } = useApp();
  const [visible, setVisible] = useState(1);
  const [jump, setJump] = useState("");

  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const n = Number((e.target as HTMLElement).dataset.ayah);
          if (e.isIntersecting) seen.add(n);
          else seen.delete(n);
        });
        if (seen.size) setVisible(Math.min(...seen));
      },
      { rootMargin: "-90px 0px -55% 0px", threshold: 0 },
    );
    root.querySelectorAll<HTMLElement>("[data-ayah]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [containerRef, payloadKey, active]);

  const pos = current?.surah === active ? current.ayah : visible;

  return (
    <div className="sticky top-[84px] z-30 mt-4">
      <div className="glass flex flex-wrap items-center gap-2 rounded-2xl px-3 py-2">
        <span className="text-[12px] font-extrabold">سورهٔ {name}</span>
        <span className="rounded-full bg-accent/12 px-2 py-0.5 text-[11px] font-bold tabular-nums text-accent2">
          آیهٔ {fa(pos)} / {fa(total)}
        </span>
        <div className="mr-auto flex items-center gap-1.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const latin = jump
                .replace(/[\u06F0-\u06F9\u0660-\u0669]/g, (d) => {
                  const c = d.charCodeAt(0);
                  return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
                })
                .trim();
              const n = Number(latin);
              if (Number.isFinite(n) && n >= 1 && n <= total) setFocusAyah(n);
              setJump("");
            }}
            className="flex items-center gap-1"
          >
            <input
              value={jump}
              onChange={(e) => setJump(e.target.value)}
              inputMode="numeric"
              placeholder="پرش به آیه"
              className="!w-24 !py-1 !text-[11px]"
              aria-label="پرش به شمارهٔ آیه"
            />
            <button type="submit" className="btn !px-2.5 !py-1 !text-[11px]">
              برو
            </button>
          </form>
          <button
            className="btn btn-primary !px-3 !py-1 !text-[11px]"
            onClick={() => (current?.surah === active ? togglePlay() : playAyah(active, pos))}
          >
            {current?.surah === active && playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {current?.surah === active && playing ? "توقف" : "تلاوت"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function AyahCard({ ayah, surah, flash }: { ayah: Ayah; surah: number; flash: boolean }) {
  const { current, playing, playAyah, settings, toggleBookmark, isBookmarked, notify } = useApp();
  const [openTafsir, setOpenTafsir] = useState(false);
  const [tafsir, setTafsir] = useState<string | null>(null);
  const [tafsirState, setTafsirState] = useState<"idle" | "loading" | "error">("idle");
  const isCurrent = current?.surah === surah && current.ayah === ayah.n;
  const saved = isBookmarked(surah, ayah.n);
  const cardRef = useRef<HTMLElement>(null);
  const requested = useRef(false);

  // tafsir is fetched lazily, only for verses that actually approach the viewport
  useEffect(() => {
    if (!settings.showTafsir) return;
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !requested.current) {
          requested.current = true;
          setOpenTafsir(true);
          setTafsirState("loading");
          loadTafsir(surah, ayah.n)
            .then((t) => {
              setTafsir(t);
              setTafsirState("idle");
            })
            .catch(() => setTafsirState("error"));
          io.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [settings.showTafsir, surah, ayah.n]);

  const fetchTafsir = async () => {
    setOpenTafsir(true);
    if (tafsir) return;
    setTafsirState("loading");
    try {
      const text = await loadTafsir(surah, ayah.n);
      setTafsir(text);
      setTafsirState("idle");
    } catch {
      setTafsirState("error");
    }
  };

  const copy = async () => {
    const text = `${ayah.ar}\n${ayah.fa}\n— ${byNumber(surah).fa}، آیهٔ ${fa(ayah.n)}`;
    try {
      await navigator.clipboard.writeText(text);
      notify("آیه و ترجمه در حافظه کپی شد.", "success");
    } catch {
      notify("کپی ممکن نشد؛ متن را دستی انتخاب کنید.", "warn");
    }
  };

  const share = async () => {
    const url = `${location.origin}${location.pathname}#v-${surah}-${ayah.n}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("پیوند این آیه کپی شد.", "success");
    } catch {
      notify(url, "info");
    }
  };

  return (
    <article
      ref={cardRef}
      data-ayah={ayah.n}
      className={cn(
        "glass ayah-card group relative overflow-hidden rounded-[26px] p-4 transition-all duration-500 sm:p-6",
        isCurrent && "halo",
        flash && "ring-2 ring-accent2",
      )}
      style={
        isCurrent
          ? { background: "linear-gradient(150deg, color-mix(in oklab, var(--color-accent) 16%, transparent), transparent)" }
          : undefined
      }
    >
      <div className="mb-3 flex items-center gap-2">
        <button onClick={() => playAyah(surah, ayah.n)} title="تلاوت این آیه" className="transition hover:scale-105">
          <Rosette n={ayah.n} size={38} active={isCurrent} />
        </button>
        {ayah.sajda && <span className="chip !cursor-default !text-[10px]">۩ سجده</span>}
        {isCurrent && (
          <span className="flex items-end gap-0.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="w-0.5 rounded-full bg-accent2"
                style={{
                  height: 12,
                  animation: playing ? `bar ${0.6 + i * 0.13}s ease-in-out infinite` : undefined,
                  transform: playing ? undefined : "scaleY(0.3)",
                }}
              />
            ))}
          </span>
        )}
        <div className="mr-auto flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
          <MiniBtn label="تلاوت" onClick={() => playAyah(surah, ayah.n)} active={isCurrent && playing}>
            {isCurrent && playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </MiniBtn>
          <MiniBtn label="نشان کردن" onClick={() => toggleBookmark({ surah, ayah: ayah.n, ar: ayah.ar, fa: ayah.fa })} active={saved}>
            <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
          </MiniBtn>
          <MiniBtn label="تفسیر" onClick={() => (openTafsir ? setOpenTafsir(false) : fetchTafsir())} active={openTafsir}>
            <ScrollText className="h-3.5 w-3.5" />
          </MiniBtn>
          <MiniBtn label="کپی" onClick={copy}>
            <Copy className="h-3.5 w-3.5" />
          </MiniBtn>
          <MiniBtn label="پیوند آیه" onClick={share}>
            <Link2 className="h-3.5 w-3.5" />
          </MiniBtn>
        </div>
      </div>

      <p className="ayah-ar">{ayah.ar}</p>
      {settings.showTranslation && <p className="ayah-tr mt-3 border-t pt-3" style={{ borderColor: "var(--edge)" }}>{ayah.fa}</p>}

      {(openTafsir || settings.showTafsir) && (
        <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "color-mix(in oklab, var(--color-accent) 35%, transparent)", background: "color-mix(in oklab, var(--color-accent) 8%, transparent)" }}>
          <p className="mb-2 flex items-center gap-2 text-[11px] font-bold text-accent2">
            <ScrollText className="h-3.5 w-3.5" /> التفسیر المیسّر · متن عربی
          </p>
          {tafsirState === "loading" && (
            <div className="space-y-2">
              <div className="skeleton h-3 w-full rounded" />
              <div className="skeleton h-3 w-4/5 rounded" />
            </div>
          )}
          {tafsirState === "error" && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[12px] text-warn">دریافت تفسیر ممکن نشد.</p>
              <button className="btn !px-3 !py-1 !text-[11px]" onClick={fetchTafsir}>
                <RotateCcw className="h-3 w-3" /> تلاش دوباره
              </button>
            </div>
          )}
          {tafsir && (
            <p dir="rtl" className="font-naskh text-[15px] leading-9 text-muted">
              {tafsir}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function MiniBtn({
  children,
  onClick,
  label,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-full border transition-all duration-200 hover:scale-110",
        active
          ? "border-accent2/60 bg-accent2/20 text-accent2"
          : "border-transparent text-muted hover:border-accent/40 hover:bg-accent/10 hover:text-accent2",
      )}
    >
      {children}
    </button>
  );
}