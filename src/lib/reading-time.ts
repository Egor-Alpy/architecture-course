const RU_WORDS_PER_MIN = 180;

export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / RU_WORDS_PER_MIN));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} мин`;
}
