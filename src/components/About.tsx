import { BookOpenText, Headphones, Keyboard, Languages, ScrollText, ShieldCheck, Sparkles, WifiOff } from "lucide-react";
import { RECITERS, TRANSLATORS, fa } from "@/data/surahs";
import { OFFLINE_COUNT } from "@/data/quranText";
import { Ornament, Reveal, SectionHeading } from "@/components/ui";

const FEATURES = [
  {
    icon: BookOpenText,
    title: "متن عثمان‌طه با قلم قرآنی",
    body: "اعراب کامل، قلم Amiri Quran و فاصلهٔ سطر قابل تنظیم؛ خواندن طولانی، چشم را خسته نمی‌کند.",
  },
  {
    icon: Languages,
    title: `${fa(TRANSLATORS.length)} ترجمهٔ فارسی`,
    body: "فولادوند، الهی قمشه‌ای، مکارم شیرازی، خرمشاهی و انصاریان؛ با یک انتخاب، ترجمهٔ زیر هر آیه عوض می‌شود.",
  },
  {
    icon: ScrollText,
    title: "تفسیر المیسّر",
    body: "تفسیر موجز عربی برای هر آیه، هنگام اتصال دریافت و در حافظه نگه داشته می‌شود؛ درآمد فارسی سوره‌ها همیشه حاضر است.",
  },
  {
    icon: Headphones,
    title: `${fa(RECITERS.length)} قاری، تلاوت پیوسته`,
    body: "از عفاسی تا عبدالباسط و منشاوی؛ تکرار هر آیه تا هفت بار، تکرار سوره، سرعت دلخواه و پیمایش خودکار متن.",
  },
  {
    icon: WifiOff,
    title: `${fa(OFFLINE_COUNT)} سوره، همیشه آفلاین`,
    body: "سوره‌های کوتاه پرتکرار همراه با ترجمه و درآمد، درون برنامه ذخیره‌اند؛ بقیه پس از نخستین باز شدن، آفلاین می‌شوند.",
  },
  {
    icon: ShieldCheck,
    title: "خصوصی و روی دستگاه تو",
    body: "نشان‌ها، یادداشت‌ها، پیشرفت ختم و تنظیمات، تنها در حافظهٔ مرورگر خودت می‌مانند؛ بدون حساب کاربری و بدون ردیابی.",
  },
];

const KEYS = [
  ["Ctrl + K", "جست‌وجوی سریع سوره و آیه"],
  ["Space", "پخش یا توقف تلاوت"],
  ["→ / ←", "آیهٔ قبل / آیهٔ بعد"],
  ["B", "نشان کردن آیهٔ در حال پخش"],
  ["T", "جابه‌جایی پوستهٔ شب و سپیده"],
  ["M", "بی‌صدا کردن صدا"],
];

export default function About() {
  return (
    <section id="about" className="relative px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionHeading
          eyebrow="دربارهٔ این نسخه"
          title="شیشه، نور و کلام"
          desc="بازطراحی «بیان قرآن» با زبان بصری شیشه‌ای: لایه‌های شفاف، نقش گره‌چینی، درخشش کنترل‌شده و رنگ‌هایی که از خودِ مصحف الهام گرفته‌اند."
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 60}>
              <article className="glass sheen group h-full rounded-[24px] p-5 transition-all duration-300 hover:-translate-y-1.5">
                <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-accent/25 to-accent2/15 text-accent2 transition-transform duration-300 group-hover:scale-110">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="text-[15px] font-extrabold">{f.title}</h3>
                <p className="mt-2 text-[12.5px] leading-8 text-muted">{f.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="glass rounded-[24px] p-6">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-accent2" /> منابع و امانت‌داری
            </h3>
            <ul className="space-y-2.5 text-[12.5px] leading-8 text-muted">
              <li>• متن قرآن: روایت عثمان‌طه (پروژهٔ تنزیل)، ارائه‌شده از طریق AlQuran Cloud.</li>
              <li>• صوت تلاوت: شبکهٔ تحویل محتوای cdn.islamic.network با کیفیت ۱۲۸ و fallback ۶۴ کیلوبیت.</li>
              <li>• ترجمه‌های فارسی و تفسیر المیسّر، اثر مترجمان و ناشران خودشان است و بدون دخل و تصرف نمایش داده می‌شود.</li>
              <li>• ترجمهٔ سوره‌های آفلاین و درآمدهای فارسی، برای مطالعهٔ روان نوشته شده و جایگزین ترجمهٔ رسمی نیست.</li>
              <li>• این یک بازطراحی مستقل و غیرتجاری است؛ برای فتوا و پژوهش تخصصی به منابع چاپی معتبر مراجعه کنید.</li>
            </ul>
          </Reveal>

          <Reveal delay={90} className="glass rounded-[24px] p-6">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
              <Keyboard className="h-4 w-4 text-accent2" /> میان‌برهای صفحه‌کلید
            </h3>
            <div className="space-y-1.5">
              {KEYS.map(([k, d]) => (
                <div key={k} className="flex items-center justify-between rounded-xl px-2 py-1.5 transition hover:bg-fg/5">
                  <span className="text-[12px] text-muted">{d}</span>
                  <kbd className="rounded-lg border px-2 py-1 text-[10.5px] font-bold text-accent2" style={{ borderColor: "var(--edge)" }}>
                    {k}
                  </kbd>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10.5px] leading-6 text-faint">
              میان‌برها هنگام تایپ در کادرهای متنی غیرفعال‌اند تا مزاحم نوشتن نشوند.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative px-4 pb-10 pt-6 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <Ornament className="mb-8" />
        <div className="glass sheen flex flex-col items-center gap-5 rounded-[26px] px-6 py-8 text-center">
          <p className="font-quran text-glow text-[clamp(1.2rem,3vw,1.9rem)] leading-loose text-accent2">
            وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ
          </p>
          <p className="max-w-xl text-[12.5px] leading-8 text-muted">
            و ما از قرآن آنچه را که برای مؤمنان شفا و رحمت است نازل می‌کنیم. — اسراء، آیهٔ ۸۲
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["home", "prayer", "reader", "search", "bookmarks", "khatm", "about"].map((id, i) => (
              <button
                key={id}
                className="chip"
                onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
              >
                {["خانه", "اوقات نماز", "قرائت", "جست‌وجو", "نشان‌ها", "ختم قرآن", "درباره"][i]}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-faint">
            بیان قرآن · نسخهٔ شیشه‌ای — ساخته‌شده با نور، شیشه و احترام به کلام.
          </p>
        </div>
      </div>
    </footer>
  );
}