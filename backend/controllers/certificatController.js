const PDFDocument = require("pdfkit");
const { Inscription } = require("../models/Inscription");
const Formation = require("../models/Formation");

const getCertificat = async (req, res) => {
  try {
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      formation: req.params.formationId,
    })
      .populate("etudiant", "nom email")
      .populate("formation", "titre formateur hasCertificat")
      .populate({
        path: "formation",
        populate: { path: "formateur", select: "nom" },
      });

    if (!inscription)
      return res.status(404).json({ message: "Inscription non trouvée" });

    if (inscription.progression < 100)
      return res.status(400).json({ message: "Formation non complétée" });

    const { nom } = inscription.etudiant;
    const { titre, formateur } = inscription.formation;
    const date = new Date().toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    // Créer le PDF
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: { top: 50, bottom: 50, left: 60, right: 60 },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="certificat-${titre.replace(/\s+/g, "-")}.pdf"`,
    );
    doc.pipe(res);

    // ── Design du certificat ──────────────────────────
    // Fond
    doc.rect(0, 0, doc.page.width, doc.page.height).fill("#1a1a2e");

    // Bordure dorée
    doc
      .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
      .lineWidth(3)
      .strokeColor("#e8b86d")
      .stroke();
    doc
      .rect(28, 28, doc.page.width - 56, doc.page.height - 56)
      .lineWidth(1)
      .strokeColor("#e8b86d")
      .fillOpacity(0.05)
      .stroke();

    // Titre FormaPro
    doc
      .fillOpacity(1)
      .font("Helvetica-Bold")
      .fontSize(14)
      .fillColor("#e8b86d")
      .text("FORMAPRO", 0, 60, { align: "center", characterSpacing: 6 });

    // Ligne décorative
    const centerX = doc.page.width / 2;
    doc
      .moveTo(centerX - 80, 90)
      .lineTo(centerX + 80, 90)
      .strokeColor("#e8b86d")
      .lineWidth(1)
      .stroke();

    // Titre certificat
    doc
      .font("Helvetica-Bold")
      .fontSize(36)
      .fillColor("#ffffff")
      .text("CERTIFICAT DE COMPLÉTION", 0, 110, { align: "center" });

    // Texte "décerné à"
    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("rgba(255,255,255,0.6)")
      .text("Ce certificat est décerné à", 0, 175, { align: "center" });

    // Nom de l'étudiant
    doc
      .font("Helvetica-BoldOblique")
      .fontSize(42)
      .fillColor("#e8b86d")
      .text(nom, 0, 200, { align: "center" });

    // Ligne sous le nom
    doc
      .moveTo(centerX - 160, 258)
      .lineTo(centerX + 160, 258)
      .strokeColor("#e8b86d")
      .lineWidth(0.5)
      .stroke();

    // Texte formation
    doc
      .font("Helvetica")
      .fontSize(13)
      .fillColor("rgba(255,255,255,0.7)")
      .text("pour avoir complété avec succès la formation", 0, 272, {
        align: "center",
      });

    // Titre formation
    doc
      .font("Helvetica-Bold")
      .fontSize(22)
      .fillColor("#ffffff")
      .text(`« ${titre} »`, 0, 298, { align: "center" });

    // Formateur
    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("rgba(255,255,255,0.5)")
      .text(`Formation dispensée par ${formateur?.nom || "FormaPro"}`, 0, 335, {
        align: "center",
      });

    // Date et signature
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("rgba(255,255,255,0.4)")
      .text(`Délivré le ${date}`, 80, doc.page.height - 80);

    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor("#e8b86d")
      .text("FormaPro", doc.page.width - 180, doc.page.height - 80);

    doc.end();
  } catch (err) {
    console.error("Erreur certificat:", err.message);
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCertificat };
