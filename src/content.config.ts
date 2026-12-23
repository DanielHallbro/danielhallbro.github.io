import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tag: z.string(),
    category: z.enum(['defensive', 'offensive', 'devsecops']).optional(),
    techs: z.array(z.string()),
    github: z.string().optional(),
    privateNote: z.string().optional(),
    live: z.string().url().optional(),
    demo: z.string().url().optional(),
    date: z.string(),
    description: z.string(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    tag: z.string(),
    date: z.string(),
    description: z.string(),
  }),
});

export const collections = { projects, blog };