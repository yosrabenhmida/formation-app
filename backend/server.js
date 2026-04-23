require("dotenv").config();
console.log("STRIPE KEY =", process.env.STRIPE_SECRET_KEY);
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");

const path = require("path");

connectDB();

const app = express();
// Stripe webhook needs raw body — must be before express.json()
app.use("/api/payment/webhook", express.raw({ type: "application/json" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/formations", require("./routes/formations"));
app.use("/api/payment", require("./routes/payment"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/inscriptions", require("./routes/inscriptions"));

app.get("/", (req, res) => res.json({ message: "🎓 API Formation en ligne" }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Erreur serveur" });
});
app.options("*", cors());
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
