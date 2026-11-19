import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, ChevronLeft, Play, Pause, RefreshCw, Sparkles, WifiOff } from "lucide-react";
import { useApp } from "@/lib/store";
import { BISMILLAH, FEATURED, OFFLINE, OFFLINE_COUNT } from "@/data/quranText";
import { RECITERS, SURAHS, TOTAL_AYAHS, TRANSLATORS, fa } from "@/data/surahs";
import { Ornament } from "@/components/ui";

type Verse = { surah: number; ayah: number; ar: string; fa: string; tag: string };

const POOL: Verse[] = [
  ...FEATURED,
  ...Object.entries(OFFLINE).flatMap(([n, s]) =>
    s.ar
      .map((ar, i) => ({ surah: Number(n), ayah: i + 1, ar, fa: s.fa[i], tag: `سورهٔ ${SURAHS[Number(n) - 1].fa}` }))
      .filter((v) => v.ar.length > 30 && v.ar.length < 190),
  ),
];

function dailyIndex() {
  const d = new Date();
  const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  return seed % POOL.length;
}

export default function Hero() {
  const { playAyah, openSurah, toggleBookmark, isBookmarked, current, playing } = useApp();
  const [idx, setIdx] = useState(dailyIndex);
  const verse = POOL[idx % POOL.length];
  const parallax = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (parallax.current) parallax.current.style.transform = `translate3d(0, ${y * 0.16}px, 0) rotate(${y * 0.02}deg)`;
        if (glowRef.current) glowRef.current.style.transform = `translate3d(0, ${y * -0.08}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" }).format(new Date()),
    [],
  );

  const isCurrent = current?.surah === verse.surah && current?.ayah === verse.ayah && playing;
  const stats = [
    { v: fa(114), l: "سوره" },
    { v: fa(TOTAL_AYAHS), l: "آیه" },
    { v: fa(30), l: "جزء" },
    { v: fa(RECITERS.length), l: "قاری" },
    { v: fa(TRANSLATORS.length), l: "ترجمهٔ فارسی" },
    { v: fa(OFFLINE_COUNT), l: "سورهٔ آفلاین" },
  ];

  return (
    <section id="home" className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 sm:pt-36">
      <div className="mx-auto max-w-[1500px]">
        {/* bismillah */}
        <div ref={glowRef} className="anim-rise mb-10 text-center">
          <p
            className="font-quran text-glow text-[clamp(1.9rem,6vw,4rem)] leading-[1.9] text-accent2"
            style={{ animationDelay: "60ms" }}
          >
            {BISMILLAH}
          </p>
          <Ornament className="mt-4" />
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* copy */}
          <div>
            <span
              className="anim-rise inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1.5 text-[11px] font-bold text-accent2"
              style={{ animationDelay: "80ms" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              نسخهٔ شیشه‌ای بیان قرآن · {dateLabel}
            </span>
            <h1
              className="anim-rise mt-5 text-[clamp(2.1rem,5.4vw,4.2rem)] font-extrabold leading-[1.25] tracking-tight"
              style={{ animationDelay: "160ms" }}
            >
              قرآن را <span className="bg-gradient-to-l from-accent via-accent2 to-accent bg-clip-text text-transparent">آرام</span> بخوان،
              <br className="hidden sm:block" /> روشن بشنو.
            </h1>
            <p
              className="anim-rise mt-5 max-w-xl text-[15px] leading-9 text-muted"
              style={{ animationDelay: "240ms" }}
            >
              متن عثمان‌طه، ترجمهٔ فارسی و تفسیر، در قابی از نور و شیشه. هر آیه را با صدای قاری دلخواهت بشنو،
              نشان بگذار، در متن جست‌وجو کن و مسیر ختم سی‌جزء را قدم‌به‌قدم پیش برو. اندازهٔ قلم، نور، نقش و
              شفافیت شیشه، همه در لحظه زیر دست توست.
            </p>

            <div className="anim-rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "320ms" }}>
              <button
                className="btn btn-primary !px-6 !py-3 text-sm"
                onClick={() => {
                  openSurah(1, 1);
                  playAyah(1, 1);
                  document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <Play className="h-4 w-4" />
                شروع تلاوت از فاتحه
              </button>
              <button
                className="btn !px-5 !py-3 text-sm"
                onClick={() => document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" })}
              >
                کاوش در ۱۱۴ سوره
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="hidden items-center gap-2 text-[11px] text-faint sm:flex">
                <WifiOff className="h-3.5 w-3.5" />
                {fa(OFFLINE_COUNT)} سوره حتی بدون اینترنت
              </span>
            </div>

            <dl className="anim-rise mt-10 grid grid-cols-3 gap-2.5 sm:grid-cols-6" style={{ animationDelay: "400ms" }}>
              {stats.map((s) => (
                <div key={s.l} className="glass-soft rounded-2xl px-2 py-3 text-center">
                  <dt className="text-lg font-extrabold text-accent2">{s.v}</dt>
                  <dd className="mt-0.5 text-[10.5px] text-muted">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* verse of the day */}
          <div className="relative">
            <div ref={parallax} className="pointer-events-none absolute -inset-10 -z-10 opacity-70">
              <svg viewBox="0 0 400 400" className="anim-spin-slow h-full w-full text-accent2/40" fill="none" stroke="currentColor">
                <circle cx="200" cy="200" r="180" strokeWidth="0.8" />
                <circle cx="200" cy="200" r="148" strokeWidth="0.6" strokeDasharray="3 9" />
                {Array.from({ length: 16 }, (_, i) => (
                  <rect
                    key={i}
                    x="140"
                    y="140"
                    width="120"
                    height="120"
                    strokeWidth="0.6"
                    transform={`rotate(${i * 11.25} 200 200)`}
                  />
                ))}
                <circle cx="200" cy="200" r="60" strokeWidth="0.8" />
              </svg>
            </div>

            <article className="glass sheen anim-float relative rounded-[30px] p-6 sm:p-8">
              <header className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold text-accent2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent2" />
                  </span>
                  آیهٔ امروز
                </span>
                <span className="rounded-full border border-accent2/30 bg-accent2/10 px-2.5 py-1 text-[10.5px] font-bold text-accent2">
                  {verse.tag}
                </span>
              </header>

              <p className="font-quran text-glow min-h-[6.5rem] text-right text-[clamp(1.35rem,3.2vw,2rem)] leading-[2.3]">
                {verse.ar}
              </p>
              <p className="mt-4 border-t pt-4 text-[13.5px] leading-8 text-muted" style={{ borderColor: "var(--edge)" }}>
                {verse.fa}
              </p>

              <footer className="mt-6 flex flex-wrap items-center gap-2">
                <button
                  className="btn btn-primary !py-2 !text-xs"
                  onClick={() => playAyah(verse.surah, verse.ayah)}
                >
                  {isCurrent ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isCurrent ? "توقف تلاوت" : "شنیدن آیه"}
                </button>
                <button
                  className="btn !py-2 !text-xs"
                  onClick={() => {
                    openSurah(verse.surah, verse.ayah);
                    document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  خواندن در متن
                </button>
                <button
                  className="btn !px-3 !py-2 !text-xs"
                  onClick={() => toggleBookmark(verse)}
                  title="افزودن به نشان‌ها"
                >
                  <Bookmark
                    className={isBookmarked(verse.surah, verse.ayah) ? "h-3.5 w-3.5 fill-current text-accent2" : "h-3.5 w-3.5"}
                  />
                </button>
                <button
                  className="btn mr-auto !px-3 !py-2 !text-xs"
                  onClick={() => setIdx((i) => (i + 7) % POOL.length)}
                  title="آیهٔ دیگر"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </footer>
              <p className="mt-4 text-[11px] text-faint">
                {SURAHS[verse.surah - 1].fa} · آیهٔ {fa(verse.ayah)}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}