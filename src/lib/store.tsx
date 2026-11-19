import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { audioUrl, loadSurah, offlinePayload, type SurahPayload } from "@/lib/api";
import { RECITERS, byNumber, fa, globalAyah, type Reciter } from "@/data/surahs";
import { FEATURED } from "@/data/quranText";

export type Settings = {
  arSize: number;
  trSize: number;
  leading: number;
  glass: number;
  glow: number;
  pattern: number;
  rate: number;
  volume: number;
  repeatAyah: number;
  loopSurah: boolean;
  reciter: string;
  translator: string;
  accent: string;
  theme: "night" | "dawn";
  muted: boolean;
  showTranslation: boolean;
  showTafsir: boolean;
  showNumbers: boolean;
  flowing: boolean;
  autoScroll: boolean;
  ornaments: boolean;
};

export const DEFAULTS: Settings = {
  arSize: 34,
  trSize: 16,
  leading: 2.15,
  glass: 55,
  glow: 60,
  pattern: 50,
  rate: 1,
  volume: 85,
  repeatAyah: 1,
  loopSurah: false,
  reciter: "ar.alafasy",
  translator: "fa.fooladvand",
  accent: "emerald",
  theme: "night",
  muted: false,
  showTranslation: true,
  showTafsir: false,
  showNumbers: true,
  flowing: false,
  autoScroll: true,
  ornaments: true,
};

export type Bookmark = {
  id: string;
  surah: number;
  ayah: number;
  ar: string;
  fa: string;
  note: string;
  tag: string;
  createdAt: number;
};

export type Toast = {
  id: number;
  text: string;
  tone: "info" | "success" | "warn" | "danger";
  action?: { label: string; run: () => void };
};

type Khatm = { juz: number[]; goal: number; days: string[]; today: { date: string; count: number } };

const todayKey = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? { ...fallback, ...parsed } : (parsed as T);
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

const SEED_BOOKMARKS: Bookmark[] = [
  {
    id: "seed-kursi",
    surah: 2,
    ayah: 255,
    ar: FEATURED[0].ar,
    fa: FEATURED[0].fa,
    note: "برای آرامش پیش از خواب؛ همراه با آیهٔ ۲۵۶ و ۲۵۷ بخوانم.",
    tag: "آیةالکرسی",
    createdAt: Date.now() - 864e5 * 6,
  },
  {
    id: "seed-qalb",
    surah: 13,
    ayah: 28,
    ar: FEATURED[1].ar,
    fa: FEATURED[1].fa,
    note: "یادآوری روزهای شلوغ کاری.",
    tag: "آرامش دل",
    createdAt: Date.now() - 864e5 * 3,
  },
  {
    id: "seed-yusr",
    surah: 94,
    ayah: 6,
    ar: FEATURED[5].ar,
    fa: FEATURED[5].fa,
    note: "",
    tag: "گشایش",
    createdAt: Date.now() - 864e5,
  },
];

const SEED_KHATM: Khatm = {
  juz: [28, 29, 30],
  goal: 20,
  days: [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(5)],
  today: { date: todayKey(), count: 8 },
};

export function download(filename: string, text: string, mime = "application/json") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

