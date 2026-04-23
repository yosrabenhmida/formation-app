const mongoose = require("mongoose");

const formationSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },

    formateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    prix: {
      type: Number,
      default: 0,
      min: 0,
    },

    categorie: {
      type: String,
      default: "Général",
      enum: [
        "Développement",
        "Design",
        "Marketing",
        "Business",
        "Data",
        "Mobile",
        "Général",
      ],
    },

    niveau: {
      type: String,
      enum: ["débutant", "intermédiaire", "avancé"],
      default: "débutant",
    },

    // ⭐ IMAGE (URL ou upload)
    image: {
      type: String,
      default: "",
    },

    // ⭐ DUREE EN HEURES
    duree: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ⭐ CONTENUS (référence vers documents vidéo/pdf/doc)
    contenus: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Contenu",
      },
    ],

    inscriptions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Inscription",
      },
    ],

    // ⭐ STATUT PUBLICATION
    isPublished: {
      type: Boolean,
      default: false,
    },

    // ⭐ CERTIFICAT (tu l’utilises dans frontend mais pas backend)
    hasCertificat: {
      type: Boolean,
      default: false,
    },

    // ⭐ RATING SYSTEM
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalRatings: {
      type: Number,
      default: 0,
    },

    // ⭐ BONUS: thumbnail optimisé (optionnel)
    thumbnail: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true, // remplace dateCreation
  },
);

module.exports = mongoose.model("Formation", formationSchema);
