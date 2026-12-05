import type { BmiCategoryId } from '../utils/bmi';

interface BmiGaugeProps {
  bmi: number;
  categoryId: BmiCategoryId;
  accentColor: string;
}

const MIN_SCALE = 13;
const MAX_SCALE = 40;

function toPercent(value: number): number {
  const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
  return ((clamped - MIN_SCALE) / (MAX_SCALE - MIN_SCALE)) * 100;
}

export function BmiGauge({ bmi, accentColor }: BmiGaugeProps) {
  const markerPercent = toPercent(bmi);

  // Segment boundaries on 13..40 scale
  const p185 = toPercent(18.5);
  const p250 = toPercent(25.0);
  const p300 = toPercent(30.0);

  const wUnder = p185;
  const wNormal = p250 - p185;
  const wOver = p300 - p250;
  const wObese = 100 - p300;

  return (
    <div className="w-full pt-3 pb-1" aria-label={`BMI scale position at ${bmi.toFixed(1)}`}>
      {/* Floating indicator pointer */}
      <div className="relative h-6 mb-1.5">
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-transform duration-200 ease-out"
          style={{ left: `${markerPercent}%` }}
        >
          <span
            className="font-mono text-xs font-semibold tabular-nums leading-none mb-1"
            style={{ color: accentColor }}
          >
            {bmi.toFixed(1)}
          </span>
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            aria-hidden="true"
          >
            <path d="M5 6L0 0H10L5 6Z" fill={accentColor} />
          </svg>
        </div>
      </div>

      {/* Segmented clinical scale bar */}
      <div className="relative flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-sky-500 border-r-2 border-white"
          style={{ width: `${wUnder}%` }}
          title="Underweight: below 18.5"
        />
        <div
          className="h-full bg-emerald-500 border-r-2 border-white"
          style={{ width: `${wNormal}%` }}
          title="Normal weight: 18.5 – 24.9"
        />
        <div
          className="h-full bg-amber-500 border-r-2 border-white"
          style={{ width: `${wOver}%` }}
          title="Overweight: 25.0 – 29.9"
        />
        <div
          className="h-full bg-rose-500"
          style={{ width: `${wObese}%` }}
          title="Obesity: 30.0 and above"
        />
      </div>

      {/* Threshold markers */}
      <div className="relative h-5 mt-2 text-[11px] font-mono tabular-nums text-slate-500">
        <span className="absolute left-0">13</span>
        <span
          className="absolute -translate-x-1/2"
          style={{ left: `${p185}%` }}
        >
          18.5
        </span>
        <span
          className="absolute -translate-x-1/2"
          style={{ left: `${p250}%` }}
        >
          25.0
        </span>
        <span
          className="absolute -translate-x-1/2"
          style={{ left: `${p300}%` }}
        >
          30.0
        </span>
        <span className="absolute right-0">40+</span>
      </div>
    </div>
  );
}