type Ctx = {
  settings: Settings;
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetSettings: () => void;
  randomize: () => void;
  reciter: Reciter;

  active: number;
  payload: SurahPayload | null;
  loading: boolean;
  loadError: boolean;
  openSurah: (n: number, ayah?: number) => void;
  retry: () => void;
  focus: { ayah: number; nonce: number } | null;
  setFocusAyah: (ayah: number) => void;

  playing: boolean;
  audioLoading: boolean;
  audioError: boolean;
  current: { surah: number; ayah: number } | null;
  time: number;
  duration: number;
  playAyah: (surah: number, ayah: number) => void;
  togglePlay: () => void;
  step: (delta: number) => void;
  seek: (t: number) => void;
  stop: () => void;

  bookmarks: Bookmark[];
  toggleBookmark: (a: { surah: number; ayah: number; ar: string; fa: string }) => void;
  isBookmarked: (surah: number, ayah: number) => boolean;
  updateBookmark: (id: string, patch: Partial<Bookmark>) => void;
  removeBookmark: (id: string) => void;
  removeMany: (ids: string[]) => void;

  khatm: Khatm;
  toggleJuz: (n: number) => void;
  setGoal: (n: number) => void;
  resetKhatm: () => void;
  streak: number;

  lastRead: { surah: number; ayah: number } | null;
  toasts: Toast[];
  notify: (text: string, tone?: Toast["tone"], action?: Toast["action"]) => void;
  dismiss: (id: number) => void;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp outside provider");
  return ctx;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => load("bq:settings", DEFAULTS));
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => load<Bookmark[]>("bq:bookmarks", SEED_BOOKMARKS));
  const [khatm, setKhatm] = useState<Khatm>(() => load("bq:khatm", SEED_KHATM));
  const [lastRead, setLastRead] = useState<{ surah: number; ayah: number } | null>(() =>
    load<{ surah: number; ayah: number } | null>("bq:last", { surah: 94, ayah: 1 }),
  );

  const [active, setActive] = useState(() => load<{ surah: number }>("bq:last", { surah: 94 }).surah ?? 94);
  const [payload, setPayload] = useState<SurahPayload | null>(() => offlinePayload(94));
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [focus, setFocus] = useState<{ ayah: number; nonce: number } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [current, setCurrent] = useState<{ surah: number; ayah: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  if (!audioRef.current && typeof window !== "undefined") {
    audioRef.current = new Audio();
    audioRef.current.preload = "auto";
  }
  const repeatCount = useRef(0);
  const triedFallback = useRef(false);
  const toastId = useRef(1);

  const reciter = useMemo(
    () => RECITERS.find((r) => r.id === settings.reciter) ?? RECITERS[0],
    [settings.reciter],
  );

  const notify = useCallback((text: string, tone: Toast["tone"] = "info", action?: Toast["action"]) => {
    const id = toastId.current++;
    setToasts((t) => [...t.slice(-3), { id, text, tone, action }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 7000 : 4200);
  }, []);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const set = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  /* ---------- persistence + live css tokens ---------- */
  useEffect(() => {
    save("bq:settings", settings);
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.accent = settings.accent;
    root.style.setProperty("--ar-size", `${settings.arSize}px`);
    root.style.setProperty("--tr-size", `${settings.trSize}px`);
    root.style.setProperty("--ar-leading", String(settings.leading));
    root.style.setProperty("--glass-alpha", String((settings.glass / 100) * (settings.theme === "dawn" ? 0.95 : 0.16)));
    root.style.setProperty("--glow", String(settings.glow / 100));
    root.style.setProperty("--pattern", String((settings.pattern / 100) * (settings.ornaments ? 1 : 0)));
  }, [settings]);

  useEffect(() => save("bq:bookmarks", bookmarks), [bookmarks]);
  useEffect(() => save("bq:khatm", khatm), [khatm]);
  useEffect(() => {
    if (lastRead) save("bq:last", lastRead);
  }, [lastRead]);

  /* ---------- surah loading ---------- */
  useEffect(() => {
    let cancelled = false;
    const local = offlinePayload(active);
    setLoading(true);
    setLoadError(false);
    if (local) setPayload(local);
    loadSurah(active, settings.translator)
      .then((p) => {
        if (cancelled) return;
        setPayload(p);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoading(false);
        if (!local) {
          setPayload(null);
          setLoadError(true);
        } else {
          setPayload(local);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [active, settings.translator, reloadKey]);

  const logAyah = useCallback(() => {
    setKhatm((k) => {
      const date = todayKey();
      const base = k.today.date === date ? k.today : { date, count: 0 };
      const count = base.count + 1;
      const days = count >= k.goal && !k.days.includes(date) ? [...k.days, date] : k.days;
      return { ...k, today: { date, count }, days };
    });
  }, []);

  const openSurah = useCallback((n: number, ayah?: number) => {
    setActive(n);
    setLastRead({ surah: n, ayah: ayah ?? 1 });
    if (ayah) setFocus({ ayah, nonce: Date.now() });
  }, []);

  const setFocusAyah = useCallback((ayah: number) => setFocus({ ayah, nonce: Date.now() }), []);

  /* ---------- audio plumbing ---------- */
  const live = useRef({ current, settings, payload });
  live.current = { current, settings, payload };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => {
      setDuration(audio.duration || 0);
      setAudioLoading(false);
    };
    const onWaiting = () => setAudioLoading(true);
    const onPlaying = () => {
      setAudioLoading(false);
      setAudioError(false);
    };
    const onError = () => {
      const st = live.current;
      if (!st.current) return;
      const rec = RECITERS.find((r) => r.id === st.settings.reciter) ?? RECITERS[0];
      if (!triedFallback.current && rec.bitrate !== 64) {
        triedFallback.current = true;
        audio.src = audioUrl(rec, globalAyah(st.current.surah, st.current.ayah), 64);
        audio.load();
        if (st.settings.muted) audio.muted = true;
        void audio.play().catch(() => undefined);
        return;
      }
      setAudioLoading(false);
      setAudioError(true);
      setPlaying(false);
      notify("دریافت صوت تلاوت ممکن نشد؛ اتصال شبکه را بررسی کنید.", "warn");
    };
    const onEnded = () => {
      const st = live.current;
      if (!st.current) return;
      const total = byNumber(st.current.surah).ayahs;
      if (repeatCount.current + 1 < st.settings.repeatAyah) {
        repeatCount.current += 1;
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
        return;
      }
      repeatCount.current = 0;
      if (st.current.ayah < total) {
        setCurrent({ surah: st.current.surah, ayah: st.current.ayah + 1 });
        setLastRead({ surah: st.current.surah, ayah: st.current.ayah + 1 });
        logAyah();
      } else if (st.settings.loopSurah) {
        setCurrent({ surah: st.current.surah, ayah: 1 });
      } else {
        setPlaying(false);
        notify(`پایان سورهٔ ${byNumber(st.current.surah).fa}.`, "success");
      }
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, [logAyah, notify]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    triedFallback.current = false;
    setTime(0);
    setDuration(0);
    setAudioError(false);
    setAudioLoading(true);
    audio.src = audioUrl(reciter, globalAyah(current.surah, current.ayah));
    audio.playbackRate = settings.rate;
    audio.volume = settings.volume / 100;
    audio.muted = settings.muted;
    audio.load();
    if (playing) void audio.play().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, reciter]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      const p = audio.play();
      if (p) p.catch(() => setAudioLoading(false));
    } else audio.pause();
  }, [playing, current]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = settings.rate;
    audio.volume = settings.volume / 100;
    audio.muted = settings.muted;
  }, [settings.rate, settings.volume, settings.muted]);

  const playAyah = useCallback(
    (surah: number, ayah: number) => {
      repeatCount.current = 0;
      if (surah !== live.current.current?.surah || ayah !== live.current.current?.ayah) {
        setCurrent({ surah, ayah });
        setPlaying(true);
      } else {
        setPlaying((p) => !p);
      }
      if (live.current.current?.surah !== surah) openSurah(surah, ayah);
      setLastRead({ surah, ayah });
      logAyah();
    },
    [logAyah, openSurah],
  );

  const togglePlay = useCallback(() => {
    if (!live.current.current) {
      playAyah(active, 1);
      return;
    }
    setPlaying((p) => !p);
  }, [active, playAyah]);

  const step = useCallback(
    (delta: number) => {
      const st = live.current;
      const cur = st.current ?? { surah: active, ayah: 0 };
      const total = byNumber(cur.surah).ayahs;
      let surah = cur.surah;
      let ayah = cur.ayah + delta;
      if (ayah < 1) {
        if (surah === 1) return;
        surah -= 1;
        ayah = byNumber(surah).ayahs;
        openSurah(surah, ayah);
      } else if (ayah > total) {
        if (surah === 114) return;
        surah += 1;
        ayah = 1;
        openSurah(surah, ayah);
      }
      repeatCount.current = 0;
      setCurrent({ surah, ayah });
      setLastRead({ surah, ayah });
    },
    [active, openSurah],
  );

  const seek = useCallback((t: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(t)) return;
    audio.currentTime = t;
    setTime(t);
  }, []);

  const stop = useCallback(() => {
    setPlaying(false);
    setCurrent(null);
    audioRef.current?.pause();
  }, []);

  /* ---------- bookmarks ---------- */
  const isBookmarked = useCallback(
    (surah: number, ayah: number) => bookmarks.some((b) => b.surah === surah && b.ayah === ayah),
    [bookmarks],
  );

  const toggleBookmark = useCallback(
    (a: { surah: number; ayah: number; ar: string; fa: string }) => {
      const exists = bookmarks.find((b) => b.surah === a.surah && b.ayah === a.ayah);
      if (exists) {
        setBookmarks((list) => list.filter((b) => b.id !== exists.id));
        notify(`نشان ${byNumber(a.surah).fa} · آیهٔ ${fa(a.ayah)} برداشته شد.`, "warn", {
          label: "بازگردانی",
          run: () => setBookmarks((cur) => [exists, ...cur.filter((b) => b.id !== exists.id)]),
        });
        return;
      }
      const item: Bookmark = {
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        surah: a.surah,
        ayah: a.ayah,
        ar: a.ar,
        fa: a.fa,
        note: "",
        tag: "بدون برچسب",
        createdAt: Date.now(),
      };
      setBookmarks((list) => [item, ...list]);
      notify("آیه به نشان‌ها افزوده شد.", "success");
    },
    [bookmarks, notify],
  );

  const updateBookmark = useCallback((id: string, patch: Partial<Bookmark>) => {
    setBookmarks((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);

  const removeBookmark = useCallback(
    (id: string) => {
      const item = bookmarks.find((b) => b.id === id);
      if (!item) return;
      setBookmarks((list) => list.filter((b) => b.id !== id));
      notify("نشان حذف شد.", "warn", {
        label: "بازگردانی",
        run: () => setBookmarks((cur) => [item, ...cur.filter((b) => b.id !== item.id)]),
      });
    },
    [bookmarks, notify],
  );

  const removeMany = useCallback(
    (ids: string[]) => {
      const removed = bookmarks.filter((b) => ids.includes(b.id));
      if (!removed.length) return;
      setBookmarks((list) => list.filter((b) => !ids.includes(b.id)));
      notify(`${fa(removed.length)} نشان حذف شد.`, "warn", {
        label: "بازگردانی",
        run: () => setBookmarks((cur) => [...removed, ...cur.filter((b) => !ids.includes(b.id))]),
      });
    },
    [bookmarks, notify],
  );

  /* ---------- khatm ---------- */
  const toggleJuz = useCallback((n: number) => {
    setKhatm((k) => ({
      ...k,
      juz: k.juz.includes(n) ? k.juz.filter((j) => j !== n) : [...k.juz, n].sort((a, b) => a - b),
    }));
  }, []);
  const setGoal = useCallback((n: number) => setKhatm((k) => ({ ...k, goal: n })), []);
  const resetKhatm = useCallback(() => {
    const prev = khatm;
    setKhatm((k) => ({ ...k, juz: [], today: { date: todayKey(), count: 0 } }));
    notify("پیشرفت ختم بازنشانی شد.", "warn", { label: "بازگردانی", run: () => setKhatm(prev) });
  }, [khatm, notify]);

  const streak = useMemo(() => {
    const set = new Set(khatm.days);
    let count = 0;
    for (let i = 0; i < 400; i++) {
      const key = daysAgo(i);
      if (set.has(key)) count++;
      else if (i > 0) break;
    }
    return count;
  }, [khatm.days]);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULTS);
    notify("تنظیمات به حالت پیش‌فرض بازگشت.", "info");
  }, [notify]);

  const randomize = useCallback(() => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setSettings((s) => ({
      ...s,
      arSize: 28 + Math.floor(Math.random() * 20),
      trSize: 14 + Math.floor(Math.random() * 8),
      leading: Number((1.8 + Math.random() * 1.1).toFixed(2)),
      glow: 30 + Math.floor(Math.random() * 70),
      pattern: 20 + Math.floor(Math.random() * 80),
      glass: 25 + Math.floor(Math.random() * 70),
      accent: pick(["emerald", "lapis", "orchid", "amber", "teal"]),
    }));
    notify("ترکیب تازه‌ای از نور و رنگ ساخته شد.", "success");
  }, [notify]);

  const value: Ctx = {
    settings,
    set,
    resetSettings,
    randomize,
    reciter,
    active,
    payload,
    loading,
    loadError,
    openSurah,
    retry: () => setReloadKey((k) => k + 1),
    focus,
    setFocusAyah,
    playing,
    audioLoading,
    audioError,
    current,
    time,
    duration,
    playAyah,
    togglePlay,
    step,
    seek,
    stop,
    bookmarks,
    toggleBookmark,
    isBookmarked,
    updateBookmark,
    removeBookmark,
    removeMany,
    khatm,
    toggleJuz,
    setGoal,
    resetKhatm,
    streak,
    lastRead,
    toasts,
    notify,
    dismiss,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}