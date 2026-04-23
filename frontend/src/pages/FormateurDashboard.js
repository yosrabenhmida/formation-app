import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";
import CreateFormationModal from "../components/CreateFormationModal";

export default function FormateurDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("formations");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    fetchFormations();
  }, []);

  const fetchFormations = async () => {
    try {
      const { data } = await API.get("/formations/formateur/mes-formations");
      setFormations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async (formationId) => {
    const { data } = await API.get(`/formations/${formationId}/participants`);
    setParticipants(data);
  };

  // ── DELETE ──────────────────────────────────────
  const handleDelete = async (formation) => {
    if (
      !window.confirm(
        `Supprimer "${formation.titre}" ? Cette action est irréversible.`,
      )
    )
      return;
    try {
      await API.delete(`/formations/${formation._id}`);
      setFormations((prev) => prev.filter((f) => f._id !== formation._id));
      // Si la formation supprimée était sélectionnée pour les participants
      if (selectedFormation?._id === formation._id) {
        setSelectedFormation(null);
        setParticipants([]);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const totalInscriptions = formations.reduce(
    (s, f) => s + (f.inscriptions?.length || 0),
    0,
  );
  const totalRevenu = formations.reduce(
    (s, f) => s + (f.prix || 0) * (f.inscriptions?.length || 0),
    0,
  );

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div
          style={{
            padding: "0 12px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            textAlign: "center",
          }}
        >
          <div className="avatar avatar--lg" style={{ margin: "0 auto 12px" }}>
            {user?.nom?.[0]?.toUpperCase()}
          </div>
          <div style={{ color: "#fff", fontWeight: 600 }}>{user?.nom}</div>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem" }}>
            {user?.specialite}
          </div>
          <span className="badge badge--accent" style={{ marginTop: 6 }}>
            Formateur
          </span>
        </div>
        <div className="sidebar__section-title">Gestion</div>
        {[
          ["formations", "📚", "Mes formations"],
          ["participants", "👥", "Participants"],
          ["statistiques", "📊", "Statistiques"],
        ].map(([tab, icon, label]) => (
          <div
            key={tab}
            className={`sidebar__item${activeTab === tab ? " active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            <span className="icon">{icon}</span> {label}
          </div>
        ))}
        <div className="sidebar__section-title">Actions</div>
        <div
          className="sidebar__item"
          onClick={() => {
            setShowCreate(true);
            setActiveTab("formations");
          }}
        >
          <span className="icon">➕</span> Créer une formation
        </div>
        <Link to="/formations">
          <div className="sidebar__item">
            <span className="icon">🔍</span> Catalogue
          </div>
        </Link>
      </aside>

      <main className="dashboard-content">
        <div className="flex-between" style={{ marginBottom: 36 }}>
          <div>
            <h2>Espace Formateur</h2>
            <p style={{ color: "var(--text-muted)", marginTop: 4 }}>
              Gérez vos formations et suivez vos apprenants
            </p>
          </div>
          <button
            className="btn btn-accent"
            onClick={() => setShowCreate(true)}
          >
            + Créer une formation
          </button>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 36 }}>
          <div className="stat-card stat-card--primary">
            <div className="stat-card__icon">📚</div>
            <div className="stat-card__value">{formations.length}</div>
            <div className="stat-card__label">Formations créées</div>
          </div>
          <div className="stat-card stat-card--teal">
            <div className="stat-card__icon">👥</div>
            <div className="stat-card__value">{totalInscriptions}</div>
            <div className="stat-card__label">Inscrits total</div>
          </div>
          <div className="stat-card stat-card--accent">
            <div className="stat-card__icon">💰</div>
            <div className="stat-card__value">{totalRevenu} DT</div>
            <div className="stat-card__label">Revenu estimé</div>
          </div>
          <div className="stat-card stat-card--coral">
            <div className="stat-card__icon">📢</div>
            <div className="stat-card__value">
              {formations.filter((f) => f.isPublished).length}
            </div>
            <div className="stat-card__label">Publiées</div>
          </div>
        </div>

        {/* Create modal */}
        {showCreate && (
          <CreateFormationModal
            onClose={() => setShowCreate(false)}
            onCreated={() => {
              setShowCreate(false);
              fetchFormations();
            }}
          />
        )}

        {/* ── Tab : formations ── */}
        {activeTab === "formations" && (
          <div>
            <h3 style={{ marginBottom: 20 }}>Mes formations</h3>
            {loading ? (
              <div className="loading-center">
                <div className="spinner" />
              </div>
            ) : formations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📚</div>
                <h3>Aucune formation créée</h3>
                <p>
                  Créez votre première formation et partagez votre expertise.
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowCreate(true)}
                >
                  Créer une formation
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Formation</th>
                      <th>Niveau</th>
                      <th>Prix</th>
                      <th>Inscrits</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formations.map((f) => (
                      <tr key={f._id}>
                        <td>
                          <div
                            style={{
                              fontWeight: 600,
                              color: "var(--text-primary)",
                              fontSize: "0.92rem",
                            }}
                          >
                            {f.titre}
                          </div>
                          <div
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {f.categorie}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge--teal">{f.niveau}</span>
                        </td>
                        <td
                          style={{ fontWeight: 600, color: "var(--primary)" }}
                        >
                          {f.prix === 0 ? "Gratuit" : `${f.prix} DT`}
                        </td>
                        <td>{f.inscriptions?.length || 0}</td>
                        <td>
                          <span
                            className={`badge badge--${f.isPublished ? "teal" : "gray"}`}
                          >
                            {f.isPublished ? "Publiée" : "Brouillon"}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              gap: 6,
                              flexWrap: "wrap",
                            }}
                          >
                            {/* Voir */}
                            <Link
                              to={`/formations/${f._id}`}
                              className="btn btn-outline btn-sm"
                            >
                              Voir
                            </Link>

                            {/* Participants */}
                            <button
                              className="btn btn-sm"
                              style={{
                                background: "var(--accent)",
                                color: "var(--primary)",
                                fontWeight: 600,
                              }}
                              onClick={() => {
                                setSelectedFormation(f);
                                fetchParticipants(f._id);
                                setActiveTab("participants");
                              }}
                            >
                              👥
                            </button>

                            {/* Modifier */}
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={() =>
                                navigate(`/formations/edit/${f._id}`)
                              }
                              title="Modifier"
                            >
                              ✏️
                            </button>

                            {/* Supprimer */}
                            <button
                              className="btn btn-sm"
                              onClick={() => handleDelete(f)}
                              title="Supprimer"
                              style={{
                                background: "rgba(224,92,92,0.12)",
                                color: "#e05c5c",
                                border: "1px solid rgba(224,92,92,0.3)",
                              }}
                            >
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Tab : participants ── */}
        {activeTab === "participants" && (
          <div>
            <h3 style={{ marginBottom: 20 }}>
              Participants{" "}
              {selectedFormation ? `— ${selectedFormation.titre}` : ""}
            </h3>
            {!selectedFormation ? (
              <div className="alert alert--info">
                Sélectionnez une formation pour voir ses participants.
              </div>
            ) : participants.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">👥</div>
                <p>Aucun participant pour cette formation.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Étudiant</th>
                      <th>Email</th>
                      <th>Progression</th>
                      <th>Statut</th>
                      <th>Inscrit le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                            }}
                          >
                            <div className="avatar avatar--sm">
                              {p.etudiant?.nom?.[0]?.toUpperCase()}
                            </div>
                            <span
                              style={{
                                fontWeight: 600,
                                color: "var(--text-primary)",
                              }}
                            >
                              {p.etudiant?.nom}
                            </span>
                          </div>
                        </td>
                        <td>{p.etudiant?.email}</td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                            }}
                          >
                            <div
                              className="progress"
                              style={{ flex: 1, minWidth: 80 }}
                            >
                              <div
                                className="progress__bar"
                                style={{ width: `${p.progression}%` }}
                              />
                            </div>
                            <span
                              style={{
                                fontSize: "0.82rem",
                                fontWeight: 600,
                                minWidth: 36,
                              }}
                            >
                              {p.progression}%
                            </span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge badge--${p.statut === "completed" ? "teal" : "accent"}`}
                          >
                            {p.statut}
                          </span>
                        </td>
                        <td>
                          {new Date(p.dateInscription).toLocaleDateString(
                            "fr-FR",
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Tab : statistiques ── */}
        {activeTab === "statistiques" && (
          <div>
            <h3 style={{ marginBottom: 24 }}>Statistiques par formation</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {formations.map((f) => (
                <div
                  key={f._id}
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
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "var(--text-primary)",
                        }}
                      >
                        {f.titre}
                      </div>
                      <div
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--text-muted)",
                          marginTop: 2,
                        }}
                      >
                        {f.categorie} · {f.niveau}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontWeight: 700,
                          fontSize: "1.4rem",
                          color: "var(--teal)",
                        }}
                      >
                        {(f.inscriptions?.length || 0) * (f.prix || 0)} DT
                      </div>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        revenu estimé
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 16,
                    }}
                  >
                    {[
                      ["👥", f.inscriptions?.length || 0, "Inscrits"],
                      ["💰", f.prix === 0 ? "Gratuit" : `${f.prix} DT`, "Prix"],
                      ["📝", f.contenus?.length || 0, "Contenus"],
                    ].map(([icon, val, label]) => (
                      <div
                        key={label}
                        style={{
                          textAlign: "center",
                          padding: "14px",
                          background: "var(--bg)",
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>
                          {icon}
                        </div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: "1.1rem",
                            color: "var(--primary)",
                          }}
                        >
                          {val}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
