import 'dotenv/config'
import { z } from 'zod'

// Blank values in .env count as unset, so optional variables can stay empty.
const blankAsUnset = (schema) =>
  z.preprocess(
    (value) =>
      typeof value === 'string' && value.trim() === '' ? undefined : value,
    schema,
  )

const booleanFlag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true')

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3001),

  DATABASE_URL: z.url(),

  // Accept a bare domain, a scheme + domain, or a full URL. CORS expands each
  // into its http/https and www/non-www variants.
  FRONTEND_URL: blankAsUnset(z.string().default('http://localhost:5173')),
  ADMIN_URL: blankAsUnset(z.string().optional()),
  ADMIN_TOKEN: z.string().min(16),

  RECAPTCHA_SECRET_KEY: z.string().min(1),

  DROPBOX_APP_KEY: z.string().min(1),
  DROPBOX_APP_SECRET: z.string().min(1),
  DROPBOX_REFRESH_TOKEN: z.string().min(1),
  DROPBOX_UPLOAD_FOLDER: z.string().min(1).default('/dev'),

  BUCKET_ENDPOINT: z.url(),
  BUCKET_REGION: z.string().min(1).default('auto'),
  BUCKET_ACCESS_KEY: z.string().min(1),
  BUCKET_SECRET_KEY: z.string().min(1),
  BUCKET_NAME: z.string().min(1),
  // Buckets created before Railway switched to virtual-hosted URLs need this.
  // The bucket's Credentials tab says which style to use.
  BUCKET_FORCE_PATH_STYLE: blankAsUnset(booleanFlag),
  BUCKET_FOOTAGE_KEY: z.string().min(1).default('footage.mp4'),
  BUCKET_FOOTAGE_MOBILE_KEY: z.string().min(1).default('footage_mobile.mp4'),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error(
    `Invalid environment configuration:\n${z.prettifyError(result.error)}`,
  )
  process.exit(1)
}

export const env = Object.freeze(result.data)
