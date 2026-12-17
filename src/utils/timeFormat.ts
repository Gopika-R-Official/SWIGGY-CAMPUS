/**
 * Formats ISO-8601 timestamps dynamically relative to the current time.
 * Falls back gracefully for any legacy pre-migration display strings.
 */
export function formatRelativeTimestamp(
  value: string,
  nowMs: number = Date.now()
): string {
  const parsedMs = Date.parse(value);
  if (Number.isNaN(parsedMs)) {
    return value;
  }

  const diffSeconds = Math.max(0, Math.floor((nowMs - parsedMs) / 1000));

  if (diffSeconds < 45) {
    return 'Just now';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} ${diffMinutes === 1 ? 'min' : 'mins'} ago`;
  }

  const dateObj = new Date(parsedMs);
  const timeStr = dateObj.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? 'hr' : 'hrs'} ago · ${timeStr}`;
  }

  const dateStr = dateObj.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
  return `${dateStr}, ${timeStr}`;
}
