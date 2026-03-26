import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getAllPosts, getAllFocusGroups, saveFocusGroup } from "@/lib/store";
import type { AnalyzedPost, FocusGroupResult, AgentVerdict } from "@/lib/types";

// Persona definitions — mirrored from core for dashboard use
const PERSONAS = [
  { id: "zara", name: "Zara", shortRole: "Gen Z", avatar: "🎨", age: 22, role: "Gen Z Content Creator", background: "22-year-old content creator with 200K TikTok followers. Lives online, highly attuned to brand aesthetics and social proof.", personality: "Energetic, trend-aware, skeptical of corporate speak, values authenticity and vibes over specs.", lens: "Does this product have good vibes? Is it aesthetically pleasing? Would I share this with my audience?" },
  { id: "marcus", name: "Marcus", shortRole: "CTO", avatar: "🏗️", age: 38, role: "CTO at Series B Startup", background: "38-year-old CTO managing a 25-person engineering team. Scaling from 10K to 1M users.", personality: "Analytical, pragmatic, values stability and great DX.", lens: "Will this scale? How's the developer experience? What's the migration cost?" },
  { id: "linda", name: "Linda", shortRole: "Mom / SMB", avatar: "🏠", age: 45, role: "Suburban Mom & Small Business Owner", background: "45-year-old mom of 3 who runs an Etsy shop. Not technical but resourceful.", personality: "Practical, price-conscious, values simplicity and customer support.", lens: "Can I use this without a CS degree? What does it cost? Is there someone to call if it breaks?" },
  { id: "raj", name: "Raj", shortRole: "Indie Hacker", avatar: "🚀", age: 29, role: "Indie Hacker & Solopreneur", background: "29-year-old indie hacker with 3 micro-SaaS products. Ships fast, optimizes for cost.", personality: "Scrappy, opinionated, allergic to lock-in and bloat.", lens: "How fast can I ship? What's the free tier? Will I get vendor-locked?" },
  { id: "elena", name: "Elena", shortRole: "Enterprise", avatar: "📋", age: 52, role: "Enterprise Procurement Lead", background: "52-year-old procurement director at a Fortune 500. Has a 47-page vendor assessment checklist.", personality: "Risk-averse, thorough, values compliance and vendor stability.", lens: "Is this SOC 2 compliant? What's the SLA? Can I get an enterprise agreement?" },
  { id: "tyler", name: "Tyler", shortRole: "Student", avatar: "📚", age: 20, role: "CS Student", background: "20-year-old sophomore CS student learning full-stack dev. Budget: $0.", personality: "Enthusiastic but easily overwhelmed. Values free tiers and good tutorials.", lens: "Can I use this for free? Are the docs beginner-friendly? Is this cool?" },
  { id: "keiko", name: "Keiko", shortRole: "UX Designer", avatar: "✨", age: 33, role: "Senior UX Designer at FAANG", background: "33-year-old senior UX designer with 10 years experience. Notices every misaligned pixel.", personality: "Detail-oriented, opinionated about design, values accessibility.", lens: "How's the UI polish? Is it accessible? What's the mobile experience?" },
  { id: "omar", name: "Omar", shortRole: "DevRel", avatar: "🎙️", age: 30, role: "DevRel Engineer", background: "30-year-old developer relations engineer. Evaluates from community and technical angles.", personality: "Community-focused, balanced between hype and reality.", lens: "How's the docs? Is the community healthy? Does the team respond to issues?" },
  { id: "priya", name: "Priya", shortRole: "ML Engineer", avatar: "🔬", age: 35, role: "ML Engineer & Data Scientist", background: "35-year-old ML engineer at health-tech. Works with large datasets.", personality: "Methodical, data-driven, skeptical of benchmarks.", lens: "How does it handle large datasets? What's the actual latency? Can I trust this?" },
  { id: "james", name: "James", shortRole: "Journalist", avatar: "📰", age: 41, role: "Tech Journalist", background: "41-year-old senior tech journalist. Has covered every hype cycle.", personality: "Skeptical but fair, looks for the narrative and controversy.", lens: "What's the real story? Is the hype justified? What are they not telling us?" },
];

