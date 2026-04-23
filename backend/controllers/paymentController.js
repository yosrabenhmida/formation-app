const getStripe = () => require("stripe")(process.env.STRIPE_SECRET_KEY);
const { Inscription } = require("../models/Inscription");
const Formation = require("../models/Formation");

// POST /api/payment/create-intent
const createPaymentIntent = async (req, res) => {
  try {
    const stripe = getStripe();
    console.log("Stripe key:", process.env.STRIPE_SECRET_KEY);
    const { formationId } = req.body;
    const formation = await Formation.findById(formationId);
    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });

    // Check if already enrolled
    const exists = await Inscription.findOne({
      etudiant: req.user._id,
      formation: formationId,
      "paiement.statut": "succeeded",
    });
    if (exists)
      return res
        .status(400)
        .json({ message: "Déjà inscrit à cette formation" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(formation.prix * 100), // centimes
      currency: "eur",
      metadata: {
        formationId: formationId.toString(),
        userId: req.user._id.toString(),
      },
    });

    // Create pending inscription
    const inscription = await Inscription.create({
      etudiant: req.user._id,
      formation: formationId,
      paiement: {
        stripePaymentIntentId: paymentIntent.id,
        montant: formation.prix,
        statut: "pending",
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      inscriptionId: inscription._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/payment/confirm
const confirmPayment = async (req, res) => {
  try {
    const stripe = getStripe();
    const { paymentIntentId } = req.body;
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === "succeeded") {
      const inscription = await Inscription.findOneAndUpdate(
        { "paiement.stripePaymentIntentId": paymentIntentId },
        {
          statut: "active",
          "paiement.statut": "succeeded",
          "paiement.datePaiement": new Date(),
        },
        { new: true },
      );

      // Add to formation inscriptions list
      await Formation.findByIdAndUpdate(inscription.formation, {
        $addToSet: { inscriptions: inscription._id },
      });

      res.json({ success: true, inscription });
    } else {
      res.status(400).json({ message: "Paiement non confirmé" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/payment/free-enroll — inscription gratuite*
const freeEnroll = async (req, res) => {
  try {
    const { formationId } = req.body;
    const formation = await Formation.findById(formationId);
    if (!formation)
      return res.status(404).json({ message: "Formation non trouvée" });
    if (formation.prix > 0)
      return res.status(400).json({ message: "Formation payante" });

    const exists = await Inscription.findOne({
      etudiant: req.user._id,
      formation: formationId,
    });
    if (exists) return res.status(400).json({ message: "Déjà inscrit" });

    // ← plus de champ paiement
    const inscription = await Inscription.create({
      etudiant: req.user._id,
      formation: formationId,
      statut: "active",
    });

    await Formation.findByIdAndUpdate(formationId, {
      $addToSet: { inscriptions: inscription._id },
    });

    res.status(201).json(inscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/payment/webhook
const webhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object;
    await Inscription.findOneAndUpdate(
      { "paiement.stripePaymentIntentId": pi.id },
      {
        statut: "active",
        "paiement.statut": "succeeded",
        "paiement.datePaiement": new Date(),
      },
    );
  }
  res.json({ received: true });
};

module.exports = { createPaymentIntent, confirmPayment, freeEnroll, webhook };
