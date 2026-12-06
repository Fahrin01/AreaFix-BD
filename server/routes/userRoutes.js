import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";
import {
  getMyProfile,
  updateMyProfile,
  getUsers,
  updateUserRole,
  deleteUser,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/profile", protect, getMyProfile);
router.put("/profile", protect, updateMyProfile);

router.get("/", protect, restrictTo("admin"), getUsers);
router.put("/:id/role", protect, restrictTo("admin"), updateUserRole);
router.delete("/:id", protect, restrictTo("admin"), deleteUser);

export default router;
