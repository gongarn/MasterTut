"use client";

import { useState } from "react";

const frame = "relative overflow-hidden rounded-2xl bg-black/5";

export function BeforeAfter({
  before,
  after,
  alt,
  className = "aspect-[4/3]",
}: {
  before?: string | null;
  after?: string | null;
  alt: string;
  className?: string;
}) {
  const [position, setPosition] = useState(50);
  const single = after || before;

  if (!before || !after || !single) {
    return single ? <img src={single} alt={alt} className={`${frame} ${className} h-full w-full object-cover`} /> : null;
  }

  return (
    <div className={`${frame} ${className} select-none`}>
      <img src={after} alt={`${alt} — после`} className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={before}
        alt={`${alt} — до`}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <div className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 shadow" style={{ left: `calc(${position}% - 1px)` }} />
      <span className="absolute left-3 top-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">До</span>
      <span className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">После</span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        aria-label={`Сравнение «до и после»: ${alt}`}
        data-testid="before-after-slider"
        onChange={(event) => setPosition(Number(event.target.value))}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
