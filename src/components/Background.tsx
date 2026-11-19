import { useMemo } from "react";

/** لایه‌های پس‌زمینه: مش‌گرادیان، شفق متحرک، نقش گره‌چینی، ذرات و دانهٔ فیلم */
export default function Background() {
  const motes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        return {
          left: r(1) * 100,
          top: r(2) * 100,
          size: 1.5 + r(3) * 3.5,
          delay: r(4) * 12,
          dur: 9 + r(5) * 14,
        };
      }),
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {/* base mesh */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 82% -10%, color-mix(in oklab, var(--color-accent) 32%, transparent) 0%, transparent 55%)," +
            "radial-gradient(90% 70% at 8% 8%, color-mix(in oklab, var(--color-lapis) 22%, transparent) 0%, transparent 60%)," +
            "radial-gradient(110% 80% at 50% 110%, color-mix(in oklab, var(--color-accent2) 22%, transparent) 0%, transparent 62%)," +
            "linear-gradient(180deg, var(--color-base), var(--color-deep) 60%, var(--color-base))",
        }}
      />
      {/* aurora blobs */}
      <div
        className="anim-drift absolute -right-40 -top-40 h-[46rem] w-[46rem] rounded-full opacity-70 blur-[90px]"
        style={{
          background:
            "conic-gradient(from 120deg, color-mix(in oklab, var(--color-accent) 55%, transparent), color-mix(in oklab, var(--color-accent2) 40%, transparent), color-mix(in oklab, var(--color-lapis) 45%, transparent), color-mix(in oklab, var(--color-accent) 55%, transparent))",
          animationDuration: "52s",
        }}
      />
      <div
        className="anim-drift absolute -left-52 top-1/3 h-[38rem] w-[38rem] rounded-full opacity-55 blur-[100px]"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, color-mix(in oklab, var(--color-accent2) 55%, transparent), transparent 65%)",
          animationDuration: "64s",
          animationDirection: "reverse",
        }}
      />
      <div
        className="anim-drift absolute bottom-0 right-1/4 h-[32rem] w-[32rem] rounded-full opacity-40 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--color-rose) 40%, transparent), transparent 68%)",
          animationDuration: "74s",
        }}
      />

      {/* girih tiling */}
      <svg className="absolute inset-0 h-full w-full" style={{ opacity: "calc(var(--pattern) * 0.5)" }}>
        <defs>
          <pattern id="girih" width="128" height="128" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="var(--color-accent2)" strokeWidth="0.9" opacity="0.55">
              <rect x="34" y="34" width="60" height="60" />
              <rect x="34" y="34" width="60" height="60" transform="rotate(45 64 64)" />
              <circle cx="64" cy="64" r="9" />
              <path d="M0 64 L18 64 M110 64 L128 64 M64 0 L64 18 M64 110 L64 128" />
              <rect x="-14" y="-14" width="28" height="28" transform="rotate(45 0 0)" />
              <rect x="114" y="114" width="28" height="28" transform="rotate(45 128 128)" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#girih)" />
      </svg>

      {/* drifting light motes */}
      {motes.map((m, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            background: i % 3 === 0 ? "var(--color-accent2)" : "var(--color-accent)",
            boxShadow: "0 0 12px currentColor",
            color: i % 3 === 0 ? "var(--color-accent2)" : "var(--color-accent)",
            animation: `twinkle ${m.dur}s ease-in-out ${m.delay}s infinite`,
            opacity: 0.4,
          }}
        />
      ))}

      {/* grain + vignette */}
      <div className="grain absolute inset-0 opacity-[0.16] mix-blend-overlay" />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 45%, color-mix(in oklab, var(--color-deep) 75%, transparent) 100%)" }}
      />
    </div>
  );
}