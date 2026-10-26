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

export { uuid, username, displayName, password, pagination };
