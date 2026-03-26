"use client";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface SentimentChartProps {
  stats: {
    sentimentDistribution: Record<string, number>;
    topThemes: { theme: string; count: number }[];
    platformBreakdown: Record<string, number>;
    avgSentimentScore: number;
  };
}

const SENTIMENT_COLORS: Record<string, string> = {
  positive: "#4ade80",
  negative: "#f87171",
  neutral: "#9ca3af",
  mixed: "#fbbf24",
};

export default function SentimentChart({ stats }: SentimentChartProps) {
  const sentimentData = Object.entries(stats.sentimentDistribution)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const themeData = stats.topThemes.slice(0, 8);

  const platformData = Object.entries(stats.platformBreakdown).map(
    ([name, value]) => ({
      name: name === "twitter" ? "X/Twitter" : "TikTok",
      value,
    })
  );

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-10 max-w-7xl mx-auto xl:mx-0">
      {/* Sentiment pie */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-surface-800/60 p-5 shadow-2xl backdrop-blur-xl">
        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
          Sentiment Distribution
        </h4>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={sentimentData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              cornerRadius={4}
            >
              {sentimentData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={SENTIMENT_COLORS[entry.name] ?? "#666"}
                  style={{ filter: "drop-shadow(0px 4px 6px rgba(0,0,0,0.5))" }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "rgba(20, 20, 20, 0.9)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "#f3f4f6",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
              }}
              itemStyle={{ color: "#e5e7eb" }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          {sentimentData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shadow-sm"
                style={{ background: SENTIMENT_COLORS[entry.name], boxShadow: `0 0 10px ${SENTIMENT_COLORS[entry.name]}` }}
              />
              <span className="text-xs font-medium capitalize text-gray-300">
                {entry.name} <span className="text-gray-500 tabular-nums">({entry.value})</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top themes bar chart */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-surface-800/60 p-5 shadow-2xl backdrop-blur-xl">
        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
          Top Themes Volume
        </h4>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={themeData}
            layout="vertical"
            margin={{ left: 0, right: 10, top: 0, bottom: 0 }}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="theme"
              width={100}
              tick={{ fontSize: 11, fill: "#9ca3af", fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
              contentStyle={{
                background: "rgba(20, 20, 20, 0.9)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "#f3f4f6",
              }}
            />
            <Bar 
              dataKey="count" 
              fill="url(#colorTheme)" 
              radius={[0, 6, 6, 0]} 
              barSize={16}
            />
            <defs>
              <linearGradient id="colorTheme" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Column 3: Platform + Score (Stacked vertically) */}
      <div className="flex flex-col gap-6">
        {/* Platform Breakdown */}
        <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/10 bg-surface-800/60 p-6 shadow-2xl backdrop-blur-xl">
          <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
            Source Platform
          </h4>
          <div className="space-y-4">
            {platformData.map((p) => (
              <div key={p.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-surface-700 flex items-center justify-center text-sm border border-white/5 group-hover:bg-surface-600 transition-colors">
                    {p.name === "X/Twitter" ? "𝕏" : "🎵"}
                  </div>
                  <span className="text-sm font-medium text-gray-300">{p.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-100 tabular-nums">
                  {p.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sentiment Score */}
        <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-surface-800 to-surface-900 p-6 shadow-2xl backdrop-blur-xl group">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-gray-400">
            Net Sentiment Score
          </h4>
          <div className="flex flex-col h-full justify-center">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-5xl font-black tracking-tighter drop-shadow-lg ${
                  stats.avgSentimentScore > 0.2
                    ? "text-green-400 bg-gradient-to-b from-green-300 to-green-600 bg-clip-text text-transparent"
                    : stats.avgSentimentScore < -0.2
                    ? "text-red-400 bg-gradient-to-b from-red-300 to-red-600 bg-clip-text text-transparent"
                    : "text-yellow-400 bg-gradient-to-b from-yellow-300 to-yellow-600 bg-clip-text text-transparent"
                }`}
              >
                {stats.avgSentimentScore > 0 ? "+" : ""}
                {stats.avgSentimentScore.toFixed(2)}
              </span>
              <span className="text-sm font-medium text-gray-500">/ 1.00</span>
            </div>
            <p className="mt-3 text-[10px] font-medium uppercase tracking-widest text-gray-600">
              Aggregated from AI models
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
