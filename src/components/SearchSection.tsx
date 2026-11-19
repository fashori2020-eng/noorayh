import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUpLeft, Bookmark, Loader2, Play, Search as SearchIcon, Sparkles, WifiOff } from "lucide-react";
import { searchLocal, searchRemote, normalize, normalizeMapped, type SearchHit } from "@/lib/api";
import { SURAHS, fa } from "@/data/surahs";
import { useApp } from "@/lib/store";
import { Empty, Reveal, SectionHeading, Segmented } from "@/components/ui";
import { cn } from "@/utils/cn";

const SUGGESTIONS = ["رحمت", "صبر", "نور", "تقوا", "بهشت", "شکر", "قلب", "آسمان", "میزان", "شفاعت"];

function highlight(text: string, query: string): ReactNode {
  const q = normalize(query);
  if (!q || !text) return text;
  const { text: norm, map } = normalizeMapped(text);
  const parts: ReactNode[] = [];
  let cursor = 0;
  let idx = norm.indexOf(q);
  let key = 0;
  while (idx !== -1) {
    const start = map[idx];
    const end = (map[idx + q.length - 1] ?? start) + 1;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <mark key={key++} className="hit">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
    idx = norm.indexOf(q, idx + q.length);
  }
  parts.push(text.slice(cursor));
  return parts;
}

export default function SearchSection() {
  const { openSurah, playAyah, toggleBookmark, isBookmarked, settings, notify } = useApp();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [scope, setScope] = useState<"local" | "all">("local");
  const [remote, setRemote] = useState<SearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 320);
    return () => clearTimeout(t);
  }, [q]);

  const localHits = useMemo(() => (debounced.length >= 2 ? searchLocal(debounced) : []), [debounced]);

  useEffect(() => {
    let cancelled = false;
    setRemote(null);
    setFailed(false);
    if (scope !== "all" || debounced.length < 2) return;
    setBusy(true);
    searchRemote(debounced, settings.translator)
      .then((hits) => {
        if (cancelled) return;
        setRemote(hits);
        setBusy(false);
      })
      .catch(() => {
        if (cancelled) return;
        setBusy(false);
        setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced, scope, settings.translator]);

  const hits = scope === "all" && remote ? remote : localHits;
  const showResults = debounced.length >= 2;

  const jump = (h: SearchHit) => {
    openSurah(h.surah, h.ayah);
    document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="search" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading
          eyebrow="جست‌وجوی معنا"
          title="واژه‌ای بجوی، آیه‌ای بیاب"
          desc="در متن عربی و ترجمهٔ فارسی جست‌وجو کن. حالت آفلاین بی‌درنگ در سوره‌های ذخیره‌شده می‌گردد و حالت سراسری، کل قرآن را از منبع برخط می‌خواند."
          action={
            <Segmented
              value={scope}
              onChange={(v) => setScope(v)}
              options={[
                { value: "local", label: "آفلاین · سریع" },
                { value: "all", label: "سراسر قرآن" },
              ]}
            />
          }
        />

        <Reveal className="glass sheen rounded-[26px] p-4 sm:p-5">
          <div className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: "var(--edge)", background: "color-mix(in oklab, var(--color-deep) 40%, transparent)" }}>
            <SearchIcon className="h-4 w-4 shrink-0 text-accent2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="مثلاً: رحمت، صبر، «الحمد»…"
              className="w-full !border-0 !bg-transparent !p-0 text-[15px] outline-none"
              aria-label="جست‌وجو در آیات"
            />
            {busy && <Loader2 className="h-4 w-4 animate-spin text-accent2" />}
            {q && (
              <button className="text-[11px] font-bold text-faint transition hover:text-fg" onClick={() => setQ("")}>
                پاک کردن
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-faint">پیشنهاد:</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" data-on={debounced === s} onClick={() => setQ(s)}>
                {s}
              </button>
            ))}
          </div>

          {showResults && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3 text-[11.5px] text-muted" style={{ borderColor: "var(--edge)" }}>
              <Sparkles className="h-3.5 w-3.5 text-accent2" />
              {fa(hits.length)} نتیجه برای «{debounced}»
              {failed && (
                <span className="flex items-center gap-1.5 text-warn">
                  <WifiOff className="h-3 w-3" /> جست‌وجوی سراسری در دسترس نیست؛ نتایج آفلاین نمایش داده می‌شود.
                </span>
              )}
            </div>
          )}
        </Reveal>

        <div className="mt-5 space-y-3">
          {!showResults && (
            <Empty
              icon={<SearchIcon className="h-6 w-6" />}
              title="از یک واژه شروع کن"
              desc="دست‌کم دو حرف بنویس تا نتایج ظاهر شوند. جست‌وجوی آفلاین، حرکت‌ها و شکل‌های مختلف «ی» و «ک» را یکسان می‌بیند."
            />
          )}

          {showResults && hits.length === 0 && !busy && (
            <Empty
              icon={<WifiOff className="h-6 w-6" />}
              title="نتیجه‌ای یافت نشد"
              desc="در حالت آفلاین تنها سوره‌های ذخیره‌شده جست‌وجو می‌شوند. حالت «سراسر قرآن» را انتخاب کن یا واژهٔ دیگری را امتحان کن."
            />
          )}

          {hits.map((h, i) => {
            const s = SURAHS[h.surah - 1];
            const saved = isBookmarked(h.surah, h.ayah);
            return (
              <Reveal key={`${h.surah}-${h.ayah}-${i}`} delay={Math.min(i * 40, 240)}>
                <article className="glass group rounded-3xl p-4 transition-all duration-300 hover:-translate-y-0.5 sm:p-5">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent2">
                      {s.fa} · آیهٔ {fa(h.ayah)}
                    </span>
                    <span className="text-[10.5px] text-faint">{s.place === "makkah" ? "مکی" : "مدنی"}</span>
                    <div className="mr-auto flex items-center gap-1.5">
                      <button className="btn !px-3 !py-1.5 !text-[11px]" onClick={() => playAyah(h.surah, h.ayah)}>
                        <Play className="h-3 w-3" /> تلاوت
                      </button>
                      <button
                        className={cn("btn !px-3 !py-1.5 !text-[11px]", saved && "!text-accent2")}
                        onClick={() => toggleBookmark({ surah: h.surah, ayah: h.ayah, ar: h.ar, fa: h.fa })}
                      >
                        <Bookmark className={cn("h-3 w-3", saved && "fill-current")} /> نشان
                      </button>
                      <button className="btn btn-primary !px-3 !py-1.5 !text-[11px]" onClick={() => jump(h)}>
                        خواندن <ArrowUpLeft className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  {h.ar && <p className="font-quran text-right text-[clamp(1.05rem,2.3vw,1.5rem)] leading-[2.2]">{highlight(h.ar, debounced)}</p>}
                  <p className={cn("text-[13px] leading-8 text-muted", h.ar && "mt-2")}>{highlight(h.fa, debounced)}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        {showResults && hits.length > 0 && (
          <p className="mt-5 text-center text-[11px] text-faint">
            {scope === "all" ? "منبع: AlQuran Cloud · ترجمهٔ " + settings.translator.replace("fa.", "") : "منبع: کتابخانهٔ آفلاین بیان قرآن"}
            {" · "}
            <button className="underline decoration-dotted" onClick={() => notify("برای دیدن متن کامل، سورهٔ دیگری را از فهرست باز کن.", "info")}>
              راهنمای جست‌وجو
            </button>
          </p>
        )}
      </div>
    </section>
  );
}