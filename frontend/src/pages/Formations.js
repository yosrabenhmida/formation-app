import React, { useState, useEffect, useCallback } from "react";
import { API } from "../context/AuthContext";
import FormationCard from "../components/FormationCard";

const CATEGORIES = [
  "Tous",
  "Développement",
  "Design",
  "Marketing",
  "Business",
  "Data",
  "Mobile",
];
const NIVEAUX = ["Tous", "débutant", "intermédiaire", "avancé"];

export default function Formations() {
  const [formations, setFormations] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("");
  const [niveau, setNiveau] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const fetchFormations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.set("search", search);
      if (categorie) params.set("categorie", categorie);
      if (niveau) params.set("niveau", niveau);
      const { data } = await API.get(`/formations?${params}`);
      setFormations(data.formations);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, categorie, niveau]);

  useEffect(() => {
    fetchFormations();
  }, [fetchFormations]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleCategorie = (cat) => {
    setCategorie(cat === "Tous" ? "" : cat);
    setPage(1);
  };

  const handleNiveau = (n) => {
    setNiveau(n === "Tous" ? "" : n);
    setPage(1);
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1>Nos Formations</h1>
          <p
            style={{
              color: "rgba(255,255,255,0.65)",
              marginTop: 12,
              fontSize: "1.1rem",
            }}
          >
            {total} formation{total > 1 ? "s" : ""} disponible
            {total > 1 ? "s" : ""}
          </p>
          <form
            onSubmit={handleSearch}
            style={{ marginTop: 28, display: "flex", gap: 12, maxWidth: 500 }}
          >
            <input
              className="form-input"
              style={{ flex: 1 }}
              type="text"
              placeholder="Rechercher une formation..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button className="btn btn-accent" type="submit">
              Rechercher
            </button>
          </form>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {/* Filters */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ marginBottom: 16 }}>
              <span
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                  marginBottom: 10,
                  display: "block",
                }}
              >
                Catégorie
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    className={`badge ${(cat === "Tous" && !categorie) || cat === categorie ? "badge--primary" : "badge--gray"}`}
                    onClick={() => handleCategorie(cat)}
                    style={{
                      padding: "6px 16px",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: 500,
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                  marginBottom: 10,
                  display: "block",
                }}
              >
                Niveau
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {NIVEAUX.map((n) => (
                  <button
                    key={n}
                    className={`badge ${(n === "Tous" && !niveau) || n === niveau ? "badge--teal" : "badge--gray"}`}
                    onClick={() => handleNiveau(n)}
                    style={{
                      padding: "6px 16px",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: 500,
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="skeleton"
                  style={{ height: 380, borderRadius: "var(--radius-lg)" }}
                />
              ))}
            </div>
          ) : formations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">🔍</div>
              <h3>Aucune formation trouvée</h3>
              <p>Essayez d'autres mots-clés ou filtres.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSearch("");
                  setSearchInput("");
                  setCategorie("");
                  setNiveau("");
                }}
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {formations.map((f) => (
                <FormationCard key={f._id} formation={f} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 8,
                marginTop: 48,
              }}
            >
              <button
                className="btn btn-outline btn-sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Précédent
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === page ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="btn btn-outline btn-sm"
                disabled={page === pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Suivant →
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
