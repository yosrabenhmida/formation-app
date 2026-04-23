const express = require("express");
const router = express.Router();
const {
  inscrire,
  seDesinscrire,
  getMesInscriptions,
  updateProgression,
  checkInscription,
} = require("../controllers/inscriptionController");
const { protect } = require("../middleware/auth");
const { getCertificat } = require("../controllers/certificatController");

router.delete("/:formationId", protect, seDesinscrire);
router.get("/mes-inscriptions", protect, getMesInscriptions);
router.get("/check/:formationId", protect, checkInscription);
router.post("/", protect, inscrire);
router.put("/:id/progression", protect, updateProgression);
router.get("/certificat/:formationId", protect, getCertificat);
module.exports = router;
