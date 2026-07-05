/*
 * LocalStorage-based reading progress. Читается / пишется только в браузере.
 * Ключи неймспейсятся под 'ac:' (architecture-course).
 */

const KEY_READ = 'ac:read-chapters';
const KEY_QUIZ = 'ac:quiz-scores';
const KEY_INTERACTIVE = 'ac:interactives';
const KEY_THEME = 'ac:theme';

type QuizScore = { correct: number; total: number; at: number };
type InteractiveState = { completed: boolean; attempts: number; at: number };

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isBrowser() {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

export function getReadChapters(): Set<string> {
  if (!isBrowser()) return new Set();
  const arr = safeParse<string[]>(localStorage.getItem(KEY_READ), []);
  return new Set(arr);
}

export function toggleReadChapter(slug: string): boolean {
  if (!isBrowser()) return false;
  const set = getReadChapters();
  if (set.has(slug)) {
    set.delete(slug);
  } else {
    set.add(slug);
  }
  localStorage.setItem(KEY_READ, JSON.stringify([...set]));
  return set.has(slug);
}

export function getQuizScore(chapterSlug: string): QuizScore | null {
  if (!isBrowser()) return null;
  const all = safeParse<Record<string, QuizScore>>(localStorage.getItem(KEY_QUIZ), {});
  return all[chapterSlug] ?? null;
}

export function setQuizScore(chapterSlug: string, score: QuizScore): void {
  if (!isBrowser()) return;
  const all = safeParse<Record<string, QuizScore>>(localStorage.getItem(KEY_QUIZ), {});
  all[chapterSlug] = score;
  localStorage.setItem(KEY_QUIZ, JSON.stringify(all));
}

export function getInteractive(id: string): InteractiveState | null {
  if (!isBrowser()) return null;
  const all = safeParse<Record<string, InteractiveState>>(
    localStorage.getItem(KEY_INTERACTIVE),
    {},
  );
  return all[id] ?? null;
}

export function setInteractive(id: string, state: InteractiveState): void {
  if (!isBrowser()) return;
  const all = safeParse<Record<string, InteractiveState>>(
    localStorage.getItem(KEY_INTERACTIVE),
    {},
  );
  all[id] = state;
  localStorage.setItem(KEY_INTERACTIVE, JSON.stringify(all));
}

export function getTheme(): 'dark' | 'light' | null {
  if (!isBrowser()) return null;
  const v = localStorage.getItem(KEY_THEME);
  return v === 'light' || v === 'dark' ? v : null;
}

export function setTheme(t: 'dark' | 'light'): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEY_THEME, t);
  document.documentElement.setAttribute('data-theme', t);
}

export const STORAGE_KEYS = {
  read: KEY_READ,
  quiz: KEY_QUIZ,
  interactive: KEY_INTERACTIVE,
  theme: KEY_THEME,
} as const;
