
import { z } from 'zod';

export const postFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  content: z.string().min(10, "Content must be at least 10 characters long."),
  excerpt: z.string().min(5, "Excerpt must be at least 5 characters long."),
  featuredImage: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (val.startsWith('/')) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      'Please enter a valid http(s) URL or choose a preset cover image.'
    ),
  author: z.string().min(2, "Author name must be at least 2 characters long."),
  category: z.string().min(2, "Category must be at least 2 characters long."),
  tags: z.string().min(1, "Please enter at least one tag, comma-separated."),
  readTime: z.string().min(1, "Read time is required (e.g., '5 min read')."),
});

export type PostFormSchemaType = z.infer<typeof postFormSchema>;
