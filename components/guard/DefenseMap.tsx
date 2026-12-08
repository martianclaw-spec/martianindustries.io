"use client";

import { useEffect, useRef, useState } from "react";
import { LAYERS, OUTCOMES, THREATS, type Layer, type Outcome } from "./threats";

const C = 280; // centre of the drawing
const EDGE = 258; // where threats arrive
const YOU = 44;
const CYCLE_MS = 6500;
const STROKE: Record<Outcome, string> = { blocked: "#4fb27f", held: "#d9a441", told: "#4b95e5" };
const CENTRE_NOTE: Record<Outcome, string> = { blocked: "not needed", held: "asked to check", told: "told, with steps" };

const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))] as const;
const arc = (r: number, from: number, to: number, sweep: 0 | 1) => {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 ${sweep} ${x2.toFixed(1)},${y2.toFixed(1)}`;
};

/**
 * The defence map (2026-12-08). Three rings are Guard's three lines of defence around the business, with the owner
 * in the middle. Pick a way in and it arrives from outside, is caught at the ring that deals with it, and either
 * stops there (green) or reaches the owner as a question (amber) or a heads-up with the fix (blue). The readout says
 * what it looks like, what Guard does, what the owner does and the honest limit. It walks through the eight on its
 * own while on screen and nobody is using it; reduced motion shows each one finished, without walking.
 */
export function DefenseMap() {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const t = THREATS[at];
  const ring = LAYERS[t.layer];
  const o = OUTCOMES[t.outcome];
  const [ix, iy] = pt(ring.r, t.angle);
  const [ox, oy] = pt(EDGE, t.angle);
  const [yx, yy] = pt(YOU + 4, t.angle);
  const reaches = t.outcome !== "blocked";

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (held || !seen || still) return;
    const id = window.setTimeout(() => setAt((a) => (a + 1) % THREATS.length), CYCLE_MS);
    return () => window.clearTimeout(id);
  }, [at, held, seen, still]);

  const pick = (i: number) => {
    setAt(i);
    setHeld(true);
  };

  return (
    <div
      ref={root}
      className="relative mt-12 grid border border-line bg-line md:mt-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]"
      style={{ gap: 1 }}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      {/* The ways in */}
      <div className="min-w-0 bg-bg-raised p-3 lg:col-start-2 lg:row-start-1 lg:p-4">
        <p className="px-2 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-dim">Ways in</p>
        <ul role="tablist" aria-label="Ways in" className="grid grid-cols-2 gap-px sm:grid-cols-4 lg:grid-cols-2">
          {THREATS.map((th, i) => {
            const on = i === at;
            return (
              <li key={th.id} role="presentation" className="min-w-0">
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="guard-readout"
                  onClick={() => pick(i)}
                  className={`relative flex w-full min-w-0 items-center gap-2.5 overflow-hidden px-2.5 py-2.5 text-left text-[13.5px] leading-snug transition-colors duration-150 ease-out lg:text-[14px] ${
                    on ? "bg-white/[0.06] text-white" : "text-ink-muted [@media(hover:hover)]:hover:bg-white/[0.03] [@media(hover:hover)]:hover:text-ink"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 shrink-0 ${OUTCOMES[th.outcome].dot} ${on ? "" : "opacity-50"}`} aria-hidden />
                  <span className="min-w-0">{th.name}</span>
                  {on && !held && seen && !still ? (
                    <span key={at} className="guard-cycle absolute bottom-0 left-0 h-px w-full bg-rust" style={{ animationDuration: `${CYCLE_MS}ms` }} aria-hidden />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* The map */}
      <div className="relative flex min-w-0 flex-col justify-center bg-bg p-2 sm:p-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <svg viewBox="0 0 560 560" className="mx-auto block h-auto w-full max-w-[38rem]" role="img" aria-label={`${t.name}: caught at the ${ring.name.toLowerCase()} ring. ${o.label}.`}>
          <defs>
            <radialGradient id="guard-core" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor={reaches ? STROKE[t.outcome] : "#ffffff"} stopOpacity={reaches ? 0.32 : 0.05} />
              <stop offset="1" stopColor={reaches ? STROKE[t.outcome] : "#ffffff"} stopOpacity="0" />
            </radialGradient>
            {(Object.keys(LAYERS) as Layer[]).map((k) => (
              <path key={k} id={`guard-label-${k}`} d={arc(LAYERS[k].r + 11, 113, 67, 0)} />
            ))}
          </defs>

          {/* Survey ticks round the edge */}
          <g stroke="#ffffff" strokeOpacity="0.14">
            {Array.from({ length: 72 }, (_, i) => {
              const a = i * 5;
              const long = a % 30 === 0;
              const [x1, y1] = pt(long ? 266 : 270, a);
              const [x2, y2] = pt(275, a);
              return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={long ? 0.3 : 0.14} />;
            })}
          </g>
          <circle cx={C} cy={C} r={EDGE} fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="2 6" />

          {/* The three rings */}
          {(Object.keys(LAYERS) as Layer[]).map((k) => {
            const L = LAYERS[k];
            const on = k === t.layer;
            return (
              <g key={k}>
                <circle cx={C} cy={C} r={L.r} fill="none" stroke="#ffffff" strokeOpacity={on ? 0.28 : 0.1} style={{ transition: "stroke-opacity 300ms ease-out" }} />
                <text className="font-mono" fontSize="11" letterSpacing="2.4" fill={on ? "#e6e8ee" : "#6b7280"} style={{ transition: "fill 300ms ease-out" }}>
                  <textPath href={`#guard-label-${k}`} startOffset="50%" textAnchor="middle">
                    {L.short.toUpperCase()}
                  </textPath>
                </text>
              </g>
            );
          })}

          {/* Where every way in arrives */}
          {THREATS.map((th, i) => {
            const [x, y] = pt(EDGE, th.angle);
            const on = i === at;
            return (
              <g key={th.id} onClick={() => pick(i)} className="cursor-pointer">
                <circle cx={x} cy={y} r="14" fill="transparent" />
                <rect x={x - 4} y={y - 4} width="8" height="8" transform={`rotate(45 ${x} ${y})`} fill={on ? "#d97a52" : "#0d0f12"} stroke={on ? "#d97a52" : "#6b7280"} strokeWidth="1.2" />
              </g>
            );
          })}

          {/* The one being shown: in from outside, caught at its ring, and what reaches you */}
          <g key={`${t.id}-${at}`}>
            <line x1={ox} y1={oy} x2={ix} y2={iy} stroke="#d97a52" strokeOpacity="0.25" strokeDasharray="3 5" />
            <line x1={ox} y1={oy} x2={ix} y2={iy} pathLength={1} stroke="#d97a52" strokeWidth="1.6" strokeDasharray="1" className="guard-anim guard-draw" style={{ animationDuration: "800ms" }} />
            {!still && (
              <circle r="3.2" fill="#f0a582">
                <animateMotion dur="0.8s" fill="freeze" path={`M${ox},${oy} L${ix},${iy}`} />
                <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" dur="0.9s" fill="freeze" />
              </circle>
            )}

            <path
              d={arc(ring.r, t.angle - 17, t.angle + 17, 1)}
              fill="none"
              stroke={STROKE[t.outcome]}
              strokeWidth="3"
              strokeLinecap="square"
              className="guard-anim guard-fade"
              style={{ animationDelay: "750ms" }}
            />
            <g className="guard-anim guard-fade" style={{ animationDelay: "750ms" }}>
              <circle cx={ix} cy={iy} r="7" fill="none" stroke={STROKE[t.outcome]} strokeWidth="1.2" className="guard-ping" style={{ transformOrigin: `${ix}px ${iy}px`, animationDelay: "750ms" }} />
              <rect x={ix - 5} y={iy - 5} width="10" height="10" transform={`rotate(45 ${ix} ${iy})`} fill={STROKE[t.outcome]} />
            </g>

            {reaches ? (
              <line
                x1={ix}
                y1={iy}
                x2={yx}
                y2={yy}
                pathLength={1}
                stroke={STROKE[t.outcome]}
                strokeWidth="1.2"
                strokeDasharray="1"
                className="guard-anim guard-draw"
                style={{ animationDelay: "1050ms", animationDuration: "500ms" }}
              />
            ) : null}
          </g>

          {/* You */}
          <circle cx={C} cy={C} r={YOU * 2} fill="url(#guard-core)" style={{ transition: "opacity 400ms ease-out" }} />
          <circle cx={C} cy={C} r={YOU} fill="#0d0f12" stroke={reaches ? STROKE[t.outcome] : "#ffffff"} strokeOpacity={reaches ? 0.9 : 0.2} style={{ transition: "stroke 300ms ease-out, stroke-opacity 300ms ease-out" }} />
          <text x={C} y={C - 2} textAnchor="middle" className="font-mono" fontSize="12.5" letterSpacing="2.8" fill="#e6e8ee">
            YOU
          </text>
          <text key={`note-${at}`} x={C} y={C + 13} textAnchor="middle" fontSize="9.5" fill={reaches ? STROKE[t.outcome] : "#6b7280"} className="guard-anim guard-fade" style={{ animationDelay: reaches ? "1450ms" : "750ms" }}>
            {CENTRE_NOTE[t.outcome]}
          </text>
        </svg>
        <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1.5 px-2 pb-1">
          {(Object.keys(OUTCOMES) as Outcome[]).map((k) => (
            <p key={k} className="flex items-center gap-2 text-[12.5px] text-ink-muted">
              <span className={`h-1.5 w-1.5 shrink-0 ${OUTCOMES[k].dot}`} aria-hidden />
              {OUTCOMES[k].label}
            </p>
          ))}
        </div>
      </div>

      {/* The readout */}
      <div id="guard-readout" role="tabpanel" aria-live="polite" className="min-w-0 bg-bg-raised p-5 md:p-6 lg:col-start-2 lg:row-start-2">
        <div key={t.id} className="guard-in">
          <p className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] ${o.tone}`}>
            <span className={`h-1.5 w-1.5 ${o.dot}`} aria-hidden />
            {o.label}
          </p>
          <h3 className="mt-3 text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-white">{t.name}</h3>
          <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-dim">Caught at: {ring.name}</p>
          <dl className="mt-5 space-y-4 text-[14.5px] leading-relaxed">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">What it looks like</dt>
              <dd className="mt-1 text-ink-muted">{t.looks}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">What Guard does</dt>
              <dd className="mt-1 text-ink">{t.does}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">What you do</dt>
              <dd className="mt-1 text-ink">{t.you}</dd>
            </div>
            <div className="border-l-2 border-rust pl-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-rust-soft">The honest part</dt>
              <dd className="mt-1 text-ink-muted">{t.honest}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
