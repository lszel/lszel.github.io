import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({ title: z.string(), description: z.string(), date: z.coerce.date(), category: z.string(), tags: z.array(z.string().trim().min(1)).default([]),
    project: z.string().min(1).optional(), repository: z.string().regex(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/).optional(),
    series: z.string().min(1).optional(), part: z.number().int().positive().optional(),
    featured: z.boolean().default(false), cover: z.string().regex(/^\/media\/[a-z0-9-]+\/cover\.webp$/).optional(),
    draft: z.boolean().default(true) }).refine(d=>Boolean(d.series)===Boolean(d.part),'Specify both series and part')
});
export const collections = { articles };
