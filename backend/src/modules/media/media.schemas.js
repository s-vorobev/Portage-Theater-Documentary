import { z } from 'zod'

export const mediaParams = z.object({
  name: z
    .string()
    .regex(
      /^[a-z0-9-]{1,64}$/,
      'Media name may only contain lowercase letters, digits and -',
    ),
})
