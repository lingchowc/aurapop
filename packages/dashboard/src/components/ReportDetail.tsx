"use client";

import { cn, sentimentColor } from "@/lib/utils";
import PostCard from "./PostCard";
import type { Report, AnalyzedPost } from "@/lib/types";

interface ReportDetailProps {
  report: Report;
  posts: AnalyzedPost[];
}

export default function ReportDetail({ report, posts }: ReportDetailProps) {
  // Get top posts related to this report (highest engagement)
  const topPosts = [...posts]
    .sort((a, b) => b.likes + b.reposts - (a.likes + a.reposts))
    .slice(0, 6);

  return (
    <div className="max-w-7xl space-y-10 pb-12 mx-auto xl:mx-0">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-surface-800/80 to-surface-900/80 p-8 shadow-2xl backdrop-blur-xl">
        {/* Subtle background glow */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />
        
        <div className="relative z-10">
          <h1 className="bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl pb-1">
            {report.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full border border-white/5 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gray-400 shadow-sm backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {report.recipientTeam}
            </span>
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider shadow-sm backdrop-blur-md",
                report.riskLevel === "critical"
                  ? "border-red-500/20 bg-red-500/10 text-red-400"
                  : report.riskLevel === "high"
                  ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                  : report.riskLevel === "medium"
                  ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                  : "border-green-500/20 bg-green-500/10 text-green-400"
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {report.riskLevel} risk
            </span>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="relative overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/10 to-transparent p-6 shadow-xl backdrop-blur-md">
        <div className="absolute -left-20 top-0 h-full w-32 bg-gradient-to-r from-white/5 to-transparent skew-x-12" />
        <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Executive Summary
        </h3>
        <p className="relative z-10 text-base leading-relaxed text-gray-200">
          {report.executiveSummary}
        </p>
      </div>

      {/* Key Findings */}
      {report.keyFindings?.length > 0 && (
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-400">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-500 to-transparent opacity-50" />
            Key Findings
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-surface-500 to-transparent opacity-50" />
          </h3>
          <div className="grid gap-4">
            {report.keyFindings.map((finding, i) => (
              <div
                key={i}
                className="group relative flex items-start gap-4 rounded-2xl border border-white/5 bg-surface-800/50 p-5 shadow-lg backdrop-blur-sm transition-all hover:border-white/10 hover:bg-surface-800/80 hover:shadow-xl"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-surface-600 to-surface-700 text-sm font-bold text-gray-300 shadow-inner group-hover:from-accent group-hover:to-purple-600 group-hover:text-white transition-colors duration-500">
                  {i + 1}
                </div>
                <div className="relative min-w-0 flex-1">
                  <p className="text-base font-semibold text-gray-100 leading-snug">
                    {finding.finding}
                  </p>
                  <p className="mt-2 text-sm text-gray-400 leading-relaxed border-l-2 border-surface-600 pl-3">
                    {finding.evidence}
                  </p>
                  <div className="mt-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md border border-white/5 bg-black/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                        sentimentColor(finding.sentiment)
                      )}
                    >
                      {finding.sentiment}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-2">
        {/* Themes */}
        {report.themes?.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Emerging Themes
            </h3>
            <div className="grid gap-3">
              {report.themes.map((theme, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-surface-800/40 p-4 transition-all hover:bg-surface-800/60"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-200">
                      {theme.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {theme.postCount} mentions across platforms
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={cn(
                        "text-xs font-bold uppercase",
                        sentimentColor(
                          theme.avgSentiment > 0.2
                            ? "positive"
                            : theme.avgSentiment < -0.2
                            ? "negative"
                            : "neutral"
                        )
                      )}
                    >
                      {theme.avgSentiment > 0 ? "+" : ""}
                      {theme.avgSentiment.toFixed(2)}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] uppercase text-gray-500 font-medium">
                      Trend:{" "}
                      <span className={theme.trend === "up" ? "text-green-400" : theme.trend === "down" ? "text-red-400" : ""}>
                        {theme.trend === "up" ? "↗" : theme.trend === "down" ? "↘" : "→"} {theme.trend}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {report.recommendations?.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Strategic Recommendations
            </h3>
            <div className="grid gap-3">
              {report.recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-accent/10 bg-accent/5 p-4 transition-all hover:bg-accent/10"
                >
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-200 leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sample Posts */}
      {topPosts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
            Top Referenced Posts
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {topPosts.slice(0, 3).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}

      {/* Meta Footer */}
      <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs font-medium text-gray-600">
        <span>Generated {new Date(report.generatedAt).toLocaleString()}</span>
        <span>Based on analysis of {report.postCount.toLocaleString()} social posts</span>
      </div>
    </div>
  );
}
