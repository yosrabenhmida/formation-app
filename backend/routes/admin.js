const express = require("express");
const router = express.Router();
const {
  getStats,
  getUsers,
  updateUser,
  deleteUser,
} = require("../controllers/adminController");
const {
  getMesInscriptions,
  updateProgression,
} = require("../controllers/inscriptionController");
const { protect, admin } = require("../middleware/auth");

router.get("/stats", protect, admin, getStats);
router.get("/users", protect, admin, getUsers);
router.put("/users/:id", protect, admin, updateUser);
router.delete("/users/:id", protect, admin, deleteUser);

module.exports = router;
