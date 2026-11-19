import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search, Sparkles, Play, Bookmark as BookmarkIcon, Shuffle, SunMoon } from "lucide-react";
import { SURAHS, fa } from "@/data/surahs";
import { searchLocal, normalize } from "@/lib/api";
import { useApp } from "@/lib/store";
import { Rosette } from "@/components/ui";
import { cn } from "@/utils/cn";

type Item = {
  key: string;
  kind: "surah" | "ayah" | "action";
  title: string;
  sub: string;
  n?: number;
  run: () => void;
};

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openSurah, playAyah, settings, set, randomize, active } = useApp();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const query = q.trim();
    const nq = normalize(query);
    const goSection = (id: string) => () => {
      onClose();
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
    };
    const actions: Item[] = [
      {
        key: "a-play",
        kind: "action",
        title: "پخش سورهٔ جاری",
        sub: "تلاوت پیوسته از آیهٔ یکم",
        run: () => {
          playAyah(active, 1);
          goSection("reader")();
        },
      },
      {
        key: "a-theme",
        kind: "action",
        title: settings.theme === "night" ? "پوستهٔ سپیده (روشن)" : "پوستهٔ شب (تیره)",
        sub: "تغییر حال‌وهوای نور",
        run: () => set("theme", settings.theme === "night" ? "dawn" : "night"),
      },
      { key: "a-rand", kind: "action", title: "ترکیب رنگ تصادفی", sub: "لهجهٔ تازهٔ شیشه", run: randomize },
      { key: "a-bm", kind: "action", title: "رفتن به نشان‌ها", sub: "آیات ذخیره‌شدهٔ شما", run: goSection("bookmarks") },
      { key: "a-khatm", kind: "action", title: "رفتن به مسیر ختم", sub: "۳۰ جزء، یک مسیر", run: goSection("khatm") },
    ];

    const surahs: Item[] = SURAHS.filter((s) => {
      if (!query) return s.n <= 8 || [36, 55, 67, 94, 112].includes(s.n);
      return (
        String(s.n) === query ||
        fa(s.n) === query ||
        normalize(s.fa).includes(nq) ||
        normalize(s.ar).includes(nq) ||
        normalize(s.meaning).includes(nq)
      );
    })
      .slice(0, 8)
      .map((s) => ({
        key: `s-${s.n}`,
        kind: "surah" as const,
        title: `${fa(s.n)}. سورهٔ ${s.fa}`,
        sub: `${s.ar} · ${fa(s.ayahs)} آیه · ${s.place === "makkah" ? "مکی" : "مدنی"}`,
        n: s.n,
        run: () => {
          openSurah(s.n, 1);
          onClose();
          setTimeout(() => document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" }), 60);
        },
      }));

    const ayahs: Item[] = query.length >= 2
      ? searchLocal(query)
          .slice(0, 6)
          .map((h) => ({
            key: `v-${h.surah}-${h.ayah}`,
            kind: "ayah" as const,
            title: h.fa.slice(0, 88) || h.ar.slice(0, 70),
            sub: `${SURAHS[h.surah - 1].fa} · آیهٔ ${fa(h.ayah)}`,
            run: () => {
              openSurah(h.surah, h.ayah);
              onClose();
              setTimeout(() => document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" }), 60);
            },
          }))
      : [];

    const filteredActions = query
      ? actions.filter((a) => normalize(a.title + a.sub).includes(nq))
      : actions;
    return [...surahs, ...ayahs, ...filteredActions];
  }, [q, openSurah, playAyah, active, settings.theme, set, randomize, onClose]);

  useEffect(() => setCursor(0), [q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => Math.min(items.length - 1, c + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        items[cursor]?.run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items, cursor, onClose]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal>
      <div
        className="absolute inset-0"
        style={{ background: "var(--scrim)", backdropFilter: "blur(8px)" }}
        onClick={onClose}
      />
      <div className="glass sheen anim-rise relative w-full max-w-2xl overflow-hidden rounded-[26px]">
        <div className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: "var(--edge)" }}>
          <Search className="h-4 w-4 text-accent2" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="نام سوره، شماره، یا واژه‌ای از آیات…"
            className="w-full !border-0 !bg-transparent !p-0 text-base outline-none"
          />
          <kbd className="rounded-md bg-fg/10 px-2 py-1 text-[10px] text-muted">ESC</kbd>
        </div>
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-muted">چیزی یافت نشد؛ واژهٔ دیگری را امتحان کنید.</p>
          )}
          {items.map((it, i) => (
            <button
              key={it.key}
              data-idx={i}
              onMouseEnter={() => setCursor(i)}
              onClick={it.run}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition",
                i === cursor ? "bg-accent/15" : "hover:bg-fg/5",
              )}
            >
              {it.kind === "surah" ? (
                <Rosette n={it.n!} size={34} active={i === cursor} />
              ) : (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent2">
                  {it.kind === "ayah" ? <Sparkles className="h-3.5 w-3.5" /> : <ActionIcon k={it.key} />}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{it.title}</span>
                <span className="block truncate text-[11px] text-muted">{it.sub}</span>
              </span>
              {i === cursor && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-accent2" />}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between border-t px-5 py-2.5 text-[10.5px] text-faint" style={{ borderColor: "var(--edge)" }}>
          <span>↑ ↓ حرکت · Enter انتخاب · Esc بستن</span>
          <span>جست‌وجو در متن آفلاین و ۱۱۴ سوره</span>
        </div>
      </div>
    </div>
  );
}

function ActionIcon({ k }: { k: string }) {
  if (k === "a-play") return <Play className="h-3.5 w-3.5" />;
  if (k === "a-theme") return <SunMoon className="h-3.5 w-3.5" />;
  if (k === "a-rand") return <Shuffle className="h-3.5 w-3.5" />;
  return <BookmarkIcon className="h-3.5 w-3.5" />;
}