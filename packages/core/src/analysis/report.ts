import OpenAI from "openai";
import type { AnalyzedPost, Report, ReportStats } from "../types.js";

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export function computeStats(posts: AnalyzedPost[]): ReportStats {
  const platformBreakdown: Record<string, number> = {};
  const sentimentDistribution: Record<string, number> = { positive: 0, negative: 0, neutral: 0, mixed: 0 };
  const themeCounts: Record<string, number> = {};
  let totalScore = 0;
  const dates = posts.map((p) => new Date(p.createdAt).getTime()).filter(Boolean);

  for (const post of posts) {
    platformBreakdown[post.platform] = (platformBreakdown[post.platform] ?? 0) + 1;
    sentimentDistribution[post.sentiment] = (sentimentDistribution[post.sentiment] ?? 0) + 1;
    totalScore += post.sentimentScore;
    for (const theme of post.themes ?? []) {
      themeCounts[theme] = (themeCounts[theme] ?? 0) + 1;
    }
  }

  return {
    totalPosts: posts.length,
    platformBreakdown,
    sentimentDistribution,
    topThemes: Object.entries(themeCounts).sort(([, a], [, b]) => b - a).slice(0, 10).map(([theme, count]) => ({ theme, count })),
    avgSentimentScore: posts.length > 0 ? totalScore / posts.length : 0,
    timeRange: {
      from: dates.length > 0 ? new Date(Math.min(...dates)).toISOString() : "",
      to: dates.length > 0 ? new Date(Math.max(...dates)).toISOString() : "",
    },
  };
}

const REPORT_PROMPT = `You are a competitive intelligence analyst. Generate a structured JSON report:
{
  "title": "descriptive title",
  "category": "PRODUCT" | "BILLING & SUPPORT" | "PLATFORM RELIABILITY" | "STRATEGY",
  "recipientTeam": "team name",
  "executiveSummary": "2-3 sentences",
  "keyFindings": [{ "finding": "", "evidence": "", "sentiment": "positive|negative|neutral" }],
  "themes": [{ "name": "", "postCount": 0, "avgSentiment": 0, "trend": "up|down|stable" }],
  "recommendations": ["action items"],
  "riskLevel": "low|medium|high|critical"
}
Return ONLY valid JSON.`;

export async function generateReport(posts: AnalyzedPost[], brandName: string): Promise<Report> {
  const client = getOpenAIClient();
  const stats = computeStats(posts);

  console.log(`[report] Generating report for "${brandName}" from ${posts.length} posts...`);

  const samplePosts = [...posts]
    .sort((a, b) => (b.likes + b.reposts) - (a.likes + a.reposts))
    .slice(0, 40)
    .map((p) => ({
      content: p.content.substring(0, 250),
      sentiment: p.sentiment,
      sentimentScore: p.sentimentScore,
      themes: p.themes,
      platform: p.platform,
      engagement: p.likes + p.reposts,
      urgency: p.urgency,
    }));

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: REPORT_PROMPT },
      {
        role: "user",
        content: JSON.stringify({
          brand: brandName,
          totalPosts: posts.length,
          platforms: stats.platformBreakdown,
          sentimentDistribution: stats.sentimentDistribution,
          avgSentimentScore: stats.avgSentimentScore,
          topThemes: stats.topThemes,
          timeRange: stats.timeRange,
          samplePosts,
        }),
      },
    ],
    temperature: 0.3,
    max_tokens: 4096,
  });

  const text = response.choices[0]?.message?.content ?? "{}";
  const reportData = JSON.parse(text);

  const report: Report = {
    id: crypto.randomUUID(),
    title: reportData.title ?? `${brandName} Social Media Report`,
    category: reportData.category ?? "GENERAL",
    recipientTeam: reportData.recipientTeam ?? "Product",
    executiveSummary: reportData.executiveSummary ?? "",
    keyFindings: reportData.keyFindings ?? [],
    themes: reportData.themes ?? [],
    recommendations: reportData.recommendations ?? [],
    riskLevel: reportData.riskLevel ?? "medium",
    generatedAt: new Date().toISOString(),
    postCount: posts.length,
    stats,
  };

  console.log(`[report] Generated: "${report.title}"`);
  return report;
}
