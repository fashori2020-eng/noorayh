import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpLeft,
  Bookmark as BookmarkIcon,
  CheckSquare,
  Download,
  FileJson,
  Play,
  Square,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useApp, download, type Bookmark } from "@/lib/store";
import { SURAHS, fa } from "@/data/surahs";
import { normalize } from "@/lib/api";
import { Empty, Reveal, SectionHeading } from "@/components/ui";
import { cn } from "@/utils/cn";

const TAGS = ["آیةالکرسی", "آرامش دل", "امید", "گشایش", "شکر", "دعا", "بدون برچسب"];

export default function Bookmarks() {
  const { bookmarks, removeBookmark, removeMany, updateBookmark, openSurah, playAyah, notify } = useApp();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"new" | "old" | "mushaf">("new");
  const [surahFilter, setSurahFilter] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  const surahOptions = useMemo(
    () => Array.from(new Set(bookmarks.map((b) => b.surah))).sort((a, b) => a - b),
    [bookmarks],
  );

  const list = useMemo(() => {
    const nq = normalize(q);
    let out = bookmarks.filter((b) => {
      if (surahFilter && b.surah !== surahFilter) return false;
      if (!nq) return true;
      return normalize(`${b.ar} ${b.fa} ${b.note} ${b.tag} ${SURAHS[b.surah - 1].fa}`).includes(nq);
    });
    out = [...out];
    if (sort === "new") out.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "old") out.sort((a, b) => a.createdAt - b.createdAt);
    if (sort === "mushaf") out.sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
    return out;
  }, [bookmarks, q, sort, surahFilter]);

  const open = bookmarks.find((b) => b.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  useEffect(() => {
    setSelected((s) => s.filter((id) => bookmarks.some((b) => b.id === id)));
  }, [bookmarks]);

  const exportJson = () => {
    download("bayanquran-bookmarks.json", JSON.stringify(bookmarks, null, 2));
    notify("نشان‌ها به صورت JSON ذخیره شد.", "success");
  };
  const exportText = () => {
    const body = bookmarks
      .map((b) => `﴿${b.ar}﴾\n${b.fa}\n— ${SURAHS[b.surah - 1].fa}، آیهٔ ${fa(b.ayah)}${b.note ? `\nیادداشت: ${b.note}` : ""}\n`)
      .join("\n");
    download("bayanquran-bookmarks.txt", body, "text/plain");
    notify("نشان‌ها به صورت متن ذخیره شد.", "success");
  };

  const allSelected = list.length > 0 && selected.length === list.length;

  return (
    <section id="bookmarks" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading
          eyebrow="گنجینهٔ شخصی"
          title="نشان‌ها و یادداشت‌های تو"
          desc="آیاتی که نشان کرده‌ای، همراه با یادداشت و برچسب. جست‌وجو، مرتب‌سازی، انتخاب گروهی و بازگردانی پس از حذف — همه فعال‌اند و روی همین دستگاه ذخیره می‌شوند."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button className="btn !py-2 !text-xs" onClick={exportText} disabled={!bookmarks.length}>
                <Download className="h-3.5 w-3.5" /> خروجی متن
              </button>
              <button className="btn !py-2 !text-xs" onClick={exportJson} disabled={!bookmarks.length}>
                <FileJson className="h-3.5 w-3.5" /> خروجی JSON
              </button>
            </div>
          }
        />

        <Reveal className="glass sheen mb-5 flex flex-wrap items-center gap-2 rounded-[24px] p-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جست‌وجو در نشان‌ها، یادداشت‌ها و برچسب‌ها…"
            className="min-w-[180px] flex-1"
            aria-label="جست‌وجوی نشان‌ها"
          />
          <select value={surahFilter} onChange={(e) => setSurahFilter(Number(e.target.value))} aria-label="پالایش بر پایهٔ سوره">
            <option value={0}>همهٔ سوره‌ها</option>
            {surahOptions.map((n) => (
              <option key={n} value={n}>
                {SURAHS[n - 1].fa}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as any)} aria-label="ترتیب نشان‌ها">
            <option value="new">تازه‌ترین</option>
            <option value="old">قدیمی‌ترین</option>
            <option value="mushaf">ترتیب مصحف</option>
          </select>
          <button
            className="btn !py-2 !text-xs"
            onClick={() => setSelected(allSelected ? [] : list.map((b) => b.id))}
            disabled={!list.length}
          >
            {allSelected ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
            {allSelected ? "لغو انتخاب" : "انتخاب همه"}
          </button>
          {selected.length > 0 && (
            <button
              className="btn !border-danger/50 !bg-danger/12 !py-2 !text-xs !text-danger"
              onClick={() => {
                removeMany(selected);
                setSelected([]);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> حذف {fa(selected.length)} نشان
            </button>
          )}
          <span className="mr-auto rounded-full bg-accent/12 px-3 py-1 text-[11px] font-bold text-accent2">
            {fa(list.length)} نشان
          </span>
        </Reveal>

        {list.length === 0 ? (
          <Empty
            icon={<BookmarkIcon className="h-6 w-6" />}
            title={bookmarks.length ? "چیزی با این پالایه پیدا نشد" : "هنوز نشانی نداری"}
            desc={
              bookmarks.length
                ? "واژهٔ دیگری را جست‌وجو کن یا پالایهٔ سوره را بردار."
                : "کنار هر آیه، نشانک را بزن تا آن آیه با یادداشت و برچسب اینجا نگهداری شود."
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((b, i) => {
              const on = selected.includes(b.id);
              return (
                <Reveal key={b.id} delay={Math.min(i * 45, 250)}>
                  <article
                    className={cn(
                      "glass group flex h-full flex-col rounded-[24px] p-4 transition-all duration-300 hover:-translate-y-1",
                      on && "halo",
                    )}
                  >
                    <header className="mb-3 flex items-center gap-2">
                      <button
                        onClick={() => setSelected((s) => (on ? s.filter((x) => x !== b.id) : [...s, b.id]))}
                        className={cn("grid h-6 w-6 place-items-center rounded-md border transition", on ? "border-transparent bg-accent on-accent" : "text-faint")}
                        style={!on ? { borderColor: "var(--edge)" } : undefined}
                        aria-label="انتخاب نشان"
                      >
                        {on ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                      </button>
                      <span className="rounded-full border border-accent/35 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent2">
                        {SURAHS[b.surah - 1].fa} · {fa(b.ayah)}
                      </span>
                      <span className="chip !cursor-default !text-[10px]">{b.tag}</span>
                      <button
                        className="mr-auto grid h-7 w-7 place-items-center rounded-full text-faint transition hover:text-danger"
                        onClick={() => removeBookmark(b.id)}
                        aria-label="حذف نشان"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </header>

                    <button className="text-right" onClick={() => setOpenId(b.id)}>
                      <p className="font-quran line-clamp-2 text-[1.15rem] leading-[2.1]">{b.ar}</p>
                      <p className="mt-2 line-clamp-2 text-[12.5px] leading-7 text-muted">{b.fa}</p>
                    </button>

                    {b.note && (
                      <p className="mt-3 rounded-xl border-r-2 border-accent2/60 bg-accent/8 px-3 py-2 text-[11.5px] leading-7 text-muted">
                        {b.note}
                      </p>
                    )}

                    <footer className="mt-auto flex items-center gap-1.5 pt-3">
                      <button className="btn !px-3 !py-1.5 !text-[11px]" onClick={() => playAyah(b.surah, b.ayah)}>
                        <Play className="h-3 w-3" /> تلاوت
                      </button>
                      <button
                        className="btn !px-3 !py-1.5 !text-[11px]"
                        onClick={() => {
                          openSurah(b.surah, b.ayah);
                          document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        <ArrowUpLeft className="h-3 w-3" /> در متن
                      </button>
                      <button className="btn btn-primary mr-auto !px-3 !py-1.5 !text-[11px]" onClick={() => setOpenId(b.id)}>
                        جزئیات و یادداشت
                      </button>
                    </footer>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      {open && (
        <DetailDrawer
          bookmark={open}
          onClose={() => setOpenId(null)}
          onChange={(patch) => updateBookmark(open.id, patch)}
          onDelete={() => {
            removeBookmark(open.id);
            setOpenId(null);
          }}
        />
      )}
    </section>
  );
}

function DetailDrawer({
  bookmark,
  onClose,
  onChange,
  onDelete,
}: {
  bookmark: Bookmark;
  onClose: () => void;
  onChange: (patch: Partial<Bookmark>) => void;
  onDelete: () => void;
}) {
  const { openSurah, playAyah } = useApp();
  const s = SURAHS[bookmark.surah - 1];
  return (
    <div className="fixed inset-0 z-[85]">
      <div className="absolute inset-0" style={{ background: "var(--scrim)", backdropFilter: "blur(6px)" }} onClick={onClose} />
      <aside className="glass anim-rise absolute inset-y-0 right-0 flex w-[min(94vw,470px)] flex-col overflow-hidden rounded-l-[28px]">
        <header className="flex items-center justify-between gap-2 border-b px-5 py-4" style={{ borderColor: "var(--edge)" }}>
          <div>
            <p className="text-sm font-extrabold">سورهٔ {s.fa} · آیهٔ {fa(bookmark.ayah)}</p>
            <p className="mt-0.5 text-[10.5px] text-faint">
              ذخیره‌شده در {new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(new Date(bookmark.createdAt))}
            </p>
          </div>
          <button className="btn !px-2.5 !py-1.5" onClick={onClose} aria-label="بستن">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <p className="font-quran text-right text-[1.4rem] leading-[2.3]">{bookmark.ar}</p>
          <p className="border-t pt-4 text-[13px] leading-8 text-muted" style={{ borderColor: "var(--edge)" }}>
            {bookmark.fa}
          </p>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold text-accent2">
              <Tag className="h-3.5 w-3.5" /> برچسب
            </p>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {TAGS.map((t) => (
                <button key={t} className="chip" data-on={bookmark.tag === t} onClick={() => onChange({ tag: t })}>
                  {t}
                </button>
              ))}
            </div>
            <input
              value={bookmark.tag}
              onChange={(e) => onChange({ tag: e.target.value })}
              className="w-full"
              placeholder="برچسب دلخواه…"
              aria-label="برچسب نشان"
            />
          </div>

          <div>
            <p className="mb-2 text-[12px] font-bold text-accent2">یادداشت شخصی</p>
            <textarea
              value={bookmark.note}
              onChange={(e) => onChange({ note: e.target.value })}
              rows={5}
              className="w-full resize-none leading-8"
              placeholder="چرا این آیه را نشان کردی؟ چه زمانی به کارت می‌آید؟"
            />
            <p className="mt-1 text-[10.5px] text-faint">یادداشت بی‌درنگ ذخیره می‌شود.</p>
          </div>
        </div>

        <footer className="grid grid-cols-3 gap-2 border-t p-4" style={{ borderColor: "var(--edge)" }}>
          <button className="btn !py-2 !text-[11.5px]" onClick={() => playAyah(bookmark.surah, bookmark.ayah)}>
            <Play className="h-3.5 w-3.5" /> تلاوت
          </button>
          <button
            className="btn !py-2 !text-[11.5px]"
            onClick={() => {
              openSurah(bookmark.surah, bookmark.ayah);
              onClose();
              document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <ArrowUpLeft className="h-3.5 w-3.5" /> در متن
          </button>
          <button className="btn !border-danger/50 !bg-danger/12 !py-2 !text-[11.5px] !text-danger" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" /> حذف
          </button>
        </footer>
      </aside>
    </div>
  );
}