import type { CollectionEntry } from 'astro:content';

export type Chapter = CollectionEntry<'chapters'>;

export function sortChapters(chapters: Chapter[]): Chapter[] {
  return chapters.slice().sort((a, b) => a.data.order - b.data.order);
}

export function findAdjacent(chapters: Chapter[], currentSlug: string) {
  const sorted = sortChapters(chapters);
  const idx = sorted.findIndex((c) => c.id === currentSlug);
  return {
    prev: idx > 0 ? sorted[idx - 1] : null,
    next: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null,
  };
}

export function groupByLevel(chapters: Chapter[]): Map<number, Chapter[]> {
  const map = new Map<number, Chapter[]>();
  for (const ch of sortChapters(chapters)) {
    const list = map.get(ch.data.level) ?? [];
    list.push(ch);
    map.set(ch.data.level, list);
  }
  return map;
}

export function chapterHref(slug: string): string {
  return `/chapters/${slug}/`;
}
