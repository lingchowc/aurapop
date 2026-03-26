"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { FocusGroupResult } from "@/lib/types";

interface FocusGroupPanelProps {
  focusGroup: FocusGroupResult | null;
  isLoading: boolean;
  onRunFocusGroup: (customIdea?: string) => void;
}

// Fixed SVG canvas dimensions
const SVG_W = 600;
const SVG_H = 460;
const CX = SVG_W / 2;
const CY = SVG_H / 2;
const RADIUS = 170;

export default function FocusGroupPanel({
  focusGroup,
  isLoading,
  onRunFocusGroup,
}: FocusGroupPanelProps) {
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [pitchIdea, setPitchIdea] = useState("Aura Coin - A decentralized creator token");

  // ── Empty state ──────────────────────────────────────────
  if (!focusGroup && !isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 max-w-2xl mx-auto text-center px-4">
        <p className="text-6xl drop-shadow-xl">🧠</p>
        <div>
          <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400">
            Synthetic Focus Group
          </h2>
          <p className="mt-3 text-base text-gray-400 leading-relaxed">
            We've analyzed the current market sentiment from social data.
            Now, pitch a new product or concept and let our 10 AI Personas react in real-time.
          </p>
        </div>
        <div className="w-full mt-2 rounded-2xl border border-white/10 bg-surface-800/80 p-8 shadow-2xl backdrop-blur-xl text-left">
          <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
            What are you pitching to the market?
          </label>
          <textarea
            value={pitchIdea}
            onChange={(e) => setPitchIdea(e.target.value)}
            className="w-full resize-none rounded-xl border border-surface-600 bg-black/40 px-4 py-3 text-sm text-gray-200 shadow-inner focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-all"
            rows={2}
            placeholder="e.g. A new crypto wallet that uses passkeys..."
          />
          <button
            onClick={() => onRunFocusGroup(pitchIdea)}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-accent to-purple-600 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
          >
            Run 10-Agent Simulation
          </button>
        </div>
      </div>
    );
  }

  // ── Loading state ─────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-3 border-accent border-t-transparent" />
        <p className="text-sm text-gray-400">10 persona agents are evaluating your product...</p>
        <p className="text-xs text-gray-600">This takes about 15–30 seconds</p>
      </div>
    );
  }

  if (!focusGroup) return null;

  // ── Derived values ─────────────────────────────────────────
  const favorabilityColor =
    focusGroup.overallFavorability >= 70
      ? "text-green-400"
      : focusGroup.overallFavorability >= 40
      ? "text-yellow-400"
      : "text-red-400";

  const barColor =
    focusGroup.overallFavorability >= 70
      ? "bg-green-500"
      : focusGroup.overallFavorability >= 40
      ? "bg-yellow-500"
      : "bg-red-500";

  const activeVerdict =
    (activePersonaId && focusGroup.verdicts.find((v) => v.personaId === activePersonaId)) ||
    focusGroup.verdicts[0];

  // ── Per-verdict position helper ────────────────────────────
  function nodePos(i: number) {
    const angle = (i * 2 * Math.PI) / focusGroup!.verdicts.length - Math.PI / 2;
    return {
      x: CX + RADIUS * Math.cos(angle),
      y: CY + RADIUS * Math.sin(angle),
    };
  }

  function verdictStroke(v: { verdict: string }, alpha: number) {
    if (v.verdict === "favorable") return `rgba(34,197,94,${alpha})`;
    if (v.verdict === "unfavorable") return `rgba(239,68,68,${alpha})`;
    return `rgba(234,179,8,${alpha})`;
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header bar */}
      <div className="shrink-0 rounded-xl border border-surface-500 bg-surface-700 p-4 flex items-center justify-between shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-gray-200">
            Focus Group — &ldquo;{focusGroup.brand}&rdquo;
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Based on {focusGroup.postCount} posts ·{" "}
            {new Date(focusGroup.generatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-1">
              Overall Favorability
            </span>
            <div className="flex items-center gap-3">
              <span className={cn("text-2xl font-bold", favorabilityColor)}>
                {focusGroup.overallFavorability}%
              </span>
              <div className="w-32 h-2 overflow-hidden rounded-full bg-surface-500">
                <div
                  className={cn("h-full rounded-full transition-all duration-1000", barColor)}
                  style={{ width: `${focusGroup.overallFavorability}%` }}
                />
              </div>
            </div>
          </div>
          <button
            onClick={() => onRunFocusGroup()}
            className="rounded-md border border-surface-500 bg-surface-800 px-3 py-1.5 text-xs font-medium text-gray-300 shadow-sm transition hover:bg-surface-600 hover:text-white"
          >
            Re-run Focus Group
          </button>
        </div>
      </div>

      {/* Graph + Sidebar */}
      <div className="flex flex-1 gap-4 min-h-[480px]">
        {/* SVG GRAPH — uses fixed viewBox, pure numeric coords */}
        <div className="flex-1 relative rounded-xl border border-surface-500 bg-surface-800 overflow-hidden shadow-inner">
          <div className="absolute top-4 left-4 z-10 bg-black/50 px-3 py-1.5 rounded-md border border-surface-600 backdrop-blur-sm pointer-events-none">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Agent Network</h3>
            <p className="text-[10px] text-gray-500 mt-0.5">Hover nodes to see deep research</p>
          </div>

          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-full"
            style={{ display: "block" }}
          >
            {/* Lines from center to each node */}
            {focusGroup.verdicts.map((v, i) => {
              const { x, y } = nodePos(i);
              const isHovered = activePersonaId === v.personaId;
              return (
                <line
                  key={`line-${v.personaId}`}
                  x1={CX} y1={CY}
                  x2={x} y2={y}
                  stroke={verdictStroke(v, isHovered ? 0.8 : 0.2)}
                  strokeWidth={isHovered ? 2 : 1}
                />
              );
            })}

            {/* Center node */}
            <circle cx={CX} cy={CY} r={38} fill="#111" stroke="#444" strokeWidth={2} />
            <text x={CX} y={CY - 8} textAnchor="middle" fontSize={9} fill="#6b7280" fontFamily="sans-serif" fontWeight={700} letterSpacing={2}>BRAND</text>
            <text x={CX} y={CY + 8} textAnchor="middle" fontSize={12} fill="#e5e7eb" fontFamily="sans-serif" fontWeight={700}>
              {focusGroup.brand.length > 10 ? focusGroup.brand.slice(0, 10) + "…" : focusGroup.brand}
            </text>

            {/* Agent nodes as foreignObject so we get emoji + click area */}
            {focusGroup.verdicts.map((v, i) => {
              const { x, y } = nodePos(i);
              const isHovered = activePersonaId === v.personaId;
              const isFavorable = v.verdict === "favorable";
              const isUnfavorable = v.verdict === "unfavorable";
              const ringColor = isFavorable ? "#22c55e" : isUnfavorable ? "#ef4444" : "#eab308";
              const r = isHovered ? 30 : 26;

              return (
                <g
                  key={v.personaId}
                  transform={`translate(${x},${y})`}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setActivePersonaId(v.personaId)}
                >
                  <circle
                    r={r}
                    fill={isFavorable ? "rgba(34,197,94,0.12)" : isUnfavorable ? "rgba(239,68,68,0.12)" : "rgba(234,179,8,0.12)"}
                    stroke={ringColor}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                  />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={isHovered ? 20 : 17}>
                    {v.personaAvatar}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* DEEP RESEARCH SIDEBAR */}
        <div className="w-[360px] shrink-0 rounded-xl border border-surface-600 bg-[#0a0a0a] p-5 flex flex-col overflow-y-auto shadow-xl">
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-surface-800">
            <div className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center text-2xl shrink-0 shadow-inner">
              {activeVerdict.personaAvatar}
            </div>
            <div>
              <h3 className="font-bold text-gray-100 text-lg leading-tight">{activeVerdict.personaName}</h3>
              <p className="text-xs text-gray-500">{activeVerdict.personaRole}</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Verdict box */}
            <div className={cn(
              "rounded-lg p-3 border",
              activeVerdict.verdict === "favorable" ? "bg-green-500/5 border-green-500/20 text-green-400" :
              activeVerdict.verdict === "unfavorable" ? "bg-red-500/5 border-red-500/20 text-red-400" :
              "bg-yellow-500/5 border-yellow-500/20 text-yellow-400"
            )}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Verdict: {activeVerdict.verdict}
                </span>
                <span className="text-[10px] uppercase opacity-70 border px-1.5 py-0.5 rounded-sm border-current">
                  {activeVerdict.confidence}% Confident
                </span>
              </div>
              <p className="text-sm font-medium italic mt-2 text-gray-300">
                &ldquo;{activeVerdict.quotableReaction}&rdquo;
              </p>
            </div>

            {/* Reasoning */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Deep Research Note</h4>
              <p className="text-sm text-gray-300 leading-relaxed border-l-2 border-surface-700 pl-3">
                {activeVerdict.reasoning}
              </p>
            </div>

            {/* Concerns */}
            {activeVerdict.concerns.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-2">Key Concerns</h4>
                <ul className="space-y-2">
                  {activeVerdict.concerns.map((c, i) => (
                    <li key={i} className="text-xs text-gray-400 flex items-start bg-red-950/10 p-2 rounded-md">
                      <span className="text-red-500 mr-2">•</span>
                      <span className="leading-snug">{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Excitement */}
            {activeVerdict.excitement.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-green-500 mb-2">Primary Excitement</h4>
                <ul className="space-y-2">
                  {activeVerdict.excitement.map((e, i) => (
                    <li key={i} className="text-xs text-gray-400 flex items-start bg-green-950/10 p-2 rounded-md">
                      <span className="text-green-500 mr-2">•</span>
                      <span className="leading-snug">{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
