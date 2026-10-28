import { z } from "zod";
import * as schema from "../../utils/schema.js";

const login = z.object({
  body: z
    .object({
      username: schema.username,
      password: schema.password,
    })
    .strict(),
});

const register = z.object({
  body: z
    .object({
      username: schema.username,
      display_name: schema.displayName,
      password: schema.password,
      confirmPassword: z.string(),
    })
    .strict()
    .refine((data) => data.password === data.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    }),
});

export { login, register };
