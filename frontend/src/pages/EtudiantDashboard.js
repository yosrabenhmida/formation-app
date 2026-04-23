import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";

const CAT_ICONS = {
  Développement: "💻",
  Design: "🎨",
  Marketing: "📢",
  Business: "💼",
  Général: "📚",
  Data: "📊",
  Mobile: "📱",
};

const NIVEAU_COLORS = {
  débutant: "teal",
  intermédiaire: "accent",
  avancé: "coral",
};

const BASE_URL = "http://localhost:5000";

export default function EtudiantDashboard() {
  const { user } = useAuth();
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("formations");

  useEffect(() => {
    API.get("/inscriptions/mes-inscriptions")
      .then((r) => {
        setInscriptions(r.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const completed = inscriptions.filter((i) => i.statut === "completed");
  const inProgress = inscriptions.filter(
    (i) => i.statut === "active" && i.progression < 100,
  );
  const avgProgress = inscriptions.length
    ? Math.round(
        inscriptions.reduce((s, i) => s + i.progression, 0) /
          inscriptions.length,
      )
    : 0;
  const handleDesinscrire = async (formationId) => {
    if (!window.confirm("Se désinscrire de cette formation ?")) return;
    try {
      await API.delete(`/inscriptions/${formationId}`);
      // ← conversion en string pour la comparaison
      setInscriptions((prev) =>
        prev.filter(
          (i) => i.formation._id.toString() !== formationId.toString(),
        ),
      );
    } catch (err) {
      console.error(
        "Erreur désinscription:",
        err.response?.data || err.message,
      );
      alert(err.response?.data?.message || "Erreur");
    }
  };
  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div
          style={{
            padding: "0 12px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="avatar avatar--lg" style={{ margin: "0 auto 12px" }}>
            {user?.nom?.[0]?.toUpperCase()}
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ color: "#fff", fontWeight: 600, fontSize: "0.95rem" }}
            >
              {user?.nom}
            </div>
            <div
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: "0.78rem",
                marginTop: 2,
              }}
            >
              {user?.email}
            </div>
          </div>
        </div>
        <div className="sidebar__section-title">Menu</div>
        {[
          ["formations", "🎓", "Mes formations"],
          ["progression", "📈", "Progression"],
          ["profil", "👤", "Mon profil"],
        ].map(([tab, icon, label]) => (
          <div
            key={tab}
            className={`sidebar__item${activeTab === tab ? " active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            <span className="icon">{icon}</span> {label}
          </div>
        ))}
        <div className="sidebar__section-title">Explorer</div>
        <Link to="/formations" style={{ display: "block" }}>
          <div className="sidebar__item">
            <span className="icon">🔍</span> Catalogue
          </div>
        </Link>
      </aside>

      <main className="dashboard-content">
        <div className="flex-between" style={{ marginBottom: 36 }}>
          <div>
            <h2>Bonjour, {user?.nom?.split(" ")[0]} 👋</h2>
            <p style={{ color: "var(--text-muted)", marginTop: 4 }}>
              Continuez votre apprentissage
            </p>
          </div>
          <Link to="/formations" className="btn btn-accent">
            + Nouvelle formation
          </Link>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 36 }}>
          <div className="stat-card stat-card--teal">
            <div className="stat-card__icon">🎓</div>
            <div className="stat-card__value">{inscriptions.length}</div>
            <div className="stat-card__label">Formations inscrites</div>
          </div>
          <div className="stat-card stat-card--accent">
            <div className="stat-card__icon">✅</div>
            <div className="stat-card__value">{completed.length}</div>
            <div className="stat-card__label">Complétées</div>
          </div>
          <div className="stat-card stat-card--primary">
            <div className="stat-card__icon">⚡</div>
            <div className="stat-card__value">{inProgress.length}</div>
            <div className="stat-card__label">En cours</div>
          </div>
          <div className="stat-card stat-card--coral">
            <div className="stat-card__icon">📊</div>
            <div className="stat-card__value">{avgProgress}%</div>
            <div className="stat-card__label">Progression moy.</div>
          </div>
        </div>

        {/* ── Tab : formations ── */}
        {activeTab === "formations" && (
          <>
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h3>Mes formations</h3>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                {inscriptions.length} formation
                {inscriptions.length > 1 ? "s" : ""}
              </span>
            </div>

            {loading ? (
              <div className="loading-center">
                <div className="spinner" />
              </div>
            ) : inscriptions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📚</div>
                <h3>Aucune formation encore</h3>
                <p>
                  Explorez notre catalogue et inscrivez-vous à votre première
                  formation.
                </p>
                <Link to="/formations" className="btn btn-primary">
                  Découvrir les formations
                </Link>
              </div>
            ) : (
              <div className="grid-3">
                {inscriptions.map((insc) => {
                  const f = insc.formation;
                  if (!f) return null; // formation supprimée

                  const imageUrl = f.image
                    ? f.image.startsWith("/uploads")
                      ? `${BASE_URL}${f.image}`
                      : f.image
                    : "";

                  const gradients = [
                    "linear-gradient(135deg, #1a1a2e 0%, #0f7b6c 100%)",
                    "linear-gradient(135deg, #16213e 0%, #1a3a5c 100%)",
                    "linear-gradient(135deg, #0f7b6c 0%, #1a6e5a 100%)",
                    "linear-gradient(135deg, #2d1b69 0%, #1a1a2e 100%)",
                  ];
                  const gi = f._id ? f._id.charCodeAt(0) % gradients.length : 0;

                  return (
                    <div key={insc._id} className="card">
                      {/* Image / gradient */}
                      <div
                        style={{
                          height: 150,
                          background: gradients[gi],
                          position: "relative",
                          overflow: "hidden",
                        }}
                      >
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={f.titre}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              height: "100%",
                              fontSize: "3rem",
                              opacity: 0.6,
                            }}
                          >
                            {CAT_ICONS[f.categorie] || "📚"}
                          </div>
                        )}
                        {/* Badge statut */}
                        <span
                          style={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                          }}
                          className={`badge badge--${insc.statut === "completed" ? "teal" : "accent"}`}
                        >
                          {insc.statut === "completed"
                            ? "✓ Terminé"
                            : "En cours"}
                        </span>
                      </div>

                      <div className="card__body">
                        {/* Titre */}
                        <h4
                          style={{
                            fontSize: "1rem",
                            marginBottom: 6,
                            lineHeight: 1.35,
                          }}
                        >
                          {f.titre || "Formation sans titre"}
                        </h4>

                        {/* Formateur */}
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--text-muted)",
                            marginBottom: 10,
                          }}
                        >
                          Par{" "}
                          <strong style={{ color: "var(--text-secondary)" }}>
                            {f.formateur?.nom || "Formateur inconnu"}
                          </strong>
                        </div>

                        {/* Infos : niveau, durée, contenus */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                            marginBottom: 14,
                          }}
                        >
                          <span
                            className={`badge badge--${NIVEAU_COLORS[f.niveau] || "gray"}`}
                            style={{ fontSize: "0.72rem" }}
                          >
                            {f.niveau}
                          </span>
                          {f.duree > 0 && (
                            <span
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              ⏱ {f.duree}h
                            </span>
                          )}
                          {f.contenus?.length > 0 && (
                            <span
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              📝 {f.contenus.length} leçon
                              {f.contenus.length > 1 ? "s" : ""}
                            </span>
                          )}
                          {f.categorie && (
                            <span
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              {CAT_ICONS[f.categorie]} {f.categorie}
                            </span>
                          )}
                        </div>

                        {/* Barre de progression */}
                        <div
                          className="progress progress--sm"
                          style={{ marginBottom: 6 }}
                        >
                          <div
                            className="progress__bar"
                            style={{ width: `${insc.progression}%` }}
                          />
                        </div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "0.78rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          <span>{insc.progression}% complété</span>
                          <span>
                            Inscrit le{" "}
                            {new Date(insc.dateInscription).toLocaleDateString(
                              "fr-FR",
                            )}
                          </span>
                        </div>
                      </div>

                      <div
                        className="card__footer"
                        style={{ display: "flex", gap: 8 }}
                      >
                        <Link
                          to={`/formations/${f._id}/player`}
                          className="btn btn-primary btn-sm btn-full"
                        >
                          {insc.statut === "completed"
                            ? "Revoir →"
                            : "Continuer →"}
                        </Link>
                        <button
                          className="btn btn-sm"
                          onClick={() => handleDesinscrire(f._id)}
                          style={{
                            background: "rgba(224,92,92,0.12)",
                            color: "#e05c5c",
                            border: "1px solid rgba(224,92,92,0.3)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          🚪 Quitter
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── Tab : progression ── */}
        {activeTab === "progression" && (
          <div>
            <h3 style={{ marginBottom: 24 }}>Progression globale</h3>
            {inscriptions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📈</div>
                <p>
                  Inscrivez-vous à des formations pour voir votre progression.
                </p>
              </div>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                {inscriptions.map((insc) => {
                  const f = insc.formation;
                  if (!f) return null;
                  return (
                    <div
                      key={insc._id}
                      style={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border-light)",
                        borderRadius: "var(--radius-md)",
                        padding: "20px 24px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: 16,
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: "0.95rem",
                              color: "var(--text-primary)",
                              marginBottom: 4,
                            }}
                          >
                            {f.titre}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 10,
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              className={`badge badge--${NIVEAU_COLORS[f.niveau] || "gray"}`}
                              style={{ fontSize: "0.72rem" }}
                            >
                              {f.niveau}
                            </span>
                            <span
                              style={{
                                fontSize: "0.78rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              Par {f.formateur?.nom || "Formateur inconnu"}
                            </span>
                            <span
                              style={{
                                fontSize: "0.78rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              Inscrit le{" "}
                              {new Date(
                                insc.dateInscription,
                              ).toLocaleDateString("fr-FR")}
                            </span>
                          </div>
                        </div>
                        <div
                          style={{
                            fontFamily: "var(--font-display)",
                            fontSize: "1.6rem",
                            fontWeight: 700,
                            color:
                              insc.progression >= 100
                                ? "var(--teal)"
                                : "var(--primary)",
                            flexShrink: 0,
                            marginLeft: 16,
                          }}
                        >
                          {insc.progression}%
                        </div>
                      </div>

                      <div className="progress" style={{ marginBottom: 12 }}>
                        <div
                          className="progress__bar"
                          style={{ width: `${insc.progression}%` }}
                        />
                      </div>

                      {/* Détails supplémentaires */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3, 1fr)",
                          gap: 12,
                        }}
                      >
                        {[
                          [
                            "📝",
                            `${f.contenus?.length || 0} leçons`,
                            "Contenu",
                          ],
                          ["⏱", `${f.duree || 0}h`, "Durée"],
                          [
                            insc.statut === "completed" ? "✅" : "⚡",
                            insc.statut === "completed"
                              ? "Terminé"
                              : "En cours",
                            "Statut",
                          ],
                        ].map(([icon, val, label]) => (
                          <div
                            key={label}
                            style={{
                              textAlign: "center",
                              padding: "10px",
                              background: "var(--bg)",
                              borderRadius: "var(--radius-sm)",
                            }}
                          >
                            <div style={{ fontSize: "1rem", marginBottom: 2 }}>
                              {icon}
                            </div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: "0.9rem",
                                color: "var(--primary)",
                              }}
                            >
                              {val}
                            </div>
                            <div
                              style={{
                                fontSize: "0.72rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              {label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Tab : profil ── */}
        {activeTab === "profil" && <ProfileTab user={user} />}
      </main>
    </div>
  );
}

function ProfileTab({ user }) {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({
    nom: user?.nom || "",
    email: user?.email || "",
    niveau: user?.niveau || "débutant",
    password: "",
  });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put("/auth/profile", form);
      updateUser(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <h3 style={{ marginBottom: 24 }}>Mon profil</h3>
      {success && (
        <div className="alert alert--success">
          ✓ Profil mis à jour avec succès
        </div>
      )}
      <div className="card">
        <div className="card__body" style={{ padding: 32 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 32,
            }}
          >
            <div className="avatar avatar--xl">
              {user?.nom?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
                {user?.nom}
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  color: "var(--text-muted)",
                  marginTop: 2,
                }}
              >
                {user?.email}
              </div>
              <span className="badge badge--teal" style={{ marginTop: 6 }}>
                {user?.role}
              </span>
            </div>
          </div>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <input
                className="form-input"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Niveau</label>
              <select
                className="form-select"
                value={form.niveau}
                onChange={(e) => setForm({ ...form, niveau: e.target.value })}
              >
                <option value="débutant">Débutant</option>
                <option value="intermédiaire">Intermédiaire</option>
                <option value="avancé">Avancé</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                Nouveau mot de passe (optionnel)
              </label>
              <input
                className="form-input"
                type="password"
                placeholder="Laisser vide pour ne pas changer"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button
              className="btn btn-primary btn-full"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sauvegarde..." : "Sauvegarder"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
