// routes/payment.js
const express = require("express");
const router = express.Router();
const {
  createPaymentIntent,
  confirmPayment,
  freeEnroll,
  webhook,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/auth");

router.post("/webhook", express.raw({ type: "application/json" }), webhook);
router.post("/create-intent", protect, createPaymentIntent);
router.post("/confirm", protect, confirmPayment);
router.post("/free-enroll", protect, freeEnroll);

module.exports = router;
