// seed-admin.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const { Administrateur, User } = require("./models/User");

  const exists = await User.findOne({ email: "admin@formapro.com" });
  if (exists) {
    console.log("Admin existe déjà !");
    process.exit();
  }

  await Administrateur.create({
    nom: "Admin",
    email: "admin@formapro.com",
    password: "admin123",
    isActive: true,
  });

  console.log("✅ Admin créé !");
  process.exit();
}

main().catch((err) => {
  console.error("❌ Erreur:", err.message);
  process.exit(1);
});
