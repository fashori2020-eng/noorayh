import { Download, Gauge, Mic, Palette, RotateCcw, Shuffle, SlidersHorizontal, Type, Sparkles } from "lucide-react";
import { useApp, download } from "@/lib/store";
import { ACCENTS, RECITERS, TRANSLATORS, fa } from "@/data/surahs";
import { Field, Segmented, Slider, Stepper, Switch } from "@/components/ui";
import { cn } from "@/utils/cn";

function Group({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border-t pt-3.5 first:border-t-0 first:pt-0" style={{ borderColor: "var(--edge)" }}>
      <h4 className="mb-2.5 flex items-center gap-2 text-[11px] font-extrabold tracking-wide text-accent2">
        {icon}
        {title}
      </h4>
      <div className="space-y-2.5">{children}</div>
    </section>
  );
}

export default function ControlsRail() {
  const { settings, set, resetSettings, randomize, notify, reciter } = useApp();

  return (
    <aside className="glass sheen flex max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-[26px]">
      <header className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-extrabold">
            <SlidersHorizontal className="h-4 w-4 text-accent2" /> تنظیمات زنده
          </h3>
          <p className="mt-1 text-[10.5px] text-faint">هر تغییر، بی‌درنگ روی صفحه می‌نشیند</p>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/12 text-accent2">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-4">
        <Group title="قلم و صفحه" icon={<Type className="h-3.5 w-3.5" />}>
          <Slider label="اندازهٔ متن عربی" value={settings.arSize} min={20} max={58} onChange={(v) => set("arSize", v)} />
          <Slider label="اندازهٔ ترجمه" value={settings.trSize} min={12} max={26} onChange={(v) => set("trSize", v)} />
          <Slider
            label="فاصلهٔ سطرهای قرآن"
            value={settings.leading}
            min={1.6}
            max={3.2}
            step={0.05}
            onChange={(v) => set("leading", v)}
            format={(v) => fa(v.toFixed(2))}
          />
          <div className="rounded-2xl border px-2.5 py-1.5" style={{ borderColor: "var(--edge)" }}>
            <Switch label="نمایش ترجمهٔ فارسی" checked={settings.showTranslation} onChange={(v) => set("showTranslation", v)} />
            <Switch label="شمارهٔ آیه در متن" checked={settings.showNumbers} onChange={(v) => set("showNumbers", v)} />
            <Switch label="متن پیوستهٔ مصحف" checked={settings.flowing} onChange={(v) => set("flowing", v)} />
            <Switch label="تفسیر خودکار آیات" checked={settings.showTafsir} onChange={(v) => set("showTafsir", v)} />
            <Switch label="پیمایش خودکار با تلاوت" checked={settings.autoScroll} onChange={(v) => set("autoScroll", v)} />
          </div>
        </Group>

        <Group title="نور، شیشه و نقش" icon={<Palette className="h-3.5 w-3.5" />}>
          <Slider label="شفافیت شیشه" value={settings.glass} min={0} max={100} onChange={(v) => set("glass", v)} format={(v) => `${fa(v)}٪`} />
          <Slider label="شدت درخشش" value={settings.glow} min={0} max={100} onChange={(v) => set("glow", v)} format={(v) => `${fa(v)}٪`} />
          <Slider label="چگالی نقش گره‌چینی" value={settings.pattern} min={0} max={100} onChange={(v) => set("pattern", v)} format={(v) => `${fa(v)}٪`} />
          <Switch label="نقش‌مایهٔ پس‌زمینه" checked={settings.ornaments} onChange={(v) => set("ornaments", v)} />
          <div>
            <span className="mb-1.5 block text-[12px] font-semibold text-muted">لهجهٔ رنگی</span>
            <div className="flex items-center gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => set("accent", a.id)}
                  title={a.name}
                  aria-label={`لهجهٔ ${a.name}`}
                  className={cn(
                    "h-8 w-8 rounded-full border-2 transition-transform duration-200 hover:scale-110",
                    settings.accent === a.id ? "border-fg scale-110" : "border-transparent",
                  )}
                  style={{ background: `linear-gradient(135deg, ${a.a}, ${a.b})` }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-muted">پوسته</span>
            <Segmented
              size="sm"
              value={settings.theme}
              onChange={(v) => set("theme", v)}
              options={[
                { value: "night", label: "شب" },
                { value: "dawn", label: "سپیده" },
              ]}
            />
          </div>
        </Group>

        <Group title="تلاوت و صوت" icon={<Mic className="h-3.5 w-3.5" />}>
          <Field label="قاری">
            <select value={settings.reciter} onChange={(e) => set("reciter", e.target.value)} className="w-full">
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>
          <p className="-mt-1 text-[10.5px] text-faint">{reciter.style}</p>
          <Slider
            label="سرعت تلاوت"
            value={settings.rate}
            min={0.5}
            max={2}
            step={0.05}
            onChange={(v) => set("rate", v)}
            format={(v) => `${fa(v.toFixed(2))}×`}
          />
          <Slider label="بلندی صدا" value={settings.volume} min={0} max={100} onChange={(v) => set("volume", v)} format={(v) => `${fa(v)}٪`} />
          <Stepper label="تکرار هر آیه" value={settings.repeatAyah} min={1} max={7} onChange={(v) => set("repeatAyah", v)} suffix="بار" />
          <div className="rounded-2xl border px-2.5 py-1.5" style={{ borderColor: "var(--edge)" }}>
            <Switch label="تکرار کل سوره" checked={settings.loopSurah} onChange={(v) => set("loopSurah", v)} />
            <Switch label="بی‌صدا" checked={settings.muted} onChange={(v) => set("muted", v)} />
          </div>
        </Group>

        <Group title="ترجمه" icon={<Gauge className="h-3.5 w-3.5" />}>
          <Field label="مترجم فارسی">
            <select value={settings.translator} onChange={(e) => set("translator", e.target.value)} className="w-full">
              {TRANSLATORS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <p className="text-[10.5px] leading-6 text-faint">
            متن‌های آفلاین با ترجمهٔ پیش‌فرض نمایش داده می‌شوند؛ ترجمه‌های دیگر هنگام اتصال به اینترنت دریافت می‌شوند.
          </p>
        </Group>
      </div>

      <footer className="grid grid-cols-3 gap-1.5 border-t p-3" style={{ borderColor: "var(--edge)" }}>
        <button className="btn !px-2 !py-2 !text-[11px]" onClick={resetSettings} title="بازنشانی تنظیمات">
          <RotateCcw className="h-3.5 w-3.5" /> بازنشانی
        </button>
        <button className="btn !px-2 !py-2 !text-[11px]" onClick={randomize} title="ترکیب تصادفی">
          <Shuffle className="h-3.5 w-3.5" /> تصادفی
        </button>
        <button
          className="btn btn-primary !px-2 !py-2 !text-[11px]"
          onClick={() => {
            download("bayanquran-settings.json", JSON.stringify(settings, null, 2));
            notify("تنظیمات شما به صورت پرونده ذخیره شد.", "success");
          }}
          title="خروجی تنظیمات"
        >
          <Download className="h-3.5 w-3.5" /> خروجی
        </button>
      </footer>
    </aside>
  );
}