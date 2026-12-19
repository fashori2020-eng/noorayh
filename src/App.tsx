import { useEffect, useState } from "react";
import { AppProvider, useApp } from "@/lib/store";
import Background from "@/components/Background";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PrayerTimes from "@/components/PrayerTimes";
import Reader from "@/components/Reader";
import SearchSection from "@/components/SearchSection";
import Bookmarks from "@/components/Bookmarks";
import Khatm from "@/components/Khatm";
import About, { Footer } from "@/components/About";
import Player from "@/components/Player";
import Toasts from "@/components/Toasts";
import CommandPalette from "@/components/CommandPalette";
import { cn } from "@/utils/cn";

function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        setPct(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div
        className="h-full origin-right bg-gradient-to-l from-accent via-accent2 to-accent transition-[width] duration-150"
        style={{ width: `${pct}%`, boxShadow: "0 0 14px color-mix(in oklab, var(--color-accent2) 70%, transparent)" }}
      />
    </div>
  );
}

function Shell() {
  const { current, settings, set, togglePlay, step, openSurah, payload, active, toggleBookmark, notify } = useApp();
  const [palette, setPalette] = useState(false);

  // deep link: #v-2-255
  useEffect(() => {
    const m = /^#v-(\d+)-(\d+)$/.exec(location.hash);
    if (!m) return;
    const s = Math.min(114, Math.max(1, Number(m[1])));
    const a = Math.max(1, Number(m[2]));
    openSurah(s, a);
    setTimeout(() => document.getElementById("reader")?.scrollIntoView({ behavior: "smooth" }), 500);
  }, [openSurah]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (typing || palette) return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight") {
        step(-1);
      } else if (e.key === "ArrowLeft") {
        step(1);
      } else if (e.key.toLowerCase() === "t") {
        set("theme", settings.theme === "night" ? "dawn" : "night");
      } else if (e.key.toLowerCase() === "m") {
        set("muted", !settings.muted);
      } else if (e.key.toLowerCase() === "b") {
        const target = current ?? { surah: active, ayah: 1 };
        const ayah = payload?.ayahs.find((a) => a.n === target.ayah);
        if (ayah) toggleBookmark({ surah: target.surah, ayah: target.ayah, ar: ayah.ar, fa: ayah.fa });
        else notify("ابتدا آیه‌ای را برای نشان کردن انتخاب کن.", "info");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palette, settings.theme, settings.muted, set, togglePlay, step, current, active, payload, toggleBookmark, notify]);

  return (
    <div className="relative min-h-screen">
      <Background />
      <ScrollProgress />
      <Header onOpenPalette={() => setPalette(true)} />
      <main className={cn(current ? "pb-36" : "pb-10")}>
        <Hero />
        <PrayerTimes />
        <Reader />
        <SearchSection />
        <Bookmarks />
        <Khatm />
        <About />
      </main>
      <Footer />
      <Player />
      <Toasts />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}