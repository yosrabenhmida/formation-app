const mongoose = require("mongoose");

// ── Schéma Contenu ───────────────────────────────────────────
const contenuSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["video", "pdf", "texte", "doc"],
      default: "video",
    },
    url: { type: String, default: "" }, // URL ou chemin fichier uploadé
    duree: { type: Number, default: 0 }, // en minutes
    isGratuit: { type: Boolean, default: false },
    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Formation",
      required: true,
    },
  },
  { timestamps: true },
);

// ── Schéma Inscription ───────────────────────────────────────
const inscriptionSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Formation",
      required: true,
    },
    statut: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
    progression: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    dateInscription: {
      type: Date,
      default: Date.now,
    },
    paiement: {
      stripePaymentIntentId: { type: String, default: "" },
      montant: { type: Number, default: 0 },
      statut: {
        type: String,
        enum: ["pending", "succeeded", "failed"],
        default: "succeeded",
      },
      datePaiement: { type: Date },
    },
    // Contenus complétés par l'étudiant
    contenuCompletes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Contenu",
      },
    ],
  },
  { timestamps: true },
);

// Index unique pour éviter les doublons
inscriptionSchema.index({ etudiant: 1, formation: 1 }, { unique: true });

const Inscription = mongoose.model("Inscription", inscriptionSchema);
const Contenu = mongoose.model("Contenu", contenuSchema);

module.exports = { Inscription, Contenu };
