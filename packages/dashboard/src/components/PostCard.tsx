"use client";

import {
  cn,
  formatRelative,
  sentimentColor,
  sentimentBg,
  platformIcon,
  urgencyColor,
} from "@/lib/utils";
import type { AnalyzedPost } from "@/lib/types";

interface PostCardProps {
  post: AnalyzedPost;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <a
      href={post.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "block rounded-xl border p-4 transition hover:border-gray-600",
        sentimentBg(post.sentiment)
      )}
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{platformIcon(post.platform)}</span>
          <span className="text-sm font-medium text-gray-300">
            @{post.author}
          </span>
        </div>
        <span className="text-xs text-gray-500">
          {formatRelative(post.createdAt)}
        </span>
      </div>

      {/* Content */}
      <p className="mb-3 text-sm leading-relaxed text-gray-300">
        {post.content.length > 280
          ? post.content.substring(0, 280) + "..."
          : post.content}
      </p>

      {/* Themes */}
      {post.themes?.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1">
          {post.themes.map((theme) => (
            <span
              key={theme}
              className="rounded-full bg-surface-600 px-2 py-0.5 text-xs text-gray-400"
            >
              {theme}
            </span>
          ))}
        </div>
      )}

      {/* Footer — sentiment + engagement */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={cn("text-xs font-medium", sentimentColor(post.sentiment))}>
            {post.sentiment}
            <span className="ml-1 text-gray-600">
              ({post.sentimentScore > 0 ? "+" : ""}
              {post.sentimentScore.toFixed(2)})
            </span>
          </span>
          {post.urgency !== "low" && (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-xs font-medium",
                urgencyColor(post.urgency)
              )}
            >
              {post.urgency}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>{post.likes.toLocaleString()} likes</span>
          <span>{post.reposts.toLocaleString()} reposts</span>
          {post.views && <span>{post.views.toLocaleString()} views</span>}
        </div>
      </div>
    </a>
  );
}
