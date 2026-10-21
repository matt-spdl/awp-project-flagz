import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  requireAdmin,
  requireSelfOrAdmin,
} from "../../middlewares/permission.middleware.js";
import * as usersController from "./users.controller.js";
import * as usersSchema from "./users.schema.js";

const router = Router();

router.get(
  "/users",
  authenticate,
  requireAdmin,
  validate(usersSchema.search),
  usersController.search,
);

router.get(
  "/users/:id",
  authenticate,
  requireSelfOrAdmin,
  validate(usersSchema.getById),
  usersController.getById,
);

router.post(
  "/users",
  authenticate,
  requireAdmin,
  validate(usersSchema.create),
  usersController.create,
);

router.patch(
  "/users/:id",
  authenticate,
  requireSelfOrAdmin,
  validate(usersSchema.update),
  usersController.update,
);

router.delete(
  "/users/:id",
  authenticate,
  requireSelfOrAdmin,
  validate(usersSchema.remove),
  usersController.remove,
);

export default router;
