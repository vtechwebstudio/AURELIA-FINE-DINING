import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(120, 'Name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(254, 'Email address is too long.'),
  subject: z
    .string()
    .trim()
    .min(2, 'Please include a brief subject (at least 2 characters).')
    .max(180, 'Subject must be 180 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a bit more detail (at least 10 characters).')
    .max(3000, 'Message must be 3,000 characters or fewer.'),
  idempotency_key: z
    .string()
    .trim()
    .min(12)
    .max(128)
    .optional(),
  // Honeypot field
  website: z.string().max(0, 'Invalid submission.').optional().default(''),
});

export type ContactInput = z.infer<typeof contactSchema>;
