import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import * as authController from "./auth.controller.js";
import * as authSchema from "./auth.schema.js";

const router = Router();

router.post("/auth/login", validate(authSchema.login), authController.login);
router.post(
  "/auth/register",
  validate(authSchema.register),
  authController.register,
);

export default router;
