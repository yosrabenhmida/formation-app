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

module.exports = { getStats, getUsers, updateUser, deleteUser };
