import { ApifyClient } from "apify-client";
import type { RawPost } from "../types.js";

export async function scrapeTwitter(query: string, maxTweets = 100): Promise<RawPost[]> {
  const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
  console.log(`[twitter] Scraping up to ${maxTweets} tweets for "${query}"...`);

  const run = await client.actor("xtdata/twitter-x-scraper").call({
    searchTerms: [query],
    maxTweets,
    addUserInfo: true,
    scrapeTweetReplies: false,
  });

  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  console.log(`[twitter] Got ${items.length} tweets`);

  return items.map((tweet: any) => ({
    id: tweet.id ?? crypto.randomUUID(),
    platform: "twitter" as const,
    author: tweet.author?.userName ?? tweet.user?.screen_name ?? "unknown",
    authorFollowers: tweet.author?.followers ?? tweet.user?.followers_count ?? 0,
    content: tweet.text ?? tweet.full_text ?? "",
    url: tweet.url ?? `https://x.com/i/status/${tweet.id}`,
    likes: tweet.likeCount ?? tweet.favorite_count ?? 0,
    reposts: tweet.retweetCount ?? tweet.retweet_count ?? 0,
    replies: tweet.replyCount ?? tweet.reply_count ?? 0,
    createdAt: tweet.createdAt ?? tweet.created_at ?? new Date().toISOString(),
    scrapedAt: new Date().toISOString(),
  }));
}
