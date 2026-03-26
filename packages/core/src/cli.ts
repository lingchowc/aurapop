import fs from "fs/promises";
import path from "path";
import { scrapeTwitter } from "./scrapers/twitter.js";
import { scrapeTikTok } from "./scrapers/tiktok.js";
import { analyzePosts } from "./analysis/sentiment.js";
import { generateReport } from "./analysis/report.js";
import type { RawPost, AnalyzedPost } from "./types.js";

const DATA_DIR = path.resolve(process.cwd(), "data");
const POSTS_DIR = path.join(DATA_DIR, "posts");
const REPORTS_DIR = path.join(DATA_DIR, "reports");

async function ensureDirs() {
  await fs.mkdir(POSTS_DIR, { recursive: true });
  await fs.mkdir(REPORTS_DIR, { recursive: true });
}

async function savePosts(posts: AnalyzedPost[], brand: string) {
  const filename = `${brand}-${Date.now()}.json`;
  await fs.writeFile(path.join(POSTS_DIR, filename), JSON.stringify(posts, null, 2));
  console.log(`Saved ${posts.length} posts to data/posts/${filename}`);
}

async function loadAllPosts(): Promise<AnalyzedPost[]> {
  const files = await fs.readdir(POSTS_DIR);
  const allPosts: AnalyzedPost[] = [];
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    const data = await fs.readFile(path.join(POSTS_DIR, file), "utf-8");
    allPosts.push(...JSON.parse(data));
  }
  return allPosts;
}

async function main() {
  await ensureDirs();
  const command = process.argv[2];
  const brand = process.argv[3] ?? process.env.AURAPOP_BRAND ?? "vercel";

  if (command === "scrape") {
    console.log(`\n🔍 AuraPop — Scraping "${brand}"\n`);
    const [twitterPosts, tiktokPosts] = await Promise.allSettled([
      scrapeTwitter(brand, 100),
      scrapeTikTok(brand, 50),
    ]);

    const allRaw: RawPost[] = [
      ...(twitterPosts.status === "fulfilled" ? twitterPosts.value : []),
      ...(tiktokPosts.status === "fulfilled" ? tiktokPosts.value : []),
    ];

    if (twitterPosts.status === "rejected") console.warn("[twitter] Failed:", twitterPosts.reason?.message);
    if (tiktokPosts.status === "rejected") console.warn("[tiktok] Failed:", tiktokPosts.reason?.message);

    console.log(`\n📦 Collected ${allRaw.length} posts total`);
    const analyzed = await analyzePosts(allRaw);
    await savePosts(analyzed, brand);

    const sentiments = analyzed.reduce((acc, p) => { acc[p.sentiment] = (acc[p.sentiment] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    console.log("\n📊 Sentiment breakdown:", sentiments);
  } else if (command === "report") {
    console.log(`\n📝 AuraPop — Generating report for "${brand}"\n`);
    const posts = await loadAllPosts();
    if (posts.length === 0) { console.error("No posts found. Run scrape first."); process.exit(1); }

    const report = await generateReport(posts, brand);
    const filename = `report-${brand}-${Date.now()}.json`;
    await fs.writeFile(path.join(REPORTS_DIR, filename), JSON.stringify(report, null, 2));
    console.log(`\n✅ Report saved to data/reports/${filename}`);
    console.log(`   Title: ${report.title}`);
    console.log(`   Risk: ${report.riskLevel}`);
  } else {
    console.log("Usage: npx tsx src/cli.ts scrape [brand] | report [brand]");
  }
}

main().catch(console.error);
