import { z } from 'zod'
import * as schema from '../../utils/schema.js'

const search = z.object({
  query: schema.pagination.extend({
    id: schema.uuid.optional(),
    username: schema.username.optional(),
    display_name: schema.displayName.optional(),
    role: z.enum(['admin', 'user']).optional(),
    created_from: z.iso.date().optional(),
    created_to: z.iso.date().optional(),
    last_login: z.enum(['never', 'logged_in']).optional(),
    include: z.enum(['stats']).optional(),
  }),
})

const getById = z.object({
  params: z.object({ id: schema.uuid }),
  query: z.object({
    include: z.enum(['stats']).optional(),
  }),
})

const create = z.object({
  body: z
    .object({
      username: schema.username,
      display_name: schema.displayName,
      password: schema.password,
      confirmPassword: z.string(),
    })
    .strict()
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Passwords do not match.',
    }),
})

const update = z.object({
  params: z.object({ id: schema.uuid }),
  body: z
    .object({
      username: schema.username.optional(),
      display_name: schema.displayName.optional(),
      password: schema.password.optional(),
      current_password: z.string().optional(),
      role: z.enum(['admin', 'user']).optional(),
    })
    .strict()
    .refine(
      (data) =>
        data.username !== undefined ||
        data.display_name !== undefined ||
        data.password !== undefined ||
        data.role !== undefined,
      { message: 'At least one field must be provided for update.' },
    )
    .refine((data) => (data.password !== undefined) === (data.current_password !== undefined), {
      path: ['current_password'],
      message: 'Confirm your current password when changing your password.',
    }),
})

const remove = z.object({
  params: z.object({ id: schema.uuid }),
  body: z
    .object({
      password: z.string(),
    })
    .strict(),
})

export { search, getById, create, update, remove }
