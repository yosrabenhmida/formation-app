import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API } from "../context/AuthContext";
import FormationCard from "../components/FormationCard";

const FEATURES = [
  {
    icon: "🎓",
    title: "Formations certifiantes",
    desc: "Des programmes reconnus par des experts du domaine pour booster votre carrière.",
  },
  {
    icon: "🎥",
    title: "Vidéos HD & PDF",
    desc: "Contenus premium en haute définition, téléchargeables hors ligne.",
  },
  {
    icon: "📊",
    title: "Suivi de progression",
    desc: "Tableau de bord personnalisé pour mesurer vos avancées en temps réel.",
  },
  {
    icon: "💳",
    title: "Paiement sécurisé",
    desc: "Transactions protégées par Stripe, la référence mondiale du paiement en ligne.",
  },
  {
    icon: "👨‍🏫",
    title: "Formateurs experts",
    desc: "Apprenez auprès de professionnels reconnus dans leur secteur.",
  },
  {
    icon: "♾️",
    title: "Accès illimité",
    desc: "Une fois inscrit, accédez à votre formation à vie, sans restriction.",
  },
];

export default function Home() {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/formations?limit=6")
      .then((r) => {
        setFormations(r.data.formations);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="hero__grid-pattern" />
        <div className="container" style={{ width: "100%" }}>
          <div className="hero__content">
            <div className="hero__tag">✦ Plateforme de formation en ligne</div>
            <h1 className="hero__title">
              Apprenez les
              <br />
              compétences de
              <br />
              <span className="highlight">demain</span>, <em>aujourd'hui</em>
            </h1>
            <p className="hero__desc">
              Accédez à des centaines de formations professionnelles, suivies
              par les meilleurs experts du domaine. Progressez à votre rythme,
              depuis n'importe où.
            </p>
            <div className="hero__actions">
              <Link to="/formations" className="btn btn-accent btn-lg">
                Explorer les formations
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg">
                Commencer gratuitement
              </Link>
            </div>
            <div className="hero__stats">
              <div>
                <span className="hero__stat-value">500+</span>
                <span className="hero__stat-label">Formations</span>
              </div>
              <div>
                <span className="hero__stat-value">12k+</span>
                <span className="hero__stat-label">Étudiants</span>
              </div>
              <div>
                <span className="hero__stat-value">98%</span>
                <span className="hero__stat-label">Satisfaction</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating cards */}
        <div className="hero__visual">
          <div className="hero__float-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#1a1a2e,#0f7b6c)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.2rem",
                }}
              >
                💻
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                  React Avancé
                </div>
                <div
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  42 inscrits
                </div>
              </div>
            </div>
            <div className="progress">
              <div className="progress__bar" style={{ width: "72%" }} />
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                marginTop: 6,
              }}
            >
              72% complété
            </div>
          </div>

          <div className="hero__float-card">
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                marginBottom: 6,
              }}
            >
              Nouveau certificat
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: "1rem",
                color: "var(--teal)",
              }}
            >
              🏆 Python Data Science
            </div>
            <div
              style={{
                fontSize: "0.82rem",
                color: "var(--text-secondary)",
                marginTop: 4,
              }}
            >
              Décerné à Sophie Martin
            </div>
          </div>

          <div className="hero__float-card">
            <div
              style={{
                fontSize: "0.82rem",
                color: "var(--text-muted)",
                marginBottom: 10,
              }}
            >
              Cette semaine
            </div>
            {["UX Design", "Node.js", "Marketing"].map((f, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 0",
                  borderBottom:
                    i < 2 ? "1px solid var(--border-light)" : "none",
                }}
              >
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                  {f}
                </span>
                <span
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  +{[12, 8, 15][i]} inscrits
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" style={{ background: "var(--bg-card)" }}>
        <div className="container">
          <div className="section-header section-header--center">
            <span className="section-eyebrow">Pourquoi nous choisir</span>
            <h2 className="section-title">
              Une expérience d'apprentissage
              <br />
              complète et professionnelle
            </h2>
          </div>
          <div className="grid-3">
            {FEATURES.map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-card__icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FORMATIONS */}
      <section className="section">
        <div className="container">
          <div className="section-header flex-between">
            <div>
              <span className="section-eyebrow">Catalogue</span>
              <h2 className="section-title">Formations populaires</h2>
            </div>
            <Link to="/formations" className="btn btn-outline">
              Tout voir →
            </Link>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="skeleton"
                  style={{ height: 360, borderRadius: "var(--radius-lg)" }}
                />
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {formations.map((f) => (
                <FormationCard key={f._id} formation={f} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section
        className="section"
        style={{
          background: "var(--primary)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 80% at 80% 50%, rgba(232,184,109,0.15) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />
        <div
          className="container"
          style={{ textAlign: "center", position: "relative", zIndex: 2 }}
        >
          <h2 style={{ color: "#fff", marginBottom: 16 }}>
            Prêt à transformer votre carrière ?
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,0.65)",
              marginBottom: 36,
              maxWidth: 520,
              margin: "0 auto 36px",
            }}
          >
            Rejoignez des milliers d'apprenants qui font déjà confiance à
            FormaPro pour leur développement professionnel.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <Link to="/register" className="btn btn-accent btn-lg">
              Commencer gratuitement
            </Link>
            <Link
              to="/formations"
              className="btn btn-lg"
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              Voir les formations
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="grid-4" style={{ gap: "48px" }}>
            <div style={{ gridColumn: "span 1" }}>
              <div className="footer__logo">
                Forma<span>Pro</span>
              </div>
              <p className="footer__desc">
                La plateforme de formation professionnelle qui vous aide à
                atteindre vos objectifs.
              </p>
            </div>
            {[
              {
                title: "Formations",
                links: [
                  ["Développement", "/formations"],
                  ["Design", "/formations"],
                  ["Marketing", "/formations"],
                  ["Business", "/formations"],
                ],
              },
              {
                title: "Plateforme",
                links: [
                  ["À propos", "/"],
                  ["Comment ça marche", "/"],
                  ["Devenir formateur", "/register"],
                  ["Blog", "/"],
                ],
              },
              {
                title: "Support",
                links: [
                  ["Centre d'aide", "/"],
                  ["Contact", "/"],
                  ["Politique de confidentialité", "/"],
                  ["CGU", "/"],
                ],
              },
            ].map((col, i) => (
              <div key={i}>
                <div className="footer__heading">{col.title}</div>
                <ul className="footer__links">
                  {col.links.map(([label, href], j) => (
                    <li key={j}>
                      <a href={href}>{label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer__bottom">
            <span>© 2024 FormaPro. Tous droits réservés.</span>
            <span>Paiements sécurisés par Stripe 🔒</span>
          </div>
        </div>
      </footer>
    </>
  );
}
