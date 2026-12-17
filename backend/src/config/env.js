import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),

  DATABASE_URL: z.string().url(),

  RECAPTCHA_SECRET_KEY: z.string().min(1),
  DROPBOX_APP_KEY: z.string().min(1),
  DROPBOX_APP_SECRET: z.string().min(1),
  DROPBOX_REFRESH_TOKEN: z.string().min(1),
  DROPBOX_UPLOAD_FOLDER: z.string().min(1).default('/dev'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),

  BUCKET_ENDPOINT: z.string().min(1),
  BUCKET_REGION: z.string().default('auto'),
  BUCKET_ACCESS_KEY: z.string().min(1),
  BUCKET_SECRET_KEY: z.string().min(1),
  BUCKET_NAME: z.string().min(1),
  // Older Railway buckets need path-style URLs. Check the bucket's Credentials tab.
  BUCKET_FORCE_PATH_STYLE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),

  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment configuration:')
  console.error(parsed.error.format())
  process.exit(1)
}

export const env = parsed.data
