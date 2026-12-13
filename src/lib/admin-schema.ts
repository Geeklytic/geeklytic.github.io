import { z } from 'zod';
export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(120),
  category: z.enum(['Software development','3D design & development','Electronics & IoT','Everyday solutions']),
  description: z.string().trim().min(1).max(5000),
  image_url: z.union([z.literal(''), z.string().url().startsWith('https://')]),
  tags: z.string().trim().max(300), published: z.boolean(),
});
export const reviewSchema = z.object({
  id: z.string().uuid().optional(), client_name: z.string().trim().min(1).max(100),
  company: z.string().trim().max(150), quote: z.string().trim().min(1).max(2000),
  rating: z.number().int().min(1).max(5), published: z.boolean(),
});
export const deleteContentSchema = z.object({ table: z.enum(['projects','reviews']), id: z.string().uuid() });
