import { z } from 'zod'

export const contentParams = z.object({
  slug: z
    .string()
    .regex(
      /^[a-z0-9_-]{1,64}$/,
      'Slug may only contain lowercase letters, digits, - and _',
    ),
})

export const contentBody = z.object({
  body: z
    .string('Body is required')
    .max(500_000, 'Body is too long')
    .refine((text) => text.trim().length > 0, 'Body is required'),
})
