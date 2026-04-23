const express = require("express");
const router = express.Router();
const {
  getFormations,
  getFormation,
  createFormation,
  updateFormation,
  deleteFormation,
  addContenu,
  getMesFormations,
  getParticipants,
} = require("../controllers/formationController");
const { protect, formateur, admin } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Routes publiques
router.get("/", getFormations);

// Routes protégées formateur (avant /:id pour éviter le conflit)
router.get("/formateur/mes-formations", protect, formateur, getMesFormations);

// Routes avec paramètre :id
router.get("/:id", getFormation);
router.get("/:id/participants", protect, formateur, getParticipants);

// Création — multipart pour l'image
router.post("/", protect, formateur, upload.single("image"), createFormation);

// Mise à jour — multipart optionnel (si nouvelle image uploadée)
router.put("/:id", protect, formateur, upload.single("image"), updateFormation);

// Suppression — formateur owner OU admin (géré dans le controller)
router.delete("/:id", protect, deleteFormation);


// Ajoute cette ligne (upload existe déjà) :
router.post("/:id/contenu", protect, formateur, upload.single("fichier"), addContenu);
module.exports = router;
