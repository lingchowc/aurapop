import { NextResponse } from "next/server";
import { ApifyClient } from "apify-client";
import OpenAI from "openai";
import { savePosts, setJob } from "@/lib/store";
import type { RawPost, AnalyzedPost, ScrapeJob } from "@/lib/types";

export const maxDuration = 120; // Allow up to 2 minutes

export async function POST(request: Request) {
  try {
    const { brand, platforms = ["twitter", "tiktok"] } = await request.json();

    if (!brand) {
      return NextResponse.json(
        { error: "Brand name is required" },
        { status: 400 }
      );
    }

    const jobId = crypto.randomUUID();
    const job: ScrapeJob = {
      id: jobId,
      brand,
      platforms,
      status: "scraping",
      postsCollected: 0,
      postsAnalyzed: 0,
      startedAt: new Date().toISOString(),
    };
    setJob(job);

    // Run scraping in background
    (async () => {
      try {
        const client = new ApifyClient({
          token: process.env.APIFY_TOKEN,
        });

        const allRaw: RawPost[] = [];

        // Twitter scrape
        if (platforms.includes("twitter")) {
          try {
            const run = await client
              .actor("xtdata/twitter-x-scraper")
              .call({
                searchTerms: [brand],
                maxTweets: 100,
                addUserInfo: true,
                scrapeTweetReplies: false,
              });

            const { items } = await client
              .dataset(run.defaultDatasetId)
              .listItems();

            const tweets: RawPost[] = items.map((t: any) => ({
              id: t.id ?? crypto.randomUUID(),
              platform: "twitter" as const,
              author: t.author?.userName ?? "unknown",
              authorFollowers: t.author?.followers ?? 0,
              content: t.text ?? "",
              url: t.url ?? `https://x.com/i/status/${t.id}`,
              likes: t.likeCount ?? 0,
              reposts: t.retweetCount ?? 0,
              replies: t.replyCount ?? 0,
              createdAt: t.createdAt ?? new Date().toISOString(),
              scrapedAt: new Date().toISOString(),
            }));

            allRaw.push(...tweets);
          } catch (err) {
            console.error("[scrape] Twitter failed:", err);
          }
        }

        // TikTok scrape
        if (platforms.includes("tiktok")) {
          try {
            const run = await client
              .actor("clockworks/tiktok-hashtag-scraper")
              .call({
                hashtags: [brand.replace(/^#/, "")],
                resultsPerPage: 50,
              });

            const { items } = await client
              .dataset(run.defaultDatasetId)
              .listItems();

            const videos: RawPost[] = items.map((v: any) => ({
              id: v.id ?? crypto.randomUUID(),
              platform: "tiktok" as const,
              author: v.authorMeta?.name ?? "unknown",
              authorFollowers: v.authorMeta?.fans ?? 0,
              content: v.text ?? v.caption ?? "",
              url: v.webVideoUrl ?? "",
              likes: v.diggCount ?? 0,
              reposts: v.shareCount ?? 0,
              replies: v.commentCount ?? 0,
              views: v.playCount ?? 0,
              createdAt:
                v.createTimeISO ??
                new Date((v.createTime ?? 0) * 1000).toISOString(),
              scrapedAt: new Date().toISOString(),
            }));

            allRaw.push(...videos);
          } catch (err) {
            console.error("[scrape] TikTok failed:", err);
          }
        }

        job.postsCollected = allRaw.length;
        job.status = "analyzing";
        setJob(job);

        // Analyze with Friendli
        const friendli = new OpenAI({
          apiKey: process.env.FRIENDLI_TOKEN,
          baseURL: "https://api.friendli.ai/serverless/v1",
        });

        const analyzed: AnalyzedPost[] = [];
        const chunkSize = 15;

        for (let i = 0; i < allRaw.length; i += chunkSize) {
          const chunk = allRaw.slice(i, i + chunkSize);

          try {
            const response = await friendli.chat.completions.create({
              model: "meta-llama/Llama-3.3-70B-Instruct",
              messages: [
                {
                  role: "system",
                  content: `Analyze each social media post. Return JSON: { "results": [{ "sentiment": "positive"|"negative"|"neutral"|"mixed", "sentimentScore": -1.0 to 1.0, "themes": ["theme1", "theme2"], "urgency": "low"|"medium"|"high"|"critical", "summary": "one line" }] }`,
                },
                {
                  role: "user",
                  content: JSON.stringify(
                    chunk.map((p, idx) => ({
                      index: idx,
                      platform: p.platform,
                      content: p.content.substring(0, 500),
                      likes: p.likes,
                      reposts: p.reposts,
                    }))
                  ),
                },
              ],
              temperature: 0.1,
              max_tokens: 4096,
            });

            const text = response.choices[0]?.message?.content ?? "{}";
            const parsed = JSON.parse(text);
            const results = parsed.results ?? parsed;

            chunk.forEach((post, idx) => {
              const analysis = results[idx] ?? {
                sentiment: "neutral",
                sentimentScore: 0,
                themes: [],
                urgency: "low",
                summary: post.content.substring(0, 100),
              };
              analyzed.push({ ...post, ...analysis });
            });
          } catch {
            // Fallback
            chunk.forEach((post) => {
              analyzed.push({
                ...post,
                sentiment: "neutral",
                sentimentScore: 0,
                themes: [],
                urgency: "low",
                summary: post.content.substring(0, 100),
              });
            });
          }

          job.postsAnalyzed = analyzed.length;
          setJob(job);
        }

        // Save to disk
        await savePosts(analyzed, brand);

        job.status = "complete";
        job.completedAt = new Date().toISOString();
        setJob(job);
      } catch (err: any) {
        job.status = "error";
        job.error = err.message;
        setJob(job);
      }
    })();

    return NextResponse.json({ jobId, status: "started" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? "Scrape failed" },
      { status: 500 }
    );
  }
}
