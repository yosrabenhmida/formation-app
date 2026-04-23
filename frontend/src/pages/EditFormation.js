import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";

export default function EditFormation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState("");

  useEffect(() => {
    API.get(`/formations/${id}`)
      .then(({ data }) => {
        // Vérifie que le formateur est bien le propriétaire
        const formateurId =
          typeof data.formateur === "object"
            ? data.formateur._id
            : data.formateur;
        if (formateurId !== user?._id && user?.role !== "admin") {
          navigate("/formateur");
          return;
        }
        setForm({
          titre: data.titre || "",
          description: data.description || "",
          prix: data.prix ?? 0,
          categorie: data.categorie || "Développement",
          niveau: data.niveau || "débutant",
          duree: data.duree || 0,
          image: data.image || "",
          isPublished: data.isPublished || false,
          hasCertificat: data.hasCertificat || false,
        });
        setLoading(false);
      })
      .catch(() => {
        setError("Formation introuvable ou accès refusé.");
        setLoading(false);
      });
  }, [id, user, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNewImageFile(file);
    setNewImagePreview(URL.createObjectURL(file));
    setImgError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titre.trim() || !form.description.trim()) {
      setError("Le titre et la description sont obligatoires.");
      return;
    }
    setSaving(true);
    setError("");

    try {
      if (newImageFile) {
        // Upload avec multipart si nouvelle image
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.set("image", newImageFile);
        await API.put(`/formations/${id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // Mise à jour JSON simple
        await API.put(`/formations/${id}`, form);
      }

      setSuccess(true);
      setTimeout(() => navigate("/formateur"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="loading-center" style={{ minHeight: "60vh" }}>
        <div className="spinner" />
      </div>
    );

  if (!form)
    return (
      <div className="container section">
        <div className="alert alert--error">{error || "Erreur"}</div>
      </div>
    );

  const imageToShow =
    newImagePreview ||
    (form.image && !imgError
      ? form.image.startsWith("/uploads")
        ? `http://localhost:5000${form.image}`
        : form.image
      : "");

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => navigate("/formateur")}
            style={{ marginBottom: 16 }}
          >
            ← Retour
          </button>
          <h2>Modifier la formation</h2>
          <p style={{ color: "var(--text-muted)", marginTop: 4 }}>
            Les modifications seront appliquées immédiatement.
          </p>
        </div>

        {error && (
          <div className="alert alert--error" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert--success" style={{ marginBottom: 20 }}>
            ✓ Formation mise à jour ! Redirection…
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* ── SECTION 1 ── */}
          <SectionTitle num="1" label="Informations générales" />

          <div className="form-group">
            <label className="form-label">
              Titre <Required />
              <CharCount val={form.titre} max={100} />
            </label>
            <input
              className="form-input"
              maxLength={100}
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Description <Required />
              <CharCount val={form.description} max={500} />
            </label>
            <textarea
              className="form-input"
              maxLength={500}
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
              style={{ resize: "vertical" }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Catégorie</label>
              <select
                className="form-select"
                value={form.categorie}
                onChange={(e) =>
                  setForm({ ...form, categorie: e.target.value })
                }
              >
                {[
                  "Développement",
                  "Design",
                  "Marketing",
                  "Business",
                  "Data",
                  "Mobile",
                  "Général",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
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
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Durée (heures)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                value={form.duree}
                onChange={(e) =>
                  setForm({ ...form, duree: Number(e.target.value) })
                }
              />
            </div>
          </div>

          {/* ── SECTION 2 ── */}
          <SectionTitle num="2" label="Tarification" />

          <div className="form-group">
            <label className="form-label">
              Prix (DT)
              {form.prix === 0 && (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: "0.75rem",
                    padding: "2px 10px",
                    borderRadius: 20,
                    background: "var(--bg)",
                    border: "1px solid var(--border-light)",
                    color: "var(--text-muted)",
                  }}
                >
                  Gratuit
                </span>
              )}
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                  pointerEvents: "none",
                }}
              >
                DT
              </span>
              <input
                className="form-input"
                type="number"
                min={0}
                step={1}
                value={form.prix}
                onChange={(e) =>
                  setForm({ ...form, prix: Number(e.target.value) })
                }
                style={{ paddingLeft: 36 }}
              />
            </div>
          </div>

          {/* ── SECTION 3 ── */}
          <SectionTitle num="3" label="Image de couverture" />

          <div
            style={{
              height: 150,
              borderRadius: "var(--radius-md)",
              border: "1px dashed var(--border-light)",
              background: "var(--bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
              overflow: "hidden",
            }}
          >
            {imageToShow ? (
              <img
                src={imageToShow}
                alt="aperçu"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={() => setImgError(true)}
              />
            ) : (
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                Aperçu de l'image
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Changer l'image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="form-input"
              style={{ padding: "6px 10px" }}
            />
          </div>

          {/* ── SECTION 4 ── */}
          <SectionTitle num="4" label="Options de publication" />

          <div
            style={{
              border: "1px solid var(--border-light)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              marginBottom: 28,
            }}
          >
            <ToggleRow
              label="Formation publiée"
              sub="Visible dans le catalogue"
              checked={form.isPublished}
              onChange={(v) => setForm({ ...form, isPublished: v })}
            />
            <ToggleRow
              label="Certificat à la fin"
              sub="Délivrer un certificat aux apprenants qui terminent"
              checked={form.hasCertificat}
              onChange={(v) => setForm({ ...form, hasCertificat: v })}
              bordered
            />
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/formateur")}
              disabled={saving}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Sauvegarde…" : "Enregistrer les modifications"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────

function SectionTitle({ num, label }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 14,
        marginTop: 8,
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: "var(--bg)",
          border: "1px solid var(--border-light)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.72rem",
          fontWeight: 700,
          color: "var(--text-muted)",
          flexShrink: 0,
        }}
      >
        {num}
      </div>
      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
        }}
      >
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: "var(--border-light)" }} />
    </div>
  );
}

function Required() {
  return <span style={{ color: "#D85A30", marginLeft: 2 }}>*</span>;
}

function CharCount({ val, max }) {
  return (
    <span
      style={{
        float: "right",
        fontSize: "0.75rem",
        color: "var(--text-muted)",
        fontWeight: 400,
      }}
    >
      {val.length}/{max}
    </span>
  );
}

function ToggleRow({ label, sub, checked, onChange, bordered }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
        borderTop: bordered ? "1px solid var(--border-light)" : "none",
      }}
    >
      <div>
        <div
          style={{
            fontSize: "0.9rem",
            fontWeight: 600,
            color: "var(--text-primary)",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            marginTop: 2,
          }}
        >
          {sub}
        </div>
      </div>
      <label
        style={{
          position: "relative",
          width: 38,
          height: 22,
          flexShrink: 0,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          style={{ opacity: 0, width: 0, height: 0 }}
        />
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 22,
            background: checked
              ? "var(--teal, #1D9E75)"
              : "var(--border-light)",
            transition: "background 0.2s",
          }}
        />
        <span
          style={{
            position: "absolute",
            width: 16,
            height: 16,
            top: 3,
            left: checked ? 19 : 3,
            background: "#fff",
            borderRadius: "50%",
            transition: "left 0.2s",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          }}
        />
      </label>
    </div>
  );
}
