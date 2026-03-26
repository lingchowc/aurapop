"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import PostCard from "./PostCard";
import type { AnalyzedPost } from "@/lib/types";

interface PostsGridProps {
  posts: AnalyzedPost[];
}

type Filter = "all" | "twitter" | "tiktok";
type SentimentFilter = "all" | "positive" | "negative" | "neutral" | "mixed";

export default function PostsGrid({ posts }: PostsGridProps) {
  const [platformFilter, setPlatformFilter] = useState<Filter>("all");
  const [sentimentFilter, setSentimentFilter] = useState<SentimentFilter>("all");

  const filtered = posts.filter((p) => {
    if (platformFilter !== "all" && p.platform !== platformFilter) return false;
    if (sentimentFilter !== "all" && p.sentiment !== sentimentFilter) return false;
    return true;
  });

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Platform:</span>
          {(["all", "twitter", "tiktok"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setPlatformFilter(f)}
              className={cn(
                "rounded-md px-2 py-1 text-xs transition",
                platformFilter === f
                  ? "bg-accent text-white"
                  : "bg-surface-600 text-gray-400 hover:text-gray-200"
              )}
            >
              {f === "all" ? "All" : f === "twitter" ? "X/Twitter" : "TikTok"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Sentiment:</span>
          {(["all", "positive", "negative", "neutral", "mixed"] as SentimentFilter[]).map(
            (f) => (
              <button
                key={f}
                onClick={() => setSentimentFilter(f)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs capitalize transition",
                  sentimentFilter === f
                    ? "bg-accent text-white"
                    : "bg-surface-600 text-gray-400 hover:text-gray-200"
                )}
              >
                {f}
              </button>
            )
          )}
        </div>

        <span className="ml-auto text-xs text-gray-500">
          {filtered.length} of {posts.length} posts
        </span>
      </div>

      {/* Grid */}
      <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {filtered.map((post) => (
          <div key={post.id} className="mb-4 break-inside-avoid">
            <PostCard post={post} />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-20 text-center text-gray-500">
          {posts.length === 0
            ? "No posts collected yet. Click \"Scrape\" to start."
            : "No posts match the current filters."}
        </div>
      )}
    </div>
  );
}
