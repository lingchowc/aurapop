import OpenAI from "openai";
import { PERSONAS, type Persona } from "./personas.js";
import type { AnalyzedPost } from "../types.js";

export interface AgentVerdict {
  personaId: string;
  personaName: string;
  personaRole: string;
  personaAvatar: string;
  verdict: "favorable" | "unfavorable" | "neutral";
  confidence: number; // 0-100
  reasoning: string; // 2-3 sentences
  concerns: string[];
  excitement: string[];
  quotableReaction: string; // one punchy line, in-character
}

export interface FocusGroupResult {
  id: string;
  brand: string;
  overallFavorability: number; // percentage of favorable verdicts
  favorableCount: number;
  unfavorableCount: number;
  neutralCount: number;
  verdicts: AgentVerdict[];
  generatedAt: string;
  postCount: number;
}

function getFriendliClient() {
  return new OpenAI({
    apiKey: process.env.FRIENDLI_TOKEN,
    baseURL: "https://api.friendli.ai/serverless/v1",
  });
}

function buildAgentPrompt(persona: Persona, brand: string): string {
  return `You are ${persona.name}, a ${persona.age}-year-old ${persona.role}.

BACKGROUND: ${persona.background}

PERSONALITY: ${persona.personality}

YOUR EVALUATION LENS: ${persona.evaluationLens}

The user has scraped social media posts capturing current overarching market discussions and vibes. They want to launch a specific new product, concept, or brand called "${brand}". 
Based on the provided social media posts (representing the current market), evaluate how YOU (as this persona) would react to "${brand}" entering this space. Would your attitude be favorable, unfavorable, or neutral? Stay strictly in character.

Return ONLY valid JSON:
{
  "verdict": "favorable" | "unfavorable" | "neutral",
  "confidence": 0-100,
  "reasoning": "2-3 sentences explaining your verdict on the new brand based on the market vibe, in character, using first person",
  "concerns": ["concern 1", "concern 2"],
  "excitement": ["exciting thing 1", "exciting thing 2"],
  "quotableReaction": "One punchy sentence that captures your gut reaction, in your voice"
}`;
}

function prepareSocialContext(posts: AnalyzedPost[], brand: string): string {
  const sentimentCounts = posts.reduce(
    (acc, p) => {
      acc[p.sentiment] = (acc[p.sentiment] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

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

  const topNeutral = posts
    .filter((p) => p.sentiment === "neutral" || p.sentiment === "mixed")
    .sort((a, b) => b.likes + b.reposts - (a.likes + a.reposts))
    .slice(0, 3)
    .map((p) => `[${p.platform}] @${p.author}: "${p.content.substring(0, 200)}"`);

  const themes = posts
    .flatMap((p) => p.themes ?? [])
    .reduce((acc, t) => {
      acc[t] = (acc[t] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const topThemes = Object.entries(themes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([t, c]) => `${t} (${c} mentions)`);

  return `BRAND/PRODUCT: ${brand}
TOTAL POSTS ANALYZED: ${posts.length}
SENTIMENT BREAKDOWN: ${JSON.stringify(sentimentCounts)}
TOP THEMES: ${topThemes.join(", ")}

MOST-ENGAGED POSITIVE POSTS:
${topPositive.join("\n")}

MOST-ENGAGED NEGATIVE POSTS:
${topNegative.join("\n")}

NEUTRAL/MIXED POSTS:
${topNeutral.join("\n")}`;
}

async function evaluateAsPersona(
  client: OpenAI,
  persona: Persona,
  socialContext: string,
  brand: string
): Promise<AgentVerdict> {
  try {
    const response = await client.chat.completions.create({
      model: "meta-llama/Llama-3.3-70B-Instruct",
      messages: [
        { role: "system", content: buildAgentPrompt(persona, brand) },
        { role: "user", content: socialContext },
      ],
      temperature: 0.7, // Higher temp for personality variation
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
      reasoning: result.reasoning ?? "No reasoning provided.",
      concerns: result.concerns ?? [],
      excitement: result.excitement ?? [],
      quotableReaction: result.quotableReaction ?? "Hmm, interesting.",
    };
  } catch (err) {
    console.error(`[focus-group] ${persona.name} failed:`, err);
    return {
      personaId: persona.id,
      personaName: persona.name,
      personaRole: persona.shortRole,
      personaAvatar: persona.avatar,
      verdict: "neutral",
      confidence: 0,
      reasoning: "Could not complete evaluation.",
      concerns: [],
      excitement: [],
      quotableReaction: "I need more information.",
    };
  }
}

export async function runFocusGroup(
  posts: AnalyzedPost[],
  brand: string
): Promise<FocusGroupResult> {
  const client = getFriendliClient();
  const socialContext = prepareSocialContext(posts, brand);

  console.log(
    `[focus-group] Running ${PERSONAS.length} persona agents for "${brand}"...`
  );

  // Run all 10 agents in parallel for speed
  const verdicts = await Promise.all(
    PERSONAS.map((persona) => {
      console.log(`[focus-group] ${persona.avatar} ${persona.name} is evaluating...`);
      return evaluateAsPersona(client, persona, socialContext, brand);
    })
  );

  const favorableCount = verdicts.filter((v) => v.verdict === "favorable").length;
  const unfavorableCount = verdicts.filter(
    (v) => v.verdict === "unfavorable"
  ).length;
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

  console.log(
    `[focus-group] Done! Overall favorability: ${result.overallFavorability}% (${favorableCount} favorable, ${unfavorableCount} unfavorable, ${neutralCount} neutral)`
  );

  return result;
}
