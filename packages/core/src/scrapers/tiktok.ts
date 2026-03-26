import { ApifyClient } from "apify-client";
import type { RawPost } from "../types.js";

export async function scrapeTikTok(hashtag: string, maxVideos = 50): Promise<RawPost[]> {
  const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
  const cleanTag = hashtag.replace(/^#/, "");
  console.log(`[tiktok] Scraping up to ${maxVideos} videos for #${cleanTag}...`);

  const run = await client.actor("clockworks/tiktok-hashtag-scraper").call({
    hashtags: [cleanTag],
    resultsPerPage: maxVideos,
  });

  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  console.log(`[tiktok] Got ${items.length} videos`);

  return items.map((video: any) => ({
    id: video.id ?? crypto.randomUUID(),
    platform: "tiktok" as const,
    author: video.authorMeta?.name ?? video.author ?? "unknown",
    authorFollowers: video.authorMeta?.fans ?? 0,
    content: video.text ?? video.caption ?? video.desc ?? "",
    url: video.webVideoUrl ?? `https://tiktok.com/@${video.author}/video/${video.id}`,
    likes: video.diggCount ?? video.stats?.diggCount ?? 0,
    reposts: video.shareCount ?? video.stats?.shareCount ?? 0,
    replies: video.commentCount ?? video.stats?.commentCount ?? 0,
    views: video.playCount ?? video.stats?.playCount ?? 0,
    createdAt: video.createTimeISO ?? new Date(video.createTime * 1000).toISOString(),
    scrapedAt: new Date().toISOString(),
  }));
}
