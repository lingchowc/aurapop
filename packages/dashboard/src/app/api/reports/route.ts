import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getAllPosts, getAllReports, saveReport } from "@/lib/store";
import type { Report, AnalyzedPost } from "@/lib/types";

export async function GET() {
  try {
    const reports = await getAllReports();
    return NextResponse.json({ reports });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? "Failed to fetch reports" },
      { status: 500 }
    );
  }
}

function computeStats(posts: AnalyzedPost[]) {
  const platformBreakdown: Record<string, number> = {};
  const sentimentDistribution: Record<string, number> = {
    positive: 0,
    negative: 0,
    neutral: 0,
    mixed: 0,
  };
  const themeCounts: Record<string, number> = {};
  let totalScore = 0;
  const dates = posts.map((p) => new Date(p.createdAt).getTime()).filter(Boolean);

  for (const post of posts) {
    platformBreakdown[post.platform] =
      (platformBreakdown[post.platform] ?? 0) + 1;
    sentimentDistribution[post.sentiment] =
      (sentimentDistribution[post.sentiment] ?? 0) + 1;
    totalScore += post.sentimentScore ?? 0;
    for (const theme of post.themes ?? []) {
      themeCounts[theme] = (themeCounts[theme] ?? 0) + 1;
    }
  }

  return {
    totalPosts: posts.length,
    platformBreakdown,
    sentimentDistribution,
    topThemes: Object.entries(themeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([theme, count]) => ({ theme, count })),
    avgSentimentScore: posts.length > 0 ? totalScore / posts.length : 0,
    timeRange: {
      from: dates.length > 0 ? new Date(Math.min(...dates)).toISOString() : "",
      to: dates.length > 0 ? new Date(Math.max(...dates)).toISOString() : "",
    },
  };
}

export async function POST(request: Request) {
  try {
    const { brand = "unknown" } = await request.json();
    const posts = await getAllPosts();

    if (posts.length === 0) {
      return NextResponse.json(
        { error: "No posts available. Scrape data first." },
        { status: 400 }
      );
    }

    const friendli = new OpenAI({
      apiKey: process.env.FRIENDLI_TOKEN,
      baseURL: "https://api.friendli.ai/serverless/v1",
    });

    const stats = computeStats(posts);

    const samplePosts = [...posts]
      .sort((a, b) => b.likes + b.reposts - (a.likes + a.reposts))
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

    const response = await friendli.chat.completions.create({
      model: "meta-llama/Llama-3.3-70B-Instruct",
      messages: [
        {
          role: "system",
          content: `You are a competitive intelligence analyst. Generate a structured JSON report about a brand's social media presence. Return:
{
  "title": "descriptive title",
  "category": "PRODUCT" | "BILLING & SUPPORT" | "PLATFORM RELIABILITY" | "STRATEGY" | "AUTH & IDENTITY" | "DEVELOPER EXPERIENCE",
  "recipientTeam": "which team should see this",
  "executiveSummary": "2-3 sentences",
  "keyFindings": [{ "finding": "", "evidence": "", "sentiment": "positive|negative|neutral" }],
  "themes": [{ "name": "", "postCount": 0, "avgSentiment": 0, "trend": "up|down|stable" }],
  "recommendations": ["action items"],
  "riskLevel": "low|medium|high|critical"
}
Return ONLY valid JSON.`,
        },
        {
          role: "user",
          content: JSON.stringify({
            brand,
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
      title: reportData.title ?? `${brand} Overall Sentiment Analysis Report`,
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

    await saveReport(report);

    return NextResponse.json({ report });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? "Report generation failed" },
      { status: 500 }
    );
  }
}
