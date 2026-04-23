import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";

const NIVEAU_COLORS = {
  débutant: "teal",
  intermédiaire: "accent",
  avancé: "coral",
};
const CAT_ICONS = {
  Développement: "💻",
  Design: "🎨",
  Marketing: "📢",
  Business: "💼",
  Général: "📚",
  Data: "📊",
  Mobile: "📱",
};

export default function FormationCard({ formation, onDeleted }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    _id,
    titre,
    description,
    formateur,
    prix,
    categorie,
    niveau,
    duree,
    image,
    inscriptions,
  } = formation;

  const isOwner =
    user?.role === "formateur" &&
    (formateur?._id === user?._id || formateur === user?._id);

  const gradients = [
    "linear-gradient(135deg, #1a1a2e 0%, #0f7b6c 100%)",
    "linear-gradient(135deg, #16213e 0%, #1a3a5c 100%)",
    "linear-gradient(135deg, #0f7b6c 0%, #1a6e5a 100%)",
    "linear-gradient(135deg, #2d1b69 0%, #1a1a2e 100%)",
  ];
  const gradientIndex = _id ? _id.charCodeAt(0) % gradients.length : 0;

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      !window.confirm(`Supprimer "${titre}" ? Cette action est irréversible.`)
    )
      return;
    try {
      await API.delete(`/formations/${_id}`);
      if (onDeleted) onDeleted(_id);
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/formations/edit/${_id}`);
  };

  return (
    <Link to={`/formations/${_id}`} style={{ display: "block" }}>
      <div className="formation-card">
        <div
          className="formation-card__image"
          style={{ background: gradients[gradientIndex] }}
        >
          {image ? (
            <img
              src={
                image.startsWith("/uploads")
                  ? `http://localhost:5000${image}`
                  : image
              }
              alt={titre}
            />
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                fontSize: "3.5rem",
                opacity: 0.6,
              }}
            >
              {CAT_ICONS[categorie] || "📚"}
            </div>
          )}
          <div
            className={`formation-card__badge${prix === 0 ? " formation-card__badge--free" : ""}`}
          >
            {prix === 0 ? "Gratuit" : categorie}
          </div>
        </div>

        <div className="formation-card__body">
          <div className="formation-card__meta">
            <span>⏱ {duree}h</span>
            <span>•</span>
            <span className={`badge badge--${NIVEAU_COLORS[niveau] || "gray"}`}>
              {niveau}
            </span>
            <span>•</span>
            <span>👥 {inscriptions?.length || 0}</span>
          </div>

          <h3 className="formation-card__title">{titre}</h3>

          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              lineHeight: 1.5,
              WebkitLineClamp: 2,
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              marginBottom: isOwner ? 12 : 0,
            }}
          >
            {description}
          </p>

          {/* Owner actions */}
          {isOwner && (
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button
                className="btn btn-sm btn-outline"
                onClick={handleEdit}
                style={{ flex: 1, fontSize: "0.8rem" }}
              >
                ✏️ Modifier
              </button>
              <button
                className="btn btn-sm"
                onClick={handleDelete}
                style={{
                  flex: 1,
                  fontSize: "0.8rem",
                  background: "rgba(224,92,92,0.12)",
                  color: "#e05c5c",
                  border: "1px solid rgba(224,92,92,0.3)",
                }}
              >
                🗑 Supprimer
              </button>
            </div>
          )}

          {formateur && (
            <div
              className="formation-card__formateur"
              style={{ marginTop: 12 }}
            >
              <div className="avatar avatar--sm">
                {formateur.nom?.[0]?.toUpperCase()}
              </div>
              <span>{formateur.nom}</span>
            </div>
          )}
        </div>

        <div className="formation-card__footer">
          <div
            className={`formation-card__price${prix === 0 ? " formation-card__price--free" : ""}`}
          >
            {prix === 0 ? "Gratuit" : `${prix} DT`}
          </div>
          <span className="btn btn-primary btn-sm">Voir →</span>
        </div>
      </div>
    </Link>
  );
}
