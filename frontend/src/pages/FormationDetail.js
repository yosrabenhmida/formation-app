import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { stripePromise } from "../utils/stripe";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "http://localhost:5000";

// ── Stripe Payment Form ──────────────────────────────────────
function PaymentForm({ formation, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await API.post("/payment/create-intent", {
        formationId: formation._id,
      });
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: user.nom, email: user.email },
        },
      });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      await API.post("/payment/confirm", {
        paymentIntentId: result.paymentIntent.id,
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de paiement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePay}>
      {error && (
        <div className="alert alert--error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Informations de carte</label>
        <div className="stripe-card-wrapper">
          <CardElement
            options={{
              hidePostalCode: true,
              style: {
                base: {
                  fontSize: "15px",
                  fontFamily: "DM Sans, sans-serif",
                  color: "#1a1a2e",
                  "::placeholder": { color: "#9090b0" },
                },
              },
            }}
          />
        </div>
      </div>
      <button
        className="btn btn-accent btn-full btn-lg"
        type="submit"
        disabled={!stripe || loading}
      >
        {loading ? "Traitement..." : `Payer ${formation.prix} DT`}
      </button>
      <div
        style={{
          textAlign: "center",
          marginTop: 12,
          fontSize: "0.8rem",
          color: "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        🔒 Paiement sécurisé par Stripe
      </div>
    </form>
  );
}

// ── Formation Detail ─────────────────────────────────────────
export default function FormationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formation, setFormation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [inscriptionId, setInscriptionId] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [success, setSuccess] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // Charge la formation
    API.get(`/formations/${id}`)
      .then((r) => {
        console.log("Formation data:", r.data);
        setFormation(r.data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
        setLoading(false);
      });

    // Vérifie si déjà inscrit
    if (user && id) {
      API.get(`/inscriptions/check/${id}`)
        .then(({ data }) => {
          setEnrolled(data.enrolled);
          if (data.inscription) setInscriptionId(data.inscription._id);
        })
        .catch((err) => {
          console.log("check error:", err.response?.status);
        });
    }
  }, [id, user]);

  const handleFreeEnroll = async () => {
    if (!user) return navigate("/login");
    try {
      await API.post("/payment/free-enroll", { formationId: id });
      setEnrolled(true);
      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || "Erreur");
    }
  };

  const handlePaySuccess = () => {
    setEnrolled(true);
    setSuccess(true);
    setShowPayment(false);
  };

  if (loading)
    return (
      <div className="loading-center">
        <div className="spinner" />
      </div>
    );

  if (notFound || !formation)
    return (
      <div className="container section">
        <div className="alert alert--error">
          Formation introuvable. Elle a peut-être été supprimée.
        </div>
        <Link
          to="/formations"
          className="btn btn-primary"
          style={{ marginTop: 16 }}
        >
          ← Retour au catalogue
        </Link>
      </div>
    );

  const {
    titre,
    description,
    formateur,
    prix,
    categorie,
    niveau,
    duree,
    contenus,
    image,
  } = formation;

  const imageUrl = image
    ? image.startsWith("/uploads")
      ? `${BASE_URL}${image}`
      : image
    : "";

  return (
    <>
      {/* Header */}
      <div className="page-header">
        <div className="container">
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 20,
              flexWrap: "wrap",
            }}
          >
            <span className="badge badge--accent">{categorie}</span>
            <span className="badge badge--teal">{niveau}</span>
            {duree > 0 && (
              <span className="badge badge--gray">⏱ {duree}h</span>
            )}
          </div>
          <h1 style={{ maxWidth: 700 }}>{titre}</h1>
          <p
            style={{
              color: "rgba(255,255,255,0.7)",
              marginTop: 16,
              maxWidth: 600,
              fontSize: "1.05rem",
            }}
          >
            {description}
          </p>
          {formateur && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginTop: 24,
              }}
            >
              <div className="avatar avatar--md">
                {formateur.nom?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ color: "#fff", fontWeight: 600 }}>
                  {formateur.nom}
                </div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.55)",
                    fontSize: "0.85rem",
                  }}
                >
                  {formateur.specialite}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 360px",
              gap: 40,
              alignItems: "start",
            }}
          >
            {/* Left */}
            <div>
              {success && (
                <div
                  className="alert alert--success"
                  style={{ marginBottom: 28 }}
                >
                  🎉 Inscription réussie ! Vous pouvez maintenant accéder à la
                  formation.
                </div>
              )}

              {/* Contenu list */}
              <div style={{ marginBottom: 40 }}>
                <h3 style={{ marginBottom: 20 }}>
                  Contenu de la formation
                  {contenus?.length > 0 && (
                    <span
                      style={{
                        marginLeft: 10,
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                        fontWeight: 400,
                      }}
                    >
                      ({contenus.length} leçon{contenus.length > 1 ? "s" : ""})
                    </span>
                  )}
                </h3>
                {contenus && contenus.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {contenus.map((c, i) => (
                      <div
                        key={c._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          padding: "16px 20px",
                          background:
                            enrolled || c.isGratuit
                              ? "var(--bg-card)"
                              : "var(--bg)",
                          border: "1px solid var(--border-light)",
                          borderRadius: "var(--radius-md)",
                          opacity: enrolled || c.isGratuit ? 1 : 0.7,
                        }}
                      >
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            background: "var(--primary)",
                            color: "#fff",
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: "0.92rem",
                              color: "var(--text-primary)",
                              marginBottom: 2,
                            }}
                          >
                            {c.titre}
                          </div>
                          <div
                            style={{
                              fontSize: "0.8rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            {c.type === "video"
                              ? "🎥 Vidéo"
                              : c.type === "pdf"
                                ? "📄 PDF"
                                : c.type === "doc"
                                  ? "📊 Document"
                                  : "📝 Texte"}
                            {c.duree ? ` · ${c.duree} min` : ""}
                          </div>
                        </div>
                        {c.isGratuit && (
                          <span className="badge badge--teal">Gratuit</span>
                        )}
                        {!enrolled && !c.isGratuit && (
                          <span
                            style={{
                              fontSize: "1rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            🔒
                          </span>
                        )}
                        {enrolled && (
                          <span
                            style={{ fontSize: "1rem", color: "var(--teal)" }}
                          >
                            ✓
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: "40px 20px" }}>
                    <div
                      className="empty-state__icon"
                      style={{ fontSize: "2rem" }}
                    >
                      📭
                    </div>
                    <p>Aucun contenu ajouté pour le moment.</p>
                  </div>
                )}
              </div>

              {/* Formateur bio */}
              {formateur?.bio && (
                <div>
                  <h3 style={{ marginBottom: 16 }}>À propos du formateur</h3>
                  <div
                    style={{
                      display: "flex",
                      gap: 20,
                      padding: "24px",
                      background: "var(--bg-card)",
                      border: "1px solid var(--border-light)",
                      borderRadius: "var(--radius-lg)",
                    }}
                  >
                    <div className="avatar avatar--lg">
                      {formateur.nom?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: "1.05rem",
                          marginBottom: 4,
                        }}
                      >
                        {formateur.nom}
                      </div>
                      <div
                        style={{
                          color: "var(--accent-dark)",
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          marginBottom: 10,
                        }}
                      >
                        {formateur.specialite}
                      </div>
                      <p style={{ fontSize: "0.9rem" }}>{formateur.bio}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: enrollment card */}
            <div
              style={{
                position: "sticky",
                top: "calc(var(--nav-height) + 24px)",
              }}
            >
              <div className="card">
                {/* Image ou gradient */}
                <div
                  style={{
                    height: 180,
                    background: imageUrl
                      ? "none"
                      : "linear-gradient(135deg, var(--primary), var(--teal))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "4rem",
                    opacity: 0.85,
                    overflow: "hidden",
                  }}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={titre}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    "📚"
                  )}
                </div>

                <div className="card__body">
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "2.4rem",
                      fontWeight: 700,
                      color: "var(--primary)",
                      marginBottom: 6,
                    }}
                  >
                    {prix === 0 ? (
                      <span style={{ color: "var(--teal)" }}>Gratuit</span>
                    ) : (
                      `${prix} DT`
                    )}
                  </div>

                  {enrolled ? (
                    <div>
                      <div
                        className="alert alert--success"
                        style={{ marginBottom: 16 }}
                      >
                        ✓ Vous êtes inscrit
                      </div>
                      <Link
                        to="/dashboard"
                        className="btn btn-primary btn-full"
                      >
                        Accéder au tableau de bord →
                      </Link>
                    </div>
                  ) : (
                    <>
                      {!showPayment ? (
                        <button
                          className="btn btn-accent btn-full btn-lg"
                          onClick={() => {
                            if (!user) {
                              navigate("/login");
                              return;
                            }
                            if (prix === 0) handleFreeEnroll();
                            else setShowPayment(true);
                          }}
                        >
                          {prix === 0
                            ? "S'inscrire gratuitement"
                            : "S'inscrire maintenant"}
                        </button>
                      ) : (
                        <Elements
                          stripe={stripePromise}
                          options={{ locale: "fr" }}
                        >
                          <PaymentForm
                            formation={formation}
                            onSuccess={handlePaySuccess}
                          />
                        </Elements>
                      )}
                      {showPayment && (
                        <button
                          className="btn btn-ghost btn-full"
                          style={{ marginTop: 8 }}
                          onClick={() => setShowPayment(false)}
                        >
                          Annuler
                        </button>
                      )}
                    </>
                  )}

                  <div
                    style={{
                      marginTop: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {[
                      ["⏱", `${duree || 0} heures de contenu`],
                      ["🎓", `Niveau ${niveau}`],
                      ["📁", `${contenus?.length || 0} leçon(s)`],
                      ["♾️", "Accès illimité"],
                    ].map(([icon, text]) => (
                      <div
                        key={text}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontSize: "0.88rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        <span>{icon}</span>
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