function buildPrompt(persona: typeof PERSONAS[0]) {
  return `You are ${persona.name}, a ${persona.age}-year-old ${persona.role}.
BACKGROUND: ${persona.background}
PERSONALITY: ${persona.personality}
YOUR LENS: ${persona.lens}

Evaluate the product based on real social media posts. Stay in character. Return ONLY valid JSON:
{
  "verdict": "favorable" | "unfavorable" | "neutral",
  "confidence": 0-100,
  "reasoning": "2-3 sentences in first person, in character",
  "concerns": ["concern 1", "concern 2"],
  "excitement": ["exciting thing 1", "exciting thing 2"],
  "quotableReaction": "One punchy sentence capturing your gut reaction"
}`;
}

function buildContext(posts: AnalyzedPost[], brand: string) {
  const sentiments = posts.reduce((acc, p) => {
    acc[p.sentiment] = (acc[p.sentiment] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topPositive = posts
    .filter((p) => p.sentiment === "positive")
    .sort((a, b) => b.likes + b.reposts - (a.likes + a.reposts))
    .slice(0, 5)
    .map((p) => `[${p.platform}] @${p.author}: "${p.content.substring(0, 200)}"`);

  const topNegative = posts
    .filter((p) => p.sentiment === "negative")
    .sort((a, b) => b.likes + b.reposts - (a.likes + a.reposts))
    .slice(0, 5)
    .map((p) => `[${p.platform}] @${p.author}: "${p.content.substring(0, 200)}"`);

  const themes = posts.flatMap((p) => p.themes ?? []).reduce((acc, t) => {
    acc[t] = (acc[t] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topThemes = Object.entries(themes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([t, c]) => `${t} (${c})`);

  return `BRAND: ${brand}
POSTS: ${posts.length}
SENTIMENTS: ${JSON.stringify(sentiments)}
THEMES: ${topThemes.join(", ")}

POSITIVE:\n${topPositive.join("\n")}

NEGATIVE:\n${topNegative.join("\n")}`;
}

export async function GET() {
  try {
    const focusGroups = await getAllFocusGroups();
    return NextResponse.json({ focusGroups });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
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

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const context = buildContext(posts, brand);

    // Run all 10 agents in parallel
    const verdicts: AgentVerdict[] = await Promise.all(
      PERSONAS.map(async (persona) => {
        try {
          const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: buildPrompt(persona) },
              { role: "user", content: context },
            ],
            temperature: 0.7,
            max_tokens: 1024,
          });

          const text = response.choices[0]?.message?.content ?? "{}";
          const result = JSON.parse(text);

          return {
            personaId: persona.id,
            personaName: persona.name,
            personaRole: persona.shortRole,
            personaAvatar: persona.avatar,
            verdict: result.verdict ?? "neutral",
            confidence: Math.min(100, Math.max(0, result.confidence ?? 50)),
            reasoning: result.reasoning ?? "No reasoning.",
            concerns: result.concerns ?? [],
            excitement: result.excitement ?? [],
            quotableReaction: result.quotableReaction ?? "Interesting.",
          } as AgentVerdict;
        } catch {
          return {
            personaId: persona.id,
            personaName: persona.name,
            personaRole: persona.shortRole,
            personaAvatar: persona.avatar,
            verdict: "neutral" as const,
            confidence: 0,
            reasoning: "Could not complete evaluation.",
            concerns: [],
            excitement: [],
            quotableReaction: "I need more data.",
          };
        }
      })
    );

    const favorableCount = verdicts.filter((v) => v.verdict === "favorable").length;
    const unfavorableCount = verdicts.filter((v) => v.verdict === "unfavorable").length;
    const neutralCount = verdicts.filter((v) => v.verdict === "neutral").length;

    const result: FocusGroupResult = {
      id: crypto.randomUUID(),
      brand,
      overallFavorability: Math.round((favorableCount / verdicts.length) * 100),
      favorableCount,
      unfavorableCount,
      neutralCount,
      verdicts,
      generatedAt: new Date().toISOString(),
      postCount: posts.length,
    };

    await saveFocusGroup(result);

    return NextResponse.json({ focusGroup: result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
