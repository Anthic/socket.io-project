import { UserRole } from "@prisma/client";
import express from "express";

import auth from "../../middlewares/auth";
import { UserController } from "./user.controller";

const router = express.Router();

router.post("/create-user", UserController.createUser);

router.post("/create-social-user", UserController.createSocialUser);

router.patch("/update-user", auth(), UserController.updateUser);

router.patch(
  "/update-status/:id",
  auth(UserRole.ADMIN),
  UserController.updateStatus,
);

// 🔧 Utility endpoint to normalize all user emails to lowercase
router.post("/normalize-emails", UserController.normalizeEmails);

export const UserRoutes = router;
