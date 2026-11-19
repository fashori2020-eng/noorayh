import { useEffect, useRef, type ReactNode } from "react";
import { fa } from "@/data/surahs";
import { cn } from "@/utils/cn";

export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: any;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("is-in");
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as any} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

export function Rosette({ n, size = 40, active = false }: { n: number | string; size?: number; active?: boolean }) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" aria-hidden>
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          className={active ? "text-accent2" : "text-accent"}
          opacity={active ? 0.95 : 0.55}
        >
          <rect x="9" y="9" width="30" height="30" rx="4" transform="rotate(0 24 24)" />
          <rect x="9" y="9" width="30" height="30" rx="4" transform="rotate(45 24 24)" />
        </g>
        {active && <circle cx="24" cy="24" r="15" fill="currentColor" className="text-accent" opacity="0.18" />}
      </svg>
      <span className="relative text-[0.72em] font-bold tabular-nums" style={{ fontSize: size * 0.32 }}>
        {typeof n === "number" ? fa(n) : n}
      </span>
    </span>
  );
}

export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 text-accent2/70", className)} aria-hidden>
      <span className="hairline h-px w-24 sm:w-40" />
      <svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)" />
        <rect x="12" y="12" width="16" height="16" />
        <circle cx="20" cy="20" r="3.2" />
      </svg>
      <span className="hairline h-px w-24 sm:w-40" />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-[11px] font-bold tracking-wide text-accent2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent2" />
          {eyebrow}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
        {desc && <p className="mt-3 text-sm leading-8 text-muted sm:text-base">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="block select-none">
      <span className="mb-1 flex items-center justify-between text-[12px] font-semibold">
        <span className="text-muted">{label}</span>
        <span className="rounded-md bg-accent/12 px-1.5 py-0.5 font-bold tabular-nums text-accent2">
          {format ? format(value) : fa(value)}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as any]: `${fill}%` }}
        aria-label={label}
      />
    </label>
  );
}

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl px-1 py-1.5 text-[12.5px] font-semibold text-muted transition hover:text-fg"
    >
      <span>{label}</span>
      <span
        className={cn(
          "relative h-5 w-9 rounded-full border transition-all duration-300",
          checked ? "border-transparent bg-gradient-to-l from-accent to-accent2" : "bg-fg/10",
        )}
        style={!checked ? { borderColor: "var(--edge)" } : undefined}
      >
        <span
          className={cn(
            "absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all duration-300",
            checked ? "right-0.5" : "right-[18px]",
          )}
        />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = "md",
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div
      className="inline-flex rounded-full p-1"
      style={{ background: "color-mix(in oklab, var(--color-deep) 55%, transparent)", border: "1px solid var(--edge)" }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full font-bold transition-all duration-200",
            size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs",
            value === o.value
              ? "bg-gradient-to-l from-accent to-accent2 on-accent shadow"
              : "text-muted hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[12px] font-semibold text-muted">{label}</span>
      <div className="flex items-center gap-1 rounded-full border px-1 py-0.5" style={{ borderColor: "var(--edge)" }}>
        <button
          type="button"
          className="grid h-6 w-6 place-items-center rounded-full text-sm font-bold text-accent2 transition hover:bg-accent/15 disabled:opacity-30"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`کاهش ${label}`}
        >
          −
        </button>
        <span className="min-w-9 text-center text-xs font-bold tabular-nums">
          {fa(value)}
          {suffix ? <span className="text-[10px] text-faint"> {suffix}</span> : null}
        </span>
        <button
          type="button"
          className="grid h-6 w-6 place-items-center rounded-full text-sm font-bold text-accent2 transition hover:bg-accent/15 disabled:opacity-30"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`افزایش ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-muted">{label}</span>
      {children}
    </label>
  );
}

export function Empty({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="glass-soft flex flex-col items-center gap-3 rounded-3xl px-6 py-14 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent/12 text-accent2">{icon}</div>
      <p className="text-base font-bold">{title}</p>
      <p className="max-w-sm text-xs leading-7 text-muted">{desc}</p>
    </div>
  );
}