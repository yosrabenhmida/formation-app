const express = require("express");
const router = express.Router();
const {
  getStats,
  getUsers,
  updateUser,
  deleteUser,
  getFormations,
  updateFormation,
  deleteFormation,
  getFormationById,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/auth");

router.get("/stats", protect, admin, getStats);
router.get("/users", protect, admin, getUsers);
router.put("/users/:id", protect, admin, updateUser);
router.delete("/users/:id", protect, admin, deleteUser);

// ⚠️ /formations/:id DOIT être AVANT /formations
router.get("/formations/:id", protect, admin, getFormationById);
router.get("/formations", protect, admin, getFormations);
router.put("/formations/:id", protect, admin, updateFormation);
router.delete("/formations/:id", protect, admin, deleteFormation);

module.exports = router;
