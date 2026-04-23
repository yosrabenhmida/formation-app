import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ── LOGIN ─────────────────────────────────────────
export function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, isAdmin, isFormateur } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "formateur") navigate("/formateur");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        paddingTop: "var(--nav-height)",
        background: "var(--bg)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <Link
            to="/"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "var(--primary)",
            }}
          >
            Forma<span style={{ color: "var(--accent)" }}>Pro</span>
          </Link>
          <h2 style={{ marginTop: 24, marginBottom: 8 }}>Bon retour 👋</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Connectez-vous à votre espace
          </p>
        </div>

        <div className="card">
          <div className="card__body" style={{ padding: 36 }}>
            {error && <div className="alert alert--error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Adresse email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
              </div>
              <button
                className="btn btn-primary btn-full"
                type="submit"
                disabled={loading}
                style={{ marginTop: 8 }}
              >
                {loading ? "Connexion..." : "Se connecter"}
              </button>
            </form>

            <div
              style={{
                textAlign: "center",
                marginTop: 24,
                fontSize: "0.88rem",
                color: "var(--text-muted)",
              }}
            >
              Pas encore de compte ?{" "}
              <Link
                to="/register"
                style={{ color: "var(--primary)", fontWeight: 600 }}
              >
                S'inscrire
              </Link>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 20,
            padding: 16,
            background: "rgba(232,184,109,0.08)",
            border: "1px solid rgba(232,184,109,0.2)",
            borderRadius: "var(--radius-sm)",
            fontSize: "0.82rem",
            color: "var(--accent-dark)",
          }}
        >
          <strong>Démo :</strong> admin@forma.pro / admin123 |
          etudiant@forma.pro / etudiant123
        </div>
      </div>
    </div>
  );
}

// ── REGISTER ──────────────────────────────────────
export function Register() {
  const [form, setForm] = useState({
    nom: "",
    email: "",
    password: "",
    role: "etudiant",
    niveau: "débutant",
    specialite: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6)
      return setError("Le mot de passe doit contenir au moins 6 caractères");
    setLoading(true);
    try {
      const user = await register(form);
      if (user.role === "formateur") navigate("/formateur");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        paddingTop: "var(--nav-height)",
        background: "var(--bg)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <Link
            to="/"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "var(--primary)",
            }}
          >
            Forma<span style={{ color: "var(--accent)" }}>Pro</span>
          </Link>
          <h2 style={{ marginTop: 24, marginBottom: 8 }}>Créer un compte</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Rejoignez des milliers d'apprenants
          </p>
        </div>

        <div className="card">
          <div className="card__body" style={{ padding: 36 }}>
            {error && <div className="alert alert--error">{error}</div>}

            {/* Role selector */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                marginBottom: 24,
              }}
            >
              {[
                ["etudiant", "🎓", "Étudiant", "J'apprends"],
                ["formateur", "👨‍🏫", "Formateur", "J'enseigne"],
              ].map(([val, icon, label, sub]) => (
                <div
                  key={val}
                  onClick={() => setForm({ ...form, role: val })}
                  style={{
                    padding: "16px 12px",
                    border: `2px solid ${form.role === val ? "var(--primary)" : "var(--border)"}`,
                    borderRadius: "var(--radius-md)",
                    cursor: "pointer",
                    textAlign: "center",
                    background:
                      form.role === val ? "rgba(26,26,46,0.04)" : "transparent",
                    transition: "var(--transition)",
                  }}
                >
                  <div style={{ fontSize: "1.6rem", marginBottom: 6 }}>
                    {icon}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      color: "var(--primary)",
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}
                  >
                    {sub}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nom complet</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Jean Dupont"
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Minimum 6 caractères"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
              </div>
              {form.role === "etudiant" && (
                <div className="form-group">
                  <label className="form-label">Niveau</label>
                  <select
                    className="form-select"
                    value={form.niveau}
                    onChange={(e) =>
                      setForm({ ...form, niveau: e.target.value })
                    }
                  >
                    <option value="débutant">Débutant</option>
                    <option value="intermédiaire">Intermédiaire</option>
                    <option value="avancé">Avancé</option>
                  </select>
                </div>
              )}
              {form.role === "formateur" && (
                <div className="form-group">
                  <label className="form-label">Spécialité</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Ex: Développement Web, UX Design..."
                    value={form.specialite}
                    onChange={(e) =>
                      setForm({ ...form, specialite: e.target.value })
                    }
                  />
                </div>
              )}
              <button
                className="btn btn-primary btn-full"
                type="submit"
                disabled={loading}
                style={{ marginTop: 8 }}
              >
                {loading ? "Création..." : "Créer mon compte"}
              </button>
            </form>

            <div
              style={{
                textAlign: "center",
                marginTop: 24,
                fontSize: "0.88rem",
                color: "var(--text-muted)",
              }}
            >
              Déjà un compte ?{" "}
              <Link
                to="/login"
                style={{ color: "var(--primary)", fontWeight: 600 }}
              >
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
