export interface RawPost {
  id: string;
  platform: "twitter" | "tiktok";
  author: string;
  authorFollowers: number;
  content: string;
  url: string;
  likes: number;
  reposts: number;
  replies: number;
  views?: number;
  createdAt: string;
  scrapedAt: string;
}

export interface AnalyzedPost extends RawPost {
  sentiment: "positive" | "negative" | "neutral" | "mixed";
  sentimentScore: number;
  themes: string[];
  urgency: "low" | "medium" | "high" | "critical";
  summary: string;
}

export interface Report {
  id: string;
  title: string;
  category: string;
  recipientTeam: string;
  executiveSummary: string;
  keyFindings: { finding: string; evidence: string; sentiment: string }[];
  themes: { name: string; postCount: number; avgSentiment: number; trend: "up" | "down" | "stable" }[];
  recommendations: string[];
  riskLevel: "low" | "medium" | "high" | "critical";
  generatedAt: string;
  postCount: number;
  stats: ReportStats;
}

export interface ReportStats {
  totalPosts: number;
  platformBreakdown: Record<string, number>;
  sentimentDistribution: Record<string, number>;
  topThemes: { theme: string; count: number }[];
  avgSentimentScore: number;
  timeRange: { from: string; to: string };
}

export interface ScrapeJob {
  id: string;
  brand: string;
  platforms: ("twitter" | "tiktok")[];
  status: "pending" | "scraping" | "analyzing" | "complete" | "error";
  postsCollected: number;
  postsAnalyzed: number;
  startedAt: string;
  completedAt?: string;
  error?: string;
}
