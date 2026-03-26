"use client";

import { cn, platformIcon, sentimentColor, formatRelative } from "@/lib/utils";
import type { AnalyzedPost } from "@/lib/types";

interface LiveDataViewProps {
  posts: AnalyzedPost[];
  isLoading: boolean;
}

export default function LiveDataView({ posts, isLoading }: LiveDataViewProps) {
  // Show newest posts first, limited to 50 for live view
  const livePosts = posts.slice(0, 50);

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-200">
          Live Data Sourcing Agent
        </h2>
        {isLoading && (
          <span className="flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            Scraping...
          </span>
        )}
        <span className="text-xs text-gray-500">
          {posts.length} posts collected
        </span>
      </div>

      {/* Live feed — vertical list */}
      <div className="space-y-2">
        {livePosts.map((post) => (
          <a
            key={post.id}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-4 rounded-lg border border-surface-600 bg-surface-800 p-4 transition hover:border-surface-500 hover:bg-surface-700/50 block"
          >
            {/* Platform icon */}
            <span className="mt-0.5 text-xl">{platformIcon(post.platform)}</span>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-300">
                  @{post.author}
                </span>
                {post.authorFollowers > 1000 && (
                  <span className="text-xs text-gray-600">
                    {(post.authorFollowers / 1000).toFixed(1)}K followers
                  </span>
                )}
                <span className="text-xs text-gray-600">
                  {formatRelative(post.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-400">
                {post.content.length > 200
                  ? post.content.substring(0, 200) + "..."
                  : post.content}
              </p>
            </div>

            {/* Sentiment badge */}
            <div className="flex-shrink-0 text-right">
              <span
                className={cn(
                  "text-xs font-medium",
                  sentimentColor(post.sentiment)
                )}
              >
                {post.sentiment}
              </span>
              <div className="mt-1 text-xs text-gray-600">
                {post.likes} likes · {post.reposts} reposts
              </div>
            </div>
          </a>
        ))}

        {livePosts.length === 0 && !isLoading && (
          <div className="py-20 text-center text-gray-500">
            <p className="text-lg">No data yet</p>
            <p className="mt-2 text-sm">
              Click "Scrape" to start collecting posts
            </p>
          </div>
        )}

        {isLoading && livePosts.length === 0 && (
          <div className="py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            <p className="mt-4 text-sm text-gray-500">
              Collecting posts from social media...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
