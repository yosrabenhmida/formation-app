import React, { useState, useEffect } from "react";

import { API } from "../context/AuthContext";
export default function CreateFormationModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    titre: "",
    description: "",
    prix: 0,
    categorie: "Développement",
    niveau: "débutant",
    duree: 0,
    image: "",
    isPublished: false,
    hasCertificat: false,
    contenus: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imgError, setImgError] = useState(false);

  // ── Contenu helpers ──────────────────────────────
  const addContenu = () =>
    setForm((f) => ({
      ...f,
      contenus: [
        ...f.contenus,
        { titre: "", type: "video", file: null, duree: 0, isGratuit: false },
      ],
    }));

  const removeContenu = (i) =>
    setForm((f) => ({
      ...f,
      contenus: f.contenus.filter((_, idx) => idx !== i),
    }));

  const updateContenu = (i, field, value) =>
    setForm((f) => {
      const updated = [...f.contenus];
      updated[i] = { ...updated[i], [field]: value };
      return { ...f, contenus: updated };
    });

  // ── Submit ───────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.titre.trim() || !form.description.trim()) {
      setError("Le titre et la description sont obligatoires.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("titre", form.titre);
      formData.append("description", form.description);
      formData.append("prix", form.prix);
      formData.append("categorie", form.categorie);
      formData.append("niveau", form.niveau);
      formData.append("duree", form.duree);
      formData.append("isPublished", form.isPublished);

      if (form.image) {
        formData.append("image", form.image); // ✅ file correct
      }

      const { data: formation } = await API.post("/formations", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      for (const c of form.contenus) {
        if (c.titre.trim()) {
          const fd = new FormData();
          fd.append("titre", c.titre);
          fd.append("type", c.type);
          fd.append("duree", c.duree);
          fd.append("isGratuit", c.isGratuit);
          if (c.file) fd.append("fichier", c.file); // ← le fichier
          await API.post(`/formations/${formation._id}/contenu`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        }
      }

      onCreated();
    } catch (err) {
      console.log(err.response?.data || err.message);
      setError(err.response?.data?.message || "Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal"
        style={{ maxWidth: 720, maxHeight: "90vh", overflowY: "auto" }}
      >
        <button className="modal__close" onClick={onClose}>
          ✕
        </button>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
            Créer une formation
          </h3>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.85rem",
              marginTop: 4,
            }}
          >
            Remplissez les informations pour publier votre formation.
          </p>
        </div>

        {error && (
          <div className="alert alert--error" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* ── SECTION 1 : Informations générales ── */}
          <SectionTitle num="1" label="Informations générales" />

          <div className="form-group">
            <label className="form-label">
              Titre <Required /> <CharCount val={form.titre} max={100} />
            </label>
            <input
              className="form-input"
              placeholder="Ex : Maîtrisez React en 30 jours"
              maxLength={100}
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Description <Required />{" "}
              <CharCount val={form.description} max={500} />
            </label>
            <textarea
              className="form-input"
              placeholder="Décrivez ce que les apprenants vont acquérir…"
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
                placeholder="0"
                value={form.duree}
                onChange={(e) =>
                  setForm({ ...form, duree: Number(e.target.value) })
                }
              />
            </div>
          </div>

          {/* ── SECTION 2 : Tarification ── */}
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
                placeholder="0"
                value={form.prix}
                onChange={(e) =>
                  setForm({ ...form, prix: Number(e.target.value) })
                }
                style={{ paddingLeft: 28 }}
              />
            </div>
          </div>

          {/* ── SECTION 3 : Image ── */}
          <SectionTitle num="3" label="Image de couverture" />

          {/* Preview */}
          <div
            style={{
              height: 140,
              borderRadius: "var(--radius-md)",
              border: "1px dashed var(--border-light)",
              background: "var(--bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 10,
              overflow: "hidden",
            }}
          >
            {form.image && !imgError ? (
              <img
                src={form.image}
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
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                setImgError(false);
                setForm({ ...form, image: e.target.files[0] });
              }}
            />
          </div>

          {/* ── SECTION 4 : Contenus ── */}
          <SectionTitle num="4" label="Contenu de la formation" />

          {form.contenus.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "var(--text-muted)",
                fontSize: "0.85rem",
                padding: "16px 0",
              }}
            >
              Aucun contenu ajouté
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {form.contenus.map((c, i) => (
                <div
                  key={i}
                  style={{
                    border: "1px solid var(--border-light)",
                    borderRadius: "var(--radius-md)",
                    padding: "14px 16px",
                    background: "var(--bg)",
                    position: "relative",
                  }}
                >
                  {/* DELETE */}
                  <button
                    type="button"
                    onClick={() => removeContenu(i)}
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      color: "var(--text-muted)",
                    }}
                  >
                    ✕
                  </button>

                  {/* TITLE */}
                  <input
                    className="form-input"
                    placeholder="Titre du contenu"
                    value={c.titre}
                    onChange={(e) => updateContenu(i, "titre", e.target.value)}
                    style={{ marginBottom: 10 }}
                  />

                  {/* TYPE */}
                  <select
                    className="form-select"
                    value={c.type}
                    onChange={(e) => updateContenu(i, "type", e.target.value)}
                    style={{ marginBottom: 10 }}
                  >
                    <option value="video">🎥 Vidéo</option>
                    <option value="pdf">📄 PDF</option>
                    <option value="doc">📊 Word / PPT</option>
                  </select>

                  {/* FILE UPLOAD (🔥 IMPORTANT) */}
                  <input
                    type="file"
                    accept={
                      c.type === "video"
                        ? "video/*"
                        : c.type === "pdf"
                          ? "application/pdf"
                          : ".doc,.docx,.ppt,.pptx"
                    }
                    onChange={(e) =>
                      updateContenu(i, "file", e.target.files[0])
                    }
                    style={{ marginBottom: 10 }}
                  />

                  {/* DURATION */}
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    placeholder="Durée (minutes)"
                    value={c.duree}
                    onChange={(e) =>
                      updateContenu(i, "duree", Number(e.target.value))
                    }
                    style={{ marginBottom: 10 }}
                  />

                  {/* FREE ACCESS */}
                  <label
                    style={{ display: "flex", gap: 8, alignItems: "center" }}
                  >
                    <input
                      type="checkbox"
                      checked={c.isGratuit}
                      onChange={(e) =>
                        updateContenu(i, "isGratuit", e.target.checked)
                      }
                    />
                    Accès gratuit
                  </label>
                </div>
              ))}
            </div>
          )}

          {/* ADD BUTTON */}
          <button
            type="button"
            onClick={addContenu}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: 12,
              border: "1px dashed var(--border-light)",
              borderRadius: "var(--radius-md)",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            + Ajouter vidéo / PDF / document
          </button>

          {/* ── SECTION 5 : Publication ── */}
          <SectionTitle num="5" label="Options de publication" />

          <div
            style={{
              border: "1px solid var(--border-light)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              marginBottom: 24,
            }}
          >
            <ToggleRow
              label="Publier immédiatement"
              sub="Rendre la formation visible dans le catalogue"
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

          {/* ── Actions ── */}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Création en cours…" : "Créer la formation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Small helpers ────────────────────────────────────

function SectionTitle({ num, label }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 14,
        marginTop: 4,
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
