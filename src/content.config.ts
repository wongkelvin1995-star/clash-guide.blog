import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(8),
    description: z.string().min(40).max(160),
    section: z.enum(['tutorials', 'wiki', 'security']),
    topic: z.enum(['cfw', 'client', 'airport', 'tech', 'safety']),
    order: z.number().int(),
    updated: z.coerce.date(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };
