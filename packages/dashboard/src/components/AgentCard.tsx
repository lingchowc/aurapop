"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { AgentVerdict } from "@/lib/types";

interface AgentCardProps {
  verdict: AgentVerdict;
}

const verdictEmoji = {
  favorable: "👍",
  unfavorable: "👎",
  neutral: "😐",
};

const verdictColor = {
  favorable: "border-green-500/30 bg-green-500/5",
  unfavorable: "border-red-500/30 bg-red-500/5",
  neutral: "border-yellow-500/30 bg-yellow-500/5",
};

const verdictText = {
  favorable: "text-green-400",
  unfavorable: "text-red-400",
  neutral: "text-yellow-400",
};

export default function AgentCard({ verdict }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      onClick={() => setExpanded(!expanded)}
      className={cn(
        "w-full rounded-xl border p-4 text-left transition hover:border-opacity-60",
        verdictColor[verdict.verdict]
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{verdict.personaAvatar}</span>
          <div>
            <p className="text-sm font-semibold text-gray-200">
              {verdict.personaName}
            </p>
            <p className="text-xs text-gray-500">{verdict.personaRole}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl">{verdictEmoji[verdict.verdict]}</span>
          <p
            className={cn(
              "mt-1 text-xs font-medium",
              verdictText[verdict.verdict]
            )}
          >
            {verdict.confidence}% confident
          </p>
        </div>
      </div>

      {/* Quotable reaction — always visible */}
      <p className="mt-3 text-sm italic text-gray-400">
        &ldquo;{verdict.quotableReaction}&rdquo;
      </p>

      {/* Expanded content */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-surface-500 pt-3">
          {/* Reasoning */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Reasoning
            </p>
            <p className="mt-1 text-sm text-gray-300">{verdict.reasoning}</p>
          </div>

          {/* Concerns */}
          {verdict.concerns.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-red-400/70">
                Concerns
              </p>
              <div className="mt-1 space-y-1">
                {verdict.concerns.map((c, i) => (
                  <p key={i} className="text-sm text-gray-400">
                    · {c}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Excitement */}
          {verdict.excitement.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-green-400/70">
                Excitement
              </p>
              <div className="mt-1 space-y-1">
                {verdict.excitement.map((e, i) => (
                  <p key={i} className="text-sm text-gray-400">
                    · {e}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Expand hint */}
      <p className="mt-2 text-xs text-gray-600">
        {expanded ? "Click to collapse" : "Click for details"}
      </p>
    </button>
  );
}
