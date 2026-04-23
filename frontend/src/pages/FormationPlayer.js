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

  // ── States certificat ──
  const [progression, setProgression] = useState(0);
  const [inscriptionId, setInscriptionId] = useState(null);

  const handleNext = () => {
    if (currentIndex < contenus.length - 1) setCurrentIndex((p) => p + 1);
  };
  const handlePrevious = () => {
    if (currentIndex > 0) setCurrentIndex((p) => p - 1);
  };

  const handleComplete = async () => {
    await API.put(`/inscriptions/${inscriptionId}/progression`, { progression: 100 });
    setProgression(100);
  };

  const handleDownloadCertificat = () => {
    window.open(`${BASE_URL}/api/inscriptions/certificat/${id}`, "_blank");
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentIndex]);

  useEffect(() => {
    API.get(`/inscriptions/check/${id}`)
      .then(({ data }) => {
        if (!data.enrolled) navigate(`/formations/${id}`);
        setProgression(data.inscription?.progression || 0);
        setInscriptionId(data.inscription?._id);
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
      <div className="loading-center" style={{ minHeight: "100vh" }}>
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
  const progress = contenus.length > 0 ? ((currentIndex + 1) / contenus.length) * 100 : 0;

  const renderContenu = () => {
    if (!current)
      return (
        <div className="empty-state">
          <div className="empty-state__icon">📭</div>
          <p>Aucune leçon disponible pour cette formation.</p>
        </div>
      );

    const fileUrl = current.url ? `${BASE_URL}${current.url}` : null;

    if (current.type === "video") {
      return fileUrl ? (
        <video key={fileUrl} controls style={{ width: "100%", borderRadius: 0, maxHeight: 500, background: "#000", display: "block" }}>
          <source src={fileUrl} />
          Votre navigateur ne supporte pas la vidéo.
        </video>
      ) : (
        <div className="empty-state"><div className="empty-state__icon">🎥</div><p>Aucun fichier vidéo disponible.</p></div>
      );
    }

    if (current.type === "pdf") {
      return fileUrl ? (
        <iframe src={fileUrl} title={current.titre} style={{ width: "100%", height: 520, border: "none", display: "block" }} />
      ) : (
        <div className="empty-state"><div className="empty-state__icon">📄</div><p>Aucun fichier PDF disponible.</p></div>
      );
    }

    if (current.type === "doc") {
      return fileUrl ? (
        <div style={{ textAlign: "center", padding: "60px 40px" }}>
          <div style={{ fontSize: "4rem", marginBottom: 20 }}>📊</div>
          <h4 style={{ marginBottom: 8, color: "var(--primary)" }}>{current.titre}</h4>
          <p style={{ marginBottom: 28, color: "var(--text-muted)" }}>Document Word / PowerPoint disponible au téléchargement</p>
          <a href={fileUrl} download className="btn btn-primary btn-lg">⬇ Télécharger le document</a>
        </div>
      ) : (
        <div className="empty-state"><div className="empty-state__icon">📊</div><p>Aucun fichier disponible.</p></div>
      );
    }
    return null;
  };

  const typeIcon = (type) => type === "video" ? "🎥" : type === "pdf" ? "📄" : "📊";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", height: "calc(100vh - var(--nav-height))", marginTop: "var(--nav-height)", overflow: "hidden" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{ background: "var(--primary)", display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
          <Link to={`/formations/${id}`} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.45)", fontSize: "0.78rem", fontWeight: 500, marginBottom: 14 }}
            onMouseOver={(e) => (e.currentTarget.style.color = "var(--accent)")}
            onMouseOut={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.45)")}>
            ← Retour à la formation
          </Link>

          <h3 style={{ color: "#fff", fontSize: "0.92rem", fontWeight: 700, lineHeight: 1.45, marginBottom: 12 }}>
            {formation.titre}
          </h3>

          {/* Progress bar */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>
              <span>{contenus.length} leçon{contenus.length > 1 ? "s" : ""}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div style={{ height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: progression >= 100 ? "var(--teal)" : "var(--accent)", borderRadius: 99, transition: "width 0.4s ease" }} />
            </div>
          </div>

          {/* Badge complété */}
          {progression >= 100 && (
            <div style={{ background: "rgba(15,123,108,0.2)", border: "1px solid rgba(15,123,108,0.4)", borderRadius: 8, padding: "8px 12px", fontSize: "0.78rem", color: "var(--teal-light)", fontWeight: 600, textAlign: "center", marginTop: 8 }}>
              🎓 Formation complétée !
            </div>
          )}
        </div>

        {/* Leçons list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {contenus.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem", padding: "24px 20px", textAlign: "center" }}>Aucun contenu disponible</p>
          ) : (
            contenus.map((c, i) => {
              const isActive = i === currentIndex;
              const isDone = i < currentIndex || progression >= 100;
              return (
                <div key={c._id} onClick={() => setCurrentIndex(i)}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", cursor: "pointer", background: isActive ? "rgba(232,184,109,0.12)" : "transparent", borderLeft: isActive ? "3px solid var(--accent)" : "3px solid transparent", transition: "all 0.15s" }}
                  onMouseOver={(e) => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                  onMouseOut={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: isDone ? "0.85rem" : "0.75rem", fontWeight: 700, background: isActive ? "var(--accent)" : isDone ? "rgba(15,123,108,0.3)" : "rgba(255,255,255,0.08)", color: isActive ? "var(--primary)" : isDone ? "var(--teal-light)" : "rgba(255,255,255,0.5)" }}>
                    {isDone ? "✓" : i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: isActive ? "#fff" : "rgba(255,255,255,0.65)", fontSize: "0.84rem", fontWeight: isActive ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 2 }}>{c.titre}</div>
                    <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", display: "flex", alignItems: "center", gap: 4 }}>
                      {typeIcon(c.type)}<span style={{ textTransform: "capitalize" }}>{c.type}</span>{c.duree && <span>· {c.duree} min</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* ── CONTENU PRINCIPAL ── */}
      <main style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", background: "var(--bg)" }}>
        {current ? (
          <>
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
              {/* Header leçon */}
              <div style={{ padding: "24px 36px 20px", borderBottom: "1px solid var(--border-light)", background: "var(--bg-card)", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <span style={{ background: "var(--border-light)", color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>
                    Leçon {currentIndex + 1} / {contenus.length}
                  </span>
                  <span style={{ background: current.type === "video" ? "rgba(26,26,46,0.07)" : current.type === "pdf" ? "rgba(224,92,92,0.08)" : "rgba(232,184,109,0.12)", color: current.type === "video" ? "var(--primary)" : current.type === "pdf" ? "var(--coral)" : "var(--accent-dark)", fontSize: "0.75rem", fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>
                    {typeIcon(current.type)} {current.type?.toUpperCase()}
                  </span>
                </div>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--primary)", fontFamily: "var(--font-display)" }}>{current.titre}</h2>
              </div>

              {/* Zone média */}
              <div style={{ background: current.type === "video" ? "#000" : "var(--bg-card)", border: current.type === "video" ? "none" : "1px solid var(--border-light)", borderRadius: current.type === "video" ? 0 : "var(--radius-lg)", margin: current.type === "video" ? 0 : "24px 36px", overflow: "hidden", flexShrink: 0 }}>
                {renderContenu()}
              </div>
            </div>

            {/* ── Barre navigation bas ── */}
            <div style={{ padding: "16px 36px", borderTop: "1px solid var(--border-light)", background: "var(--bg-card)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, gap: 12 }}>

              <button className="btn btn-outline" disabled={currentIndex === 0} onClick={handlePrevious} style={{ minWidth: 130 }}>
                ← Précédent
              </button>

              {/* Dots */}
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {contenus.map((_, i) => (
                  <div key={i} onClick={() => setCurrentIndex(i)} style={{ width: i === currentIndex ? 20 : 7, height: 7, borderRadius: 99, background: i === currentIndex ? "var(--primary)" : i < currentIndex ? "var(--teal)" : "var(--border)", cursor: "pointer", transition: "all 0.25s ease" }} />
                ))}
              </div>

              {/* Bouton droit : Suivant / Terminer / Certificat */}
              {currentIndex === contenus.length - 1 ? (
                progression >= 100 ? (
                  <button className="btn btn-accent" onClick={handleDownloadCertificat} style={{ minWidth: 200 }}>
                    🎓 Télécharger le certificat
                  </button>
                ) : (
                  <button className="btn btn-teal" onClick={handleComplete} style={{ minWidth: 200 }}>
                    ✅ Terminer la formation
                  </button>
                )
              ) : (
                <button className="btn btn-primary" onClick={handleNext} style={{ minWidth: 130 }}>
                  Suivant →
                </button>
              )}
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="empty-state">
              <div className="empty-state__icon">📭</div>
              <h3>Aucune leçon disponible</h3>
              <p>Cette formation ne contient pas encore de contenu.</p>
              <Link to={`/formations/${id}`} className="btn btn-outline" style={{ marginTop: 20 }}>← Retour à la formation</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}