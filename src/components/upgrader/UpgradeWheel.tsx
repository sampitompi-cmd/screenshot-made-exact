import { useEffect, useState } from "react";

import type { Spin } from "@/hooks/use-upgrader";
import { formatChance } from "@/lib/upgrader/engine";
import type { Phase, SpinMode } from "@/lib/upgrader/types";
import { cn } from "@/lib/utils";

const mod360 = (n: number) => ((n % 360) + 360) % 360;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

interface UpgradeWheelProps {
  chance: number;
  zoneStart: number;
  mode: SpinMode;
  phase: Phase;
  spin: Spin | null;
}

/**
 * Angles are degrees clockwise from the top. The result is where the pointer
 * sits relative to the disc: (pointer - disc) = roll x 3.6. In INDICATOR mode
 * the pointer travels; in ZONE mode the disc with the winning zone travels.
 */
export function UpgradeWheel({ chance, zoneStart, mode, phase, spin }: UpgradeWheelProps) {
  const [pointer, setPointer] = useState(0);
  const [disc, setDisc] = useState(0);
  const spinId = spin?.id ?? 0;

  useEffect(() => {
    if (!spin) return;
    const landing = spin.roll * 3.6;
    const turns = 360 * 5;
    if (mode === "indicator") {
      setPointer((p) => p + turns + mod360(disc + landing - p));
    } else {
      setDisc((d) => d - turns - mod360(d - (pointer - landing)));
    }
    // Runs once per spin; mode and angles are read as they are when it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId]);

  // Park the part that does not travel in the chosen mode back at the top.
  useEffect(() => {
    if (phase !== "idle") return;
    if (mode === "zone") setPointer((p) => Math.round(p / 360) * 360);
    else setDisc((d) => Math.round(d / 360) * 360);
  }, [mode, phase]);

  const spinning = phase === "spinning";
  const transition = spinning
    ? `transform ${spin?.durationMs ?? 0}ms cubic-bezier(0.1, 0.55, 0.08, 1)`
    : "transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1)";

  return (
    <div
      className={cn(
        "wheel mx-auto w-full max-w-[300px]",
        spinning && "is-spinning",
        phase === "success" && "is-success",
        phase === "fail" && "is-fail",
      )}
      data-testid="upgrade-wheel"
      data-phase={phase}
    >
      <div className="wheel-ring" />
      <div className="wheel-sweep" />

      <div className="absolute inset-[14px]" style={{ transform: `rotate(${disc}deg)`, transition }}>
        <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
          <circle cx="100" cy="100" r="88" fill="none" strokeWidth="16" className="stroke-background/80" />
          {TICKS.map((i) => (
            <line
              key={i}
              x1="100"
              y1="5.500"
              x2="100"
              y2={i % 5 === 0 ? 18.5 : 13}
              strokeWidth={i % 5 === 0 ? 1.4 : 0.8}
              className="stroke-steel/45"
              transform={`rotate(${i * 6} 100 100)`}
            />
          ))}
          <circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            strokeWidth="16"
            pathLength={100}
            strokeDasharray={`${chance} ${100 - chance}`}
            className="stroke-gold"
            style={{
              transformOrigin: "100px 100px",
              transform: `rotate(${zoneStart * 3.6 - 90}deg)`,
              transition: "stroke-dasharray 500ms ease, transform 300ms ease",
              filter: "drop-shadow(0 0 5px var(--gold))",
            }}
          />
        </svg>
      </div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{ transform: `rotate(${pointer}deg)`, transition }}
      >
        <span className="absolute left-1/2 top-[3px] -translate-x-1/2">
          <svg width="26" height="34" viewBox="0 0 26 34" aria-hidden>
            <path
              d="M13 33 2 9a11 11 0 1 1 22 0Z"
              className="fill-gold-bright stroke-background"
              strokeWidth="2"
            />
            <circle cx="13" cy="10" r="3.500" className="fill-background" />
          </svg>
        </span>
      </div>

      <div className="absolute inset-[19%] grid place-items-center rounded-full border border-border bg-[radial-gradient(circle_at_50%_30%,var(--secondary),var(--background))] shadow-[inset_0_0_30px_oklch(0_0_0/0.6)]">
        <div className="text-center" aria-live="polite">
          {phase === "success" || phase === "fail" ? (
            <div key={phase} className="animate-pop">
              <p
                className={cn(
                  "text-2xl font-black tracking-wider",
                  phase === "success" ? "text-gold-gradient" : "text-destructive",
                )}
              >
                {phase === "success" ? "SUCCESS" : "FAILED"}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                Rolled {spin ? spin.roll.toFixed(2) : "0.00"}
              </p>
            </div>
          ) : (
            <div key={chance} className="animate-rise">
              <p className="text-[34px] font-black leading-none" data-testid="chance-value">
                {formatChance(chance)}
              </p>
              <p className="mt-1.5 text-[10px] font-bold tracking-[0.18em] text-muted-foreground">
                {spinning ? "ROLLING" : "UPGRADE CHANCE"}
              </p>
            </div>
          )}
        </div>
      </div>

      {phase === "success" && <div className="wheel-burst" />}
      {phase === "fail" && <div className="wheel-fail-wash" />}
    </div>
  );
}
