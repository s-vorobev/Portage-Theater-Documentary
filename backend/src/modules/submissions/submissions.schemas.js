import { z } from 'zod'

const MAX_MESSAGE_WORDS = 100

const countWords = (text) => text.split(/\s+/).filter(Boolean).length

// Strips everything but digits; a blank or digit-less value becomes null.
const normalizePhone = (value) => {
  if (typeof value !== 'string') return value
  const digits = value.replace(/\D/g, '')
  return digits === '' ? null : digits
}

export const submissionParams = z.object({
  id: z.uuid('Invalid submission id'),
})

export const submissionListQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})

export const submissionBody = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  email: z
    .string()
    .trim()
    .max(100)
    .pipe(z.email('Must be a valid email address')),
  phone: z.preprocess(
    normalizePhone,
    z
      .string()
      .regex(/^\d{10}$/, 'Must be a 10-digit phone number')
      .nullish()
      .transform((value) => value ?? null),
  ),
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(2000, 'Message is too long')
    .refine((text) => countWords(text) <= MAX_MESSAGE_WORDS, {
      message: `Message must be ${MAX_MESSAGE_WORDS} words or fewer`,
    }),
})
