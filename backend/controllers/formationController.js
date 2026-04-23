const Formation = require("../models/Formation");
const { Inscription, Contenu } = require("../models/Inscription");

// GET /api/formations — public
const getFormations = async (req, res) => {
  try {
    const { categorie, niveau, search, page = 1, limit = 9 } = req.query;
    const filter = { isPublished: true };
    if (categorie) filter.categorie = categorie;
    if (niveau) filter.niveau = niveau;
    if (search) filter.titre = { $regex: search, $options: "i" };

    const total = await Formation.countDocuments(filter);
    const formations = await Formation.find(filter)
      .populate("formateur", "nom avatar specialite")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ formations, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFormation = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);

    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });

    const contenus = await Contenu.find({ formation: req.params.id }).sort({
      createdAt: 1,
    });

    // ── DEBUG ──────────────────────────────
    console.log("=== DEBUG FORMATION ===");
    console.log("Formation ID:", req.params.id);
    console.log("Contenus trouvés:", contenus.length);
    console.log("IDs dans formation.contenus:", formation.contenus);
    // ── FIN DEBUG ──────────────────────────

    const formationObj = formation.toObject();
    formationObj.contenus = contenus;
    res.json(formationObj);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// POST /api/formations — formateur
const createFormation = async (req, res) => {
  try {
    const formation = await Formation.create({
      ...req.body,
      formateur: req.user._id,
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });
    res.status(201).json(formation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/formations/:id — formateur owner ou admin
const updateFormation = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });

    if (
      formation.formateur.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Non autorisé" });
    }

    // Si un nouveau fichier image est uploadé, on remplace le champ image
    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    // Nettoyage des champs booléens envoyés en string via FormData
    if (typeof updateData.isPublished === "string") {
      updateData.isPublished = updateData.isPublished === "true";
    }
    if (typeof updateData.hasCertificat === "string") {
      updateData.hasCertificat = updateData.hasCertificat === "true";
    }
    if (updateData.prix !== undefined) {
      updateData.prix = Number(updateData.prix);
    }
    if (updateData.duree !== undefined) {
      updateData.duree = Number(updateData.duree);
    }

    const updated = await Formation.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true },
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/formations/:id — formateur owner ou admin
const deleteFormation = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation) {
      return res.status(404).json({ message: "Formation non trouvée" });
    }

    if (
      formation.formateur.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Non autorisé" });
    }

    await Formation.findByIdAndDelete(req.params.id);
    res.json({ message: "Formation supprimée" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/formations/:id/contenu
const addContenu = async (req, res) => {
  try {
    const { titre, duree, type, isGratuit } = req.body;
    const formationId = req.params.id;

    console.log("=== addContenu ===");
    console.log("formationId:", formationId);
    console.log("body:", req.body);
    console.log("file:", req.file?.filename);

    const url = req.file ? `/uploads/${req.file.filename}` : "";

    const contenu = await Contenu.create({
      titre,
      type: type || "video",
      url,
      isGratuit: isGratuit === "true" || isGratuit === true,
      duree: Number(duree) || 0,
      formation: formationId,
    });

    console.log("Contenu créé:", contenu._id, "type:", contenu.type);

    // Utiliser $push directement — évite les problèmes de save()
    await Formation.findByIdAndUpdate(
      formationId,
      { $push: { contenus: contenu._id } },
      { new: true },
    );

    console.log("Formation mise à jour avec le contenu");

    res.json(contenu);
  } catch (err) {
    console.error("ERREUR addContenu:", err.message);
    res.status(500).json({ message: err.message });
  }
};
// GET /api/formations/formateur/mes-formations
const getMesFormations = async (req, res) => {
  try {
    const formations = await Formation.find({
      formateur: req.user._id,
    }).populate("inscriptions");
    res.json(formations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/formations/:id/participants
const getParticipants = async (req, res) => {
  try {
    const inscriptions = await Inscription.find({
      formation: req.params.id,
    }).populate("etudiant", "nom email avatar niveau");
    res.json(inscriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getFormations,
  getFormation,
  createFormation,
  updateFormation,
  deleteFormation,
  addContenu,
  getMesFormations,
  getParticipants,
};
