import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/chapters' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int().positive(),
    level: z.number().int().min(1).max(7),
    status: z.enum(['draft', 'in-review', 'published']).default('draft'),
    description: z.string(),
    tldr: z.array(z.string()).min(2).max(6),
    reading_time_min: z.number().int().positive().optional(),
    sources: z.array(z.string()).default([]),
    glossary: z.array(z.string()).default([]),
    interactives: z.array(z.string()).default([]),
    updated_at: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const glossary = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/glossary' }),
  schema: z.object({
    term: z.string(),
    aliases: z.array(z.string()).default([]),
    short: z.string(),
    tags: z.array(z.string()).default([]),
    also_see: z.array(z.string()).default([]),
    chapters: z.array(z.string()).default([]),
  }),
});

const library = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/library' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    kind: z.enum(['book', 'article', 'talk', 'blog', 'paper', 'course']),
    year: z.number().int().optional(),
    url: z.string().url().optional(),
    isbn: z.string().optional(),
    topics: z.array(z.string()).default([]),
    canonical: z.boolean().default(false),
    note: z.string().optional(),
  }),
});

export const collections = { chapters, glossary, library };
