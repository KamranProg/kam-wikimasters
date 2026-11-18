import { z } from "zod";

// https only: plain z.url() also accepts javascript: and data: URLs.
const httpsUrl = z
  .url({
    protocol: /^https$/,
    hostname: z.regexes.domain,
    error: "Image URL must be a valid https URL",
  })
  .max(2048, "Image URL is too long");

// strictObject: unknown keys (authorId, slug, published...) are rejected, not ignored.
export const createArticleSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  // Not trimmed: leading indentation is meaningful markdown.
  content: z
    .string()
    .min(1, "Content is required")
    .max(100_000, "Content must be at most 100,000 characters")
    .refine((s) => s.trim().length > 0, "Content is required"),
  imageUrl: httpsUrl.optional(),
  // The author decides whether their own article is published or a draft.
  published: z.boolean().optional(),
});

// partial() keeps the strictness.
export const updateArticleSchema = createArticleSchema.partial();

export type CreateArticleValues = z.infer<typeof createArticleSchema>;
export type UpdateArticleValues = z.infer<typeof updateArticleSchema>;
