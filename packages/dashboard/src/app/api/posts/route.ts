import { NextResponse } from "next/server";
import { getAllPosts } from "@/lib/store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get("platform");
    const sentiment = searchParams.get("sentiment");

    let posts = await getAllPosts();

    if (platform && platform !== "all") {
      posts = posts.filter((p) => p.platform === platform);
    }
    if (sentiment && sentiment !== "all") {
      posts = posts.filter((p) => p.sentiment === sentiment);
    }

    return NextResponse.json({ posts, total: posts.length });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? "Failed to fetch posts" },
      { status: 500 }
    );
  }
}
