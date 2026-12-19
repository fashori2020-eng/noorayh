import { useEffect, useState } from "react";
import { BookOpen, Menu, Moon, Search, Sun, Volume2, VolumeX, X, Play } from "lucide-react";
import { useApp } from "@/lib/store";
import { byNumber, fa } from "@/data/surahs";
import { cn } from "@/utils/cn";

const LINKS = [
  { id: "home", label: "خانه" },
  { id: "prayer", label: "اوقات نماز" },
  { id: "reader", label: "قرائت" },
  { id: "search", label: "جست‌وجو" },
  { id: "bookmarks", label: "نشان‌ها" },
  { id: "khatm", label: "ختم قرآن" },
  { id: "about", label: "درباره" },
];

export default function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { settings, set, lastRead, playAyah, openSurah, playing } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const probe = window.innerHeight * 0.32;
      let current = "home";
      for (const l of LINKS) {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top <= probe) current = l.id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resume = () => {
    const s = lastRead?.surah ?? 94;
    const a = lastRead?.ayah ?? 1;
    openSurah(s, a);
    playAyah(s, a);
    go("reader");
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "py-2" : "py-3.5",
      )}
    >
      <div className="mx-auto max-w-[1500px] px-3 sm:px-6">
        <div
          className={cn(
            "glass sheen flex items-center gap-3 rounded-[22px] px-3 py-2 transition-all duration-500 sm:px-4",
            scrolled && "shadow-2xl",
          )}
        >
          <button onClick={() => go("home")} className="group flex items-center gap-2.5" aria-label="بیان قرآن، خانه">
            <span className="relative grid h-10 w-10 place-items-center">
              <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full text-accent2" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="10" y="10" width="28" height="28" rx="5" />
                <rect x="10" y="10" width="28" height="28" rx="5" transform="rotate(45 24 24)" />
              </svg>
              <BookOpen className="relative h-4 w-4 text-accent2 transition group-hover:scale-110" />
            </span>
            <span className="text-right leading-none">
              <span className="block font-naskh text-lg font-bold tracking-tight">بیان قرآن</span>
              <span className="mt-0.5 block text-[10px] font-medium text-faint">تلاوت · ترجمه · تفسیر</span>
            </span>
          </button>

          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors",
                  activeSection === l.id ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                {activeSection === l.id && (
                  <span className="absolute inset-0 rounded-full border border-accent/40 bg-accent/12" />
                )}
                <span className="relative">{l.label}</span>
              </button>
            ))}
          </nav>

          <div className="mr-auto flex items-center gap-1.5 lg:mr-0">
            <button
              onClick={onOpenPalette}
              className="hidden items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold text-muted transition hover:text-fg sm:flex"
              style={{ borderColor: "var(--edge)" }}
            >
              <Search className="h-3.5 w-3.5" />
              جست‌وجوی سوره
              <kbd className="rounded-md bg-fg/10 px-1.5 py-0.5 text-[10px] tracking-tight">Ctrl K</kbd>
            </button>
            <IconToggle
              label={settings.muted ? "صدا خاموش است" : "صدا روشن است"}
              onClick={() => set("muted", !settings.muted)}
              tone={settings.muted ? "danger" : "accent"}
            >
              {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </IconToggle>
            <IconToggle
              label={settings.theme === "night" ? "پوستهٔ شب" : "پوستهٔ سپیده"}
              onClick={() => set("theme", settings.theme === "night" ? "dawn" : "night")}
            >
              {settings.theme === "night" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </IconToggle>
            <button onClick={resume} className="btn btn-primary hidden !px-4 !py-2 md:inline-flex">
              <Play className="h-3.5 w-3.5" />
              {playing ? "در حال تلاوت" : "ادامهٔ تلاوت"}
              <span className="hidden text-[11px] opacity-80 xl:inline">
                {byNumber(lastRead?.surah ?? 94).fa} · {fa(lastRead?.ayah ?? 1)}
              </span>
            </button>
            <button
              className="grid h-9 w-9 place-items-center rounded-full border text-muted lg:hidden"
              style={{ borderColor: "var(--edge)" }}
              onClick={() => setMenu((m) => !m)}
              aria-label="فهرست"
            >
              {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menu && (
          <div className="glass anim-rise mt-2 grid grid-cols-2 gap-1.5 rounded-[22px] p-3 lg:hidden">
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-right text-sm font-semibold transition",
                  activeSection === l.id ? "bg-accent/15 text-accent2" : "text-muted hover:bg-fg/5",
                )}
              >
                {l.label}
              </button>
            ))}
            <button onClick={resume} className="btn btn-primary col-span-2 mt-1">
              <Play className="h-3.5 w-3.5" /> ادامهٔ تلاوت
            </button>
            <button onClick={onOpenPalette} className="btn col-span-2">
              <Search className="h-3.5 w-3.5" /> جست‌وجوی سریع
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

function IconToggle({
  children,
  onClick,
  label,
  tone = "accent",
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  tone?: "accent" | "danger";
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 hover:scale-105",
        tone === "danger" ? "border-danger/50 bg-danger/12 text-danger" : "border-accent/35 bg-accent/10 text-accent2",
      )}
    >
      {children}
    </button>
  );
}