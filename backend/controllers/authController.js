const { User, Etudiant, Formateur } = require("../models/User");
const { generateToken } = require("../middleware/auth");

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { nom, email, password, role, niveau, specialite } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email déjà utilisé" });

    let user;
    if (role === "formateur") {
      user = await Formateur.create({
        nom,
        email,
        password,
        role: "formateur",
        specialite,
      });
    } else {
      user = await Etudiant.create({
        nom,
        email,
        password,
        role: "etudiant",
        niveau,
      });
    }

    res.status(201).json({
      _id: user._id,
      nom: user.nom,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect" });
    }
    res.json({
      _id: user._id,
      nom: user.nom,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    user.nom = req.body.nom || user.nom;
    user.email = req.body.email || user.email;
    if (req.body.password) user.password = req.body.password;
    if (req.body.niveau) user.niveau = req.body.niveau;
    if (req.body.specialite) user.specialite = req.body.specialite;
    if (req.body.bio) user.bio = req.body.bio;
    const updated = await user.save();
    res.json({
      _id: updated._id,
      nom: updated.nom,
      email: updated.email,
      role: updated.role,
      token: generateToken(updated._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, getMe, updateProfile };
