export function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function formatRelative(dateStr: string) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return formatDate(dateStr);
}

export function sentimentColor(sentiment: string) {
  switch (sentiment) {
    case "positive":
      return "text-green-400";
    case "negative":
      return "text-red-400";
    case "mixed":
      return "text-yellow-400";
    default:
      return "text-gray-400";
  }
}

export function sentimentBg(sentiment: string) {
  switch (sentiment) {
    case "positive":
      return "bg-green-500/10 border-green-500/20";
    case "negative":
      return "bg-red-500/10 border-red-500/20";
    case "mixed":
      return "bg-yellow-500/10 border-yellow-500/20";
    default:
      return "bg-gray-500/10 border-gray-500/20";
  }
}

export function platformIcon(platform: string) {
  return platform === "twitter" ? "𝕏" : "♪";
}

export function urgencyColor(urgency: string) {
  switch (urgency) {
    case "critical":
      return "text-red-500 bg-red-500/10";
    case "high":
      return "text-orange-400 bg-orange-500/10";
    case "medium":
      return "text-yellow-400 bg-yellow-500/10";
    default:
      return "text-gray-400 bg-gray-500/10";
  }
}
