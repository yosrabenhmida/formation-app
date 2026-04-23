import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "http://localhost:5000";

export default function FormationPlayer() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formation, setFormation] = useState(null);
  const [contenus, setContenus] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const handleNext = () => {
    if (currentIndex < contenus.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };
  useEffect(() => {
    const mainElement = document.querySelector("main");
    if (mainElement) {
      mainElement.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex]);
  useEffect(() => {
    API.get(`/inscriptions/check/${id}`)
      .then(({ data }) => {
        if (!data.enrolled) navigate(`/formations/${id}`);
      })
      .catch(() => navigate(`/formations/${id}`));

    API.get(`/formations/${id}`)
      .then(({ data }) => {
        setFormation(data);
        setContenus(data.contenus || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, navigate]);

  if (loading)
    return (
      <div className="loading-center">
        <div className="spinner" />
      </div>
    );

  if (!formation)
    return (
      <div className="container section">
        <div className="alert alert--error">Formation introuvable.</div>
      </div>
    );

  const current = contenus[currentIndex];

  const renderContenu = () => {
    if (!current)
      return (
        <div style={{ color: "var(--text-muted)" }}>
          Aucun contenu disponible.
        </div>
      );

    const fileUrl = current.url ? `${BASE_URL}${current.url}` : null;

    if (current.type === "video") {
      return fileUrl ? (
        <video
          key={fileUrl}
          controls
          style={{
            width: "100%",
            borderRadius: "var(--radius-md)",
            maxHeight: 480,
          }}
        >
          <source src={fileUrl} />
          Votre navigateur ne supporte pas la video.
        </video>
      ) : (
        <div className="empty-state">
          <div className="empty-state__icon">🎥</div>
          <p>Aucun fichier video disponible.</p>
        </div>
      );
    }

    if (current.type === "pdf") {
      return fileUrl ? (
        <iframe
          src={fileUrl}
          title={current.titre}
          style={{
            width: "100%",
            height: 450,
            border: "none",
            borderRadius: "var(--radius-md)",
          }}
        />
      ) : (
        <div className="empty-state">
          <div className="empty-state__icon">📄</div>
          <p>Aucun fichier PDF disponible.</p>
        </div>
      );
    }

    if (current.type === "doc") {
      return fileUrl ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: "4rem", marginBottom: 16 }}>📊</div>
          <p style={{ marginBottom: 20, color: "var(--text-muted)" }}>
            Document Word / PowerPoint
          </p>
          <a href={fileUrl} download className="btn btn-primary">
            Telecharger le document
          </a>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state__icon">📊</div>
          <p>Aucun fichier disponible.</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "300px 1fr",
        height: "calc(100vh - var(--nav-height, 64px))",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          background: "var(--bg-sidebar, #1a1a2e)",
          borderRight: "1px solid rgba(255,255,255,0.08)",
          overflowY: "auto",
          padding: "24px 0",
        }}
      >
        <div
          style={{
            padding: "0 20px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Link
            to={`/formations/${id}`}
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "0.8rem",
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 12,
            }}
          >
            &larr; Retour
          </Link>
          <h3
            style={{
              color: "#fff",
              fontSize: "0.95rem",
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            {formation.titre}
          </h3>
          <div
            style={{
              color: "rgba(255,255,255,0.45)",
              fontSize: "0.78rem",
              marginTop: 6,
            }}
          >
            {contenus.length} lecon{contenus.length > 1 ? "s" : ""}
          </div>
        </div>

        <div style={{ padding: "12px 0" }}>
          {contenus.length === 0 ? (
            <p
              style={{
                color: "rgba(255,255,255,0.4)",
                fontSize: "0.85rem",
                padding: "0 20px",
              }}
            >
              Aucun contenu
            </p>
          ) : (
            contenus.map((c, i) => (
              <div
                key={c._id}
                onClick={() => setCurrentIndex(i)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 20px",
                  cursor: "pointer",
                  background:
                    i === currentIndex
                      ? "rgba(255,255,255,0.08)"
                      : "transparent",
                  borderLeft:
                    i === currentIndex
                      ? "3px solid var(--teal, #1D9E75)"
                      : "3px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background:
                      i === currentIndex
                        ? "var(--teal, #1D9E75)"
                        : "rgba(255,255,255,0.1)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      color:
                        i === currentIndex ? "#fff" : "rgba(255,255,255,0.65)",
                      fontSize: "0.85rem",
                      fontWeight: i === currentIndex ? 600 : 400,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {c.titre}
                  </div>
                  <div
                    style={{
                      color: "rgba(255,255,255,0.35)",
                      fontSize: "0.72rem",
                      marginTop: 2,
                    }}
                  >
                    {c.type === "video" ? "🎥" : c.type === "pdf" ? "📄" : "📊"}
                    {c.duree ? ` · ${c.duree} min` : ""}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main
        style={{
          padding: "32px 40px",
          overflowY: "auto",
          background: "var(--bg)",
        }}
      >
        {current ? (
          <>
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  marginBottom: 6,
                }}
              >
                Lecon {currentIndex + 1} sur {contenus.length}
              </div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 700 }}>
                {current.titre}
              </h2>
            </div>

            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-lg)",
                padding:
                  current.type === "video" || current.type === "pdf" ? 0 : 40,
                overflow: "hidden",
                marginBottom: 28,
              }}
            >
              {renderContenu()}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <button
                className="btn btn-outline"
                disabled={currentIndex === 0}
                onClick={handlePrevious}
              >
                Precedent
              </button>
              <button
                className="btn btn-primary"
                disabled={currentIndex === contenus.length - 1}
                onClick={handleNext}
              >
                Suivant
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state__icon">📭</div>
            <p>Aucune lecon disponible.</p>
          </div>
        )}
      </main>
    </div>
  );
}
