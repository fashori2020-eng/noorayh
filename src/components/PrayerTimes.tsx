import { useEffect, useMemo, useState } from "react";
import { Bell, BellOff, Clock3, LocateFixed, MapPin, MoonStar, Sun, Sunrise, Sunset } from "lucide-react";
import { fa } from "@/data/surahs";
import { Ornament, Reveal, SectionHeading } from "@/components/ui";

type Place = { name: string; lat: number; lon: number };
type Prayer = { key: string; name: string; time: Date; icon: typeof Sunrise; main?: boolean };
const DEFAULT_PLACE: Place = { name: "بوئنوس آیرس", lat: -34.6037, lon: -58.3816 };
const pad = (n: number) => String(n).padStart(2, "0");

// Solar-position approximation, using standard civil twilight angles for Fajr and Isha.
function solarPrayerTimes(date: Date, place: Place): Prayer[] {
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
  const gamma = (2 * Math.PI / 365) * (day - 1);
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const lat = (place.lat * Math.PI) / 180;
  const hourAngle = (altitude: number) => {
    const a = (altitude * Math.PI) / 180;
    const cos = (Math.sin(a) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI * 4;
  };
  const noon = 720 - 4 * place.lon - eq;
  const toDate = (minutes: number) => new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) + minutes * 60000);
  const sunrise = hourAngle(-0.833);
  const fajr = hourAngle(-18);
  const isha = hourAngle(-17);
  const asrAltitude = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl)))) * 180 / Math.PI;
  const asr = hourAngle(asrAltitude);
  return [
    { key: "fajr", name: "فجر", time: toDate(noon - fajr), icon: Sunrise, main: true },
    { key: "sunrise", name: "طلوع آفتاب", time: toDate(noon - sunrise), icon: Sun },
    { key: "dhuhr", name: "ظهر", time: toDate(noon + 3), icon: Sun, main: true },
    { key: "asr", name: "عصر", time: toDate(noon + asr), icon: Sunset, main: true },
    { key: "maghrib", name: "مغرب", time: toDate(noon + sunrise), icon: Sunset, main: true },
    { key: "isha", name: "عشا", time: toDate(noon + isha), icon: MoonStar, main: true },
  ];
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}
function countdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${fa(Math.floor(total / 3600))}:${fa(pad(Math.floor((total % 3600) / 60)))}:${fa(pad(total % 60))}`;
}

export default function PrayerTimes() {
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [now, setNow] = useState(() => new Date());
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState("");
  const [alerts, setAlerts] = useState(() => localStorage.getItem("bq:prayer-alerts") === "true");
  const prayers = useMemo(() => solarPrayerTimes(now, place), [now.getFullYear(), now.getMonth(), now.getDate(), place]);
  const next = prayers.filter((p) => p.main && p.time.getTime() > now.getTime()).at(0) ?? prayers.find((p) => p.key === "fajr")!;
  const nextTime = next.time.getTime() > now.getTime() ? next.time : new Date(next.time.getTime() + 86400000);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!alerts || !("Notification" in window) || Notification.permission !== "granted") return;
    const check = () => {
      const current = new Date();
      prayers.filter((p) => p.main).forEach((p) => {
        if (Math.abs(current.getTime() - p.time.getTime()) < 15000) {
          new Notification(`وقت نماز ${p.name}`, { body: `اکنون وقت نماز ${p.name} در ${place.name} است.`, tag: `prayer-${p.key}-${current.toDateString()}` });
        }
      });
    };
    const timer = window.setInterval(check, 10000);
    return () => window.clearInterval(timer);
  }, [alerts, prayers, place.name]);

  const locate = () => {
    if (!navigator.geolocation) { setNotice("مکان‌یابی در این مرورگر پشتیبانی نمی‌شود."); return; }
    setLocating(true); setNotice("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPlace({ name: "مکان فعلی", lat: coords.latitude, lon: coords.longitude });
        setLocating(false);
      },
      () => { setNotice("مکان‌یابی انجام نشد؛ زمان‌های بوئنوس آیرس نمایش داده می‌شود."); setLocating(false); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  const toggleAlerts = async () => {
    if (!alerts && "Notification" in window) {
      const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
      if (permission !== "granted") { setNotice("برای یادآوری، اجازهٔ اعلان مرورگر را فعال کنید."); return; }
    } else if (!("Notification" in window)) { setNotice("اعلان در این مرورگر پشتیبانی نمی‌شود."); return; }
    const enabled = !alerts;
    setAlerts(enabled);
    localStorage.setItem("bq:prayer-alerts", String(enabled));
    setNotice(enabled ? "یادآوری نماز فعال شد؛ اعلان‌ها هنگام باز بودن این صفحه ارسال می‌شوند." : "یادآوری نماز خاموش شد.");
  };

  return (
    <section id="prayer" className="relative px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading eyebrow="اوقات شرعی امروز" title="لحظه‌ای برای آرامش" desc="زمان‌های تقریبی نماز بر پایهٔ موقعیت مکانی؛ برای دقت بیشتر، مکان خود را به‌روز کنید." />
        <Reveal>
          <div className="glass sheen relative overflow-hidden rounded-[30px] p-5 sm:p-8">
            <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-accent/15 blur-[80px]" />
            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-accent2"><Clock3 className="h-4 w-4" /> شمارش تا نماز بعدی</div>
                <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">{next.name} <span className="font-normal text-muted">در</span> <span className="font-mono text-accent2">{countdown(nextTime.getTime() - now.getTime())}</span></h3>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><MapPin className="h-3.5 w-3.5" />{place.name} <span className="mx-1 text-faint">·</span>{new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" }).format(now)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn !py-2.5" onClick={locate} disabled={locating}><LocateFixed className="h-4 w-4" />{locating ? "در حال مکان‌یابی…" : "مکان من"}</button>
                <button className="btn !py-2.5" onClick={toggleAlerts}>{alerts ? <Bell className="h-4 w-4 text-accent2" /> : <BellOff className="h-4 w-4" />}{alerts ? "یادآوری روشن" : "یادآوری نماز"}</button>
              </div>
            </div>
            <div className="my-6"><Ornament /></div>
            <div className="relative grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {prayers.map((prayer) => {
                const active = prayer.key === next.key;
                return <div key={prayer.key} className={`rounded-2xl border px-3 py-4 text-center transition ${active ? "border-accent/50 bg-accent/12 shadow-[0_10px_30px_-20px_var(--color-accent)]" : "border-[var(--edge)] bg-fg/[0.025]"}`}>
                  <span className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${active ? "bg-accent/20 text-accent2" : "bg-fg/5 text-muted"}`}><prayer.icon className="h-4 w-4" /></span>
                  <p className="mt-2 text-xs font-semibold text-muted">{prayer.name}</p>
                  <p className={`mt-1 font-mono text-lg font-bold ${active ? "text-accent2" : "text-fg"}`}>{formatTime(prayer.time)}</p>
                  {active && <span className="mt-1 inline-block text-[10px] text-accent">نماز بعدی</span>}
                </div>;
              })}
            </div>
            <p className="relative mt-4 text-[10.5px] leading-6 text-faint">زمان‌ها تقریبی‌اند و با روش محاسبهٔ نجومی عمومی برآورد شده‌اند؛ برای برنامهٔ دقیق محلی، مرجع معتبر شهر خود را بررسی کنید. یادآوری‌ها فقط هنگام باز بودن این صفحه کار می‌کنند.</p>
            {notice && <p role="status" className="relative mt-2 text-xs text-accent2">{notice}</p>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
