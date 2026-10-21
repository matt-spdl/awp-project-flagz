import { z } from "zod";

const uuid = z.uuid();

const username = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters long.")
  .max(50, "Username must not exceed 50 characters.");

const displayName = z
  .string()
  .trim()
  .min(3, "Display name must be at least 3 characters long.")
  .max(100, "Display name must not exceed 100 characters.");

const password = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(72, "Password must not exceed 72 characters.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[0-9]/, "Password must contain a number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain a special character.");

const pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const search = z.object({
  query: pagination.extend({
    id: uuid.optional(),
    username: username.optional(),
    display_name: displayName.optional(),
    role: z.enum(["admin", "user"]).optional(),
    created_from: z.iso.date().optional(),
    created_to: z.iso.date().optional(),
    last_login: z.enum(["never", "logged_in"]).optional(),
  }),
});

const getById = z.object({
  params: z.object({ id: uuid }),
});

const create = z.object({
  body: z
    .object({
      username,
      display_name: displayName,
      password,
      confirmPassword: z.string(),
    })
    .strict()
    .refine((data) => data.password === data.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    }),
});

const update = z.object({
  params: z.object({ id: uuid }),
  body: z
    .object({
      username: username.optional(),
      display_name: displayName.optional(),
      password: password.optional(),
      current_password: z.string().min(1).optional(),
      role: z.enum(["admin", "user"]).optional(),
    })
    .strict()
    .refine(
      (data) =>
        data.username !== undefined ||
        data.display_name !== undefined ||
        data.password !== undefined ||
        data.role !== undefined,
      { message: "At least one field must be provided for update." },
    ),
});

const remove = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    password: z.string().min(1).optional(),
  }),
});

export { search, getById, create, update, remove };
