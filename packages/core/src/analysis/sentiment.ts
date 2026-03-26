import OpenAI from "openai";
import type { RawPost, AnalyzedPost } from "../types.js";

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

const ANALYSIS_PROMPT = `You are a social media sentiment analyst. Analyze each post and return a JSON object with a "results" array. For each post (matching input order), provide:
- sentiment: "positive" | "negative" | "neutral" | "mixed"
- sentimentScore: number from -1.0 (very negative) to 1.0 (very positive)
- themes: string[] (2-4 key themes/topics mentioned)
- urgency: "low" | "medium" | "high" | "critical" (based on negativity + reach)
- summary: one-line summary of the post's message
Return ONLY valid JSON: { "results": [ ... ] }`;

export async function analyzePosts(posts: RawPost[]): Promise<AnalyzedPost[]> {
  const client = getOpenAIClient();
  const chunks = chunkArray(posts, 15);
  const results: AnalyzedPost[] = [];

  console.log(`[analysis] Analyzing ${posts.length} posts in ${chunks.length} batches...`);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`[analysis] Batch ${i + 1}/${chunks.length} (${chunk.length} posts)`);

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: ANALYSIS_PROMPT },
          {
            role: "user",
            content: JSON.stringify(
              chunk.map((p, idx) => ({
                index: idx,
                platform: p.platform,
                content: p.content.substring(0, 500),
                likes: p.likes,
                reposts: p.reposts,
                authorFollowers: p.authorFollowers,
              }))
            ),
          },
        ],
        temperature: 0.1,
        max_tokens: 4096,
      });

      const text = response.choices[0]?.message?.content ?? "{}";
      const parsed = JSON.parse(text);
      const analysisResults = parsed.results ?? parsed;

      chunk.forEach((post, idx) => {
        const analysis = analysisResults[idx] ?? {
          sentiment: "neutral",
          sentimentScore: 0,
          themes: [],
          urgency: "low",
          summary: post.content.substring(0, 100),
        };
        results.push({ ...post, ...analysis });
      });
    } catch (err) {
      console.error(`[analysis] Batch ${i + 1} failed:`, err);
      chunk.forEach((post) => {
        results.push({
          ...post,
          sentiment: "neutral",
          sentimentScore: 0,
          themes: [],
          urgency: "low",
          summary: post.content.substring(0, 100),
        });
      });
    }
  }

  console.log(`[analysis] Done — ${results.length} posts analyzed`);
  return results;
}
