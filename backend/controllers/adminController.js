const { User } = require("../models/User");
const Formation = require("../models/Formation");
const { Inscription } = require("../models/Inscription");

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [totalUsers, totalFormations, totalInscriptions, inscriptions] =
      await Promise.all([
        User.countDocuments(),
        Formation.countDocuments(),
        Inscription.countDocuments({ "paiement.statut": "succeeded" }),
        Inscription.find({ "paiement.statut": "succeeded" }).select(
          "paiement.montant createdAt",
        ),
      ]);

    const totalRevenu = inscriptions.reduce(
      (sum, i) => sum + (i.paiement?.montant || 0),
      0,
    );

    // Inscriptions par mois (6 derniers mois)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const inscriptionsParMois = await Inscription.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          "paiement.statut": "succeeded",
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
          revenu: { $sum: "$paiement.montant" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Top formations
    const topFormations = await Formation.find({ isPublished: true })
      .populate("formateur", "nom")
      .sort({ inscriptions: -1 })
      .limit(5)
      .select("titre inscriptions prix");

    const topFormationsData = await Promise.all(
      topFormations.map(async (f) => {
        const count = await Inscription.countDocuments({
          formation: f._id,
          "paiement.statut": "succeeded",
        });
        return {
          titre: f.titre,
          inscriptions: count,
          prix: f.prix,
          formateur: f.formateur?.nom,
        };
      }),
    );

    // Users par rôle
    const usersParRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);

    // Nouveaux users cette semaine
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const newUsersWeek = await User.countDocuments({
      createdAt: { $gte: weekAgo },
    });

    res.json({
      totalUsers,
      totalFormations,
      totalInscriptions,
      totalRevenu,
      inscriptionsParMois,
      topFormations: topFormationsData,
      usersParRole,
      newUsersWeek,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search)
      filter.$or = [
        { nom: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select("-password")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    res.json({ users, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFormations = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (search) filter.titre = { $regex: search, $options: "i" };

    const total = await Formation.countDocuments(filter);
    const formations = await Formation.find(filter)
      .populate("formateur", "nom")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const formationsWithCount = await Promise.all(
      formations.map(async (f) => {
        const count = await Inscription.countDocuments({ formation: f._id });
        return { ...f.toObject(), inscritsCount: count };
      }),
    );

    res.json({
      formations: formationsWithCount,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateFormation = async (req, res) => {
  try {
    const formation = await Formation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    res.json(formation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteFormation = async (req, res) => {
  try {
    await Formation.findByIdAndDelete(req.params.id);
    res.json({ message: "Formation supprimée" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFormationById = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id)
      .populate("formateur", "nom email specialite")
      .populate("contenus");

    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });

    const inscritsCount = await Inscription.countDocuments({
      formation: formation._id,
    });
    const inscrits = await Inscription.find({ formation: formation._id })
      .populate("etudiant", "nom email createdAt")
      .select("etudiant paiement createdAt");

    res.json({ ...formation.toObject(), inscritsCount, inscrits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getStats,
  getUsers,
  updateUser,
  deleteUser,
  getFormations,
  updateFormation,
  deleteFormation,
  getFormationById,
};
