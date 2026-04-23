const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['etudiant', 'formateur', 'admin'], default: 'etudiant' },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { discriminatorKey: 'role', timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Etudiant discriminator
const etudiantSchema = new mongoose.Schema({
  niveau: { type: String, default: 'débutant' },
  inscriptions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inscription' }]
});
const Etudiant = User.discriminator('etudiant', etudiantSchema);

// Formateur discriminator
const formateurSchema = new mongoose.Schema({
  specialite: { type: String, default: '' },
  formations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Formation' }],
  bio: { type: String, default: '' }
});
const Formateur = User.discriminator('formateur', formateurSchema);

// Admin discriminator
const adminSchema = new mongoose.Schema({
  permissions: [{ type: String }]
});
const Administrateur = User.discriminator('admin', adminSchema);

module.exports = { User, Etudiant, Formateur, Administrateur };