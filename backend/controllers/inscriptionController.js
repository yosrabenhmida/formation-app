const { Inscription } = require("../models/Inscription");
const Formation = require("../models/Formation");

// POST /api/inscriptions — s'inscrire à une formation
const inscrire = async (req, res) => {
  try {
    const { formationId } = req.body;

    // Vérifie que la formation existe
    const formation = await Formation.findById(formationId);
    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });

    // Vérifie inscription existante
    const existe = await Inscription.findOne({
      etudiant: req.user._id,
      formation: formationId,
    });
    if (existe)
      return res
        .status(400)
        .json({ message: "Déjà inscrit à cette formation" });

    const inscription = await Inscription.create({
      etudiant: req.user._id,
      formation: formationId,
      statut: "active",
      progression: 0,
    });

    // Ajoute l'inscription à la formation
    await Formation.findByIdAndUpdate(formationId, {
      $push: { inscriptions: inscription._id },
    });

    res.status(201).json(inscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/inscriptions/mes-inscriptions
const getMesInscriptions = async (req, res) => {
  try {
    const inscriptions = await Inscription.find({ etudiant: req.user._id })
      .populate({
        path: "formation",
        select:
          "titre description image categorie niveau duree prix isPublished contenus",
        populate: {
          path: "formateur",
          select: "nom avatar specialite",
        },
      })
      .sort({ dateInscription: -1 });

    // Filtre les inscriptions dont la formation a été supprimée
    const valides = inscriptions.filter((i) => i.formation !== null);

    res.json(valides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/inscriptions/:id/progression
const updateProgression = async (req, res) => {
  try {
    const { progression } = req.body;
    const inscription = await Inscription.findById(req.params.id);

    if (!inscription)
      return res.status(404).json({ message: "Inscription non trouvée" });
    if (inscription.etudiant.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Non autorisé" });

    inscription.progression = Math.min(Math.max(progression, 0), 100);
    if (inscription.progression >= 100) {
      inscription.statut = "completed";
    }
    await inscription.save();

    res.json(inscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/inscriptions/check/:formationId
const checkInscription = async (req, res) => {
  try {
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      formation: req.params.formationId,
    });
    res.json({ enrolled: !!inscription, inscription });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/inscriptions/:formationId
const seDesinscrire = async (req, res) => {
  try {
    console.log("=== seDesinscrire ===");
    console.log("User ID:", req.user._id);
    console.log("Formation ID:", req.params.formationId);

    const inscription = await Inscription.findOneAndDelete({
      etudiant: req.user._id,
      formation: req.params.formationId,
    });

    console.log("Inscription trouvée:", inscription);

    if (!inscription)
      return res.status(404).json({ message: "Inscription non trouvée" });

    await Formation.findByIdAndUpdate(req.params.formationId, {
      $pull: { inscriptions: inscription._id },
    });

    console.log("Désinscription réussie ✅");
    res.json({ message: "Désinscription réussie" });
  } catch (err) {
    console.error("ERREUR seDesinscrire:", err.message);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  inscrire,
  getMesInscriptions,
  updateProgression,
  checkInscription,
  seDesinscrire,
};
