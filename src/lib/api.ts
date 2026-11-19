import { OFFLINE, FEATURED } from "@/data/quranText";
import { SURAHS, byNumber, globalAyah, type Reciter } from "@/data/surahs";

export type Ayah = { n: number; ar: string; fa: string; global: number; sajda: boolean };
export type SurahPayload = { ayahs: Ayah[]; source: "offline" | "online" | "cache"; intro?: string };

const API = "https://api.alquran.cloud/v1";
const mem = new Map<string, SurahPayload>();
const tafsirMem = new Map<string, string>();

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6]/g;

export function normalize(input: string) {
  return input
    .replace(DIACRITICS, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "ا")
    .replace(/\u0649/g, "ی")
    .replace(/\u064A/g, "ی")
    .replace(/\u0643/g, "ک")
    .replace(/\u0629/g, "ه")
    .replace(/\u200c/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** normalized text + index map back to the original string, for highlighting */
export function normalizeMapped(input: string) {
  let out = "";
  const map: number[] = [];
  let lastSpace = true;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const norm = normalize(ch);
    if (!norm) {
      if (!lastSpace && out.length) {
        out += " ";
        map.push(i);
        lastSpace = true;
      }
      continue;
    }
    for (const c of norm) {
      out += c;
      map.push(i);
      lastSpace = false;
    }
  }
  while (out.endsWith(" ")) {
    out = out.slice(0, -1);
    map.pop();
  }
  return { text: out, map };
}

function cacheGet(key: string): SurahPayload | null {
  const hit = mem.get(key);
  if (hit) return hit;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SurahPayload;
    if (!parsed?.ayahs?.length) return null;
    const value = { ...parsed, source: "cache" as const };
    mem.set(key, value);
    return value;
  } catch {
    return null;
  }
}

function cacheSet(key: string, value: SurahPayload) {
  mem.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full — memory cache still works */
  }
}

export function offlinePayload(n: number): SurahPayload | null {
  const local = OFFLINE[n];
  if (!local) return null;
  return {
    source: "offline",
    intro: local.intro,
    ayahs: local.ar.map((ar, i) => ({
      n: i + 1,
      ar,
      fa: local.fa[i] ?? "",
      global: globalAyah(n, i + 1),
      sajda: false,
    })),
  };
}

async function getJSON(url: string, timeout = 9000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function loadSurah(n: number, translator: string): Promise<SurahPayload> {
  const key = `bq:s:${n}:${translator}`;
  const cached = cacheGet(key);
  if (cached) return cached;

  const local = offlinePayload(n);
  try {
    const data = await getJSON(`${API}/surah/${n}/editions/quran-uthmani,${translator}`);
    const [arabic, persian] = data.data as any[];
    const ayahs: Ayah[] = arabic.ayahs.map((a: any, i: number) => ({
      n: a.numberInSurah,
      ar: a.text,
      fa: persian?.ayahs?.[i]?.text ?? "",
      global: a.number,
      sajda: Boolean(a.sajda),
    }));
    const payload: SurahPayload = { ayahs, source: "online", intro: local?.intro };
    cacheSet(key, payload);
    return payload;
  } catch (err) {
    if (local) return local;
    throw err;
  }
}

export async function loadTafsir(surah: number, ayah: number): Promise<string> {
  const key = `${surah}:${ayah}`;
  const hit = tafsirMem.get(key);
  if (hit) return hit;
  const data = await getJSON(`${API}/ayah/${surah}:${ayah}/ar.muyassar`, 9000);
  const text: string = data?.data?.text ?? "";
  if (!text) throw new Error("empty");
  tafsirMem.set(key, text);
  return text;
}

export type SearchHit = { surah: number; ayah: number; ar: string; fa: string; global: number };

export function searchLocal(query: string): SearchHit[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];
  for (const s of SURAHS) {
    const local = OFFLINE[s.n];
    if (!local) continue;
    local.ar.forEach((ar, i) => {
      const hay = normalize(ar) + " " + normalize(local.fa[i] ?? "");
      if (hay.includes(q))
        hits.push({ surah: s.n, ayah: i + 1, ar, fa: local.fa[i] ?? "", global: globalAyah(s.n, i + 1) });
    });
  }
  for (const f of FEATURED) {
    if (hits.some((h) => h.surah === f.surah && h.ayah === f.ayah)) continue;
    if ((normalize(f.ar) + " " + normalize(f.fa)).includes(q))
      hits.push({ surah: f.surah, ayah: f.ayah, ar: f.ar, fa: f.fa, global: globalAyah(f.surah, f.ayah) });
  }
  return hits;
}

export async function searchRemote(query: string, translator: string): Promise<SearchHit[]> {
  const data = await getJSON(
    `${API}/search/${encodeURIComponent(query)}/all/${translator}`,
    9000,
  );
  const matches = data?.data?.matches ?? [];
  return matches.slice(0, 60).map((m: any) => {
    const surah = m.surah.number as number;
    const local = OFFLINE[surah];
    return {
      surah,
      ayah: m.numberInSurah,
      ar: local?.ar?.[m.numberInSurah - 1] ?? "",
      fa: m.text,
      global: m.number,
    };
  });
}

export function audioUrl(reciter: Reciter, global: number, bitrate?: number) {
  return `https://cdn.islamic.network/quran/audio/${bitrate ?? reciter.bitrate}/${reciter.id}/${global}.mp3`;
}

export function surahOf(global: number) {
  let found = byNumber(1);
  for (const s of SURAHS) if (s.start <= global) found = s;
  return { surah: found.n, ayah: global - found.start + 1 };
}