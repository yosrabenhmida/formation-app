import React, { useState, useEffect } from "react";
import { API } from "../context/AuthContext";
import { useAuth } from "../context/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const MONTHS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Jun",
  "Jul",
  "Aoû",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];
const COLORS = ["#1a1a2e", "#0f7b6c", "#e8b86d", "#e05c5c", "#7c3aed"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [userSearch, setUserSearch] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    API.get("/admin/stats")
      .then((r) => {
        setStats(r.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === "utilisateurs") fetchUsers();
  }, [activeTab, userSearch, userRole, userPage]);

  const fetchUsers = async () => {
    const params = new URLSearchParams({ page: userPage, limit: 10 });
    if (userSearch) params.set("search", userSearch);
    if (userRole) params.set("role", userRole);
    const { data } = await API.get(`/admin/users?${params}`);
    setUsers(data.users);
    setTotalUsers(data.total);
    setTotalPages(data.pages);
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    await API.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const handleToggleActive = async (user) => {
    await API.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
    fetchUsers();
  };

  const chartData =
    stats?.inscriptionsParMois?.map((item) => ({
      name: MONTHS[item._id.month - 1],
      inscriptions: item.count,
      revenu: item.revenu,
    })) || [];

  const pieData =
    stats?.usersParRole?.map((r) => ({
      name: r._id,
      value: r.count,
    })) || [];

  if (loading)
    return (
      <div className="loading-center" style={{ minHeight: "100vh" }}>
        <div className="spinner" />
      </div>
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
          <div
            className="avatar avatar--lg"
            style={{
              margin: "0 auto 12px",
              background:
                "linear-gradient(135deg, var(--accent), var(--accent-dark))",
            }}
          >
            {user?.nom?.[0]?.toUpperCase()}
          </div>
          <div style={{ color: "#fff", fontWeight: 600 }}>{user?.nom}</div>
          <span className="badge badge--coral" style={{ marginTop: 6 }}>
            Administrateur
          </span>
        </div>
        <div className="sidebar__section-title">Tableau de bord</div>
        {[
          ["overview", "🏠", "Vue d'ensemble"],
          ["statistiques", "📊", "Statistiques"],
          ["utilisateurs", "👥", "Utilisateurs"],
          ["formations", "📚", "Formations"],
        ].map(([tab, icon, label]) => (
          <div
            key={tab}
            className={`sidebar__item${activeTab === tab ? " active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            <span className="icon">{icon}</span> {label}
          </div>
        ))}
      </aside>

      <main className="dashboard-content">
        <div style={{ marginBottom: 36 }}>
          <h2>Administration</h2>
          <p style={{ color: "var(--text-muted)", marginTop: 4 }}>
            Vue complète de la plateforme FormaPro
          </p>
        </div>

        {/* Overview */}
        {activeTab === "overview" && stats && (
          <>
            <div className="grid-4" style={{ marginBottom: 36 }}>
              <div className="stat-card stat-card--primary">
                <div className="stat-card__icon">👥</div>
                <div className="stat-card__value">{stats.totalUsers}</div>
                <div className="stat-card__label">Utilisateurs</div>
                <div className="stat-card__delta stat-card__delta--up">
                  ↑ +{stats.newUsersWeek} cette semaine
                </div>
              </div>
              <div className="stat-card stat-card--teal">
                <div className="stat-card__icon">📚</div>
                <div className="stat-card__value">{stats.totalFormations}</div>
                <div className="stat-card__label">Formations</div>
              </div>
              <div className="stat-card stat-card--accent">
                <div className="stat-card__icon">🎓</div>
                <div className="stat-card__value">
                  {stats.totalInscriptions}
                </div>
                <div className="stat-card__label">Inscriptions</div>
              </div>
              <div className="stat-card stat-card--coral">
                <div className="stat-card__icon">💰</div>
                <div className="stat-card__value">
                  {stats.totalRevenu?.toLocaleString("fr-FR")}DT
                </div>
                <div className="stat-card__label">Revenu total</div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr",
                gap: 28,
                marginBottom: 28,
              }}
            >
              {/* Bar chart */}
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-light)",
                  borderRadius: "var(--radius-lg)",
                  padding: "28px",
                }}
              >
                <h4 style={{ marginBottom: 24 }}>
                  Inscriptions & Revenus (6 mois)
                </h4>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData} barGap={6}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border-light)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        background: "var(--bg-card)",
                        boxShadow: "var(--shadow-md)",
                        fontSize: 13,
                      }}
                    />
                    <Bar
                      dataKey="inscriptions"
                      fill="#1a1a2e"
                      radius={[6, 6, 0, 0]}
                      name="Inscriptions"
                    />
                    <Bar
                      dataKey="revenu"
                      fill="#e8b86d"
                      radius={[6, 6, 0, 0]}
                      name="Revenu (DT)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie chart */}
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-light)",
                  borderRadius: "var(--radius-lg)",
                  padding: "28px",
                }}
              >
                <h4 style={{ marginBottom: 24 }}>Répartition des rôles</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend
                      formatter={(val) => (
                        <span
                          style={{
                            fontSize: 12,
                            color: "var(--text-secondary)",
                          }}
                        >
                          {val}
                        </span>
                      )}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        fontSize: 13,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top formations */}
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-lg)",
                padding: "28px",
              }}
            >
              <h4 style={{ marginBottom: 20 }}>🏆 Top formations</h4>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {(stats.topFormations || []).map((f, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", alignItems: "center", gap: 16 }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        background: i === 0 ? "var(--accent)" : "var(--bg)",
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        color: i === 0 ? "var(--primary)" : "var(--text-muted)",
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: "0.9rem",
                          color: "var(--text-primary)",
                          marginBottom: 4,
                        }}
                      >
                        {f.titre}
                      </div>
                      <div
                        style={{
                          height: 5,
                          background: "var(--border-light)",
                          borderRadius: 3,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            background:
                              i === 0 ? "var(--accent)" : "var(--teal)",
                            width: `${Math.min((f.inscriptions / (stats.totalInscriptions || 1)) * 100 * 3, 100)}%`,
                            borderRadius: 3,
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: "0.9rem",
                          color: "var(--primary)",
                        }}
                      >
                        {f.inscriptions} inscrits
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        par {f.formateur}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Statistics tab */}
        {activeTab === "statistiques" && stats && (
          <div>
            <h3 style={{ marginBottom: 24 }}>Statistiques détaillées</h3>
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-lg)",
                padding: "28px",
                marginBottom: 28,
              }}
            >
              <h4 style={{ marginBottom: 24 }}>Évolution des inscriptions</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-light)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid var(--border)",
                      background: "var(--bg-card)",
                      fontSize: 13,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="inscriptions"
                    stroke="#1a1a2e"
                    strokeWidth={2.5}
                    dot={{ fill: "#1a1a2e", r: 4 }}
                    name="Inscriptions"
                  />
                  <Line
                    type="monotone"
                    dataKey="revenu"
                    stroke="#e8b86d"
                    strokeWidth={2.5}
                    dot={{ fill: "#e8b86d", r: 4 }}
                    name="Revenu (DT)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Users tab */}
        {activeTab === "utilisateurs" && (
          <div>
            <div className="flex-between" style={{ marginBottom: 24 }}>
              <h3>Gestion des utilisateurs</h3>
              <div style={{ display: "flex", gap: 12 }}>
                <input
                  className="form-input"
                  style={{ width: 220 }}
                  placeholder="Rechercher..."
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setUserPage(1);
                  }}
                />
                <select
                  className="form-select"
                  style={{ width: 150 }}
                  value={userRole}
                  onChange={(e) => {
                    setUserRole(e.target.value);
                    setUserPage(1);
                  }}
                >
                  <option value="">Tous les rôles</option>
                  <option value="etudiant">Étudiant</option>
                  <option value="formateur">Formateur</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Utilisateur</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Inscrit le</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                          }}
                        >
                          <div className="avatar avatar--sm">
                            {u.nom?.[0]?.toUpperCase()}
                          </div>
                          <span
                            style={{
                              fontWeight: 600,
                              color: "var(--text-primary)",
                              fontSize: "0.9rem",
                            }}
                          >
                            {u.nom}
                          </span>
                        </div>
                      </td>
                      <td style={{ fontSize: "0.85rem" }}>{u.email}</td>
                      <td>
                        <span
                          className={`badge badge--${u.role === "admin" ? "coral" : u.role === "formateur" ? "accent" : "teal"}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge badge--${u.isActive ? "teal" : "gray"}`}
                        >
                          {u.isActive ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td style={{ fontSize: "0.82rem" }}>
                        {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => handleToggleActive(u)}
                          >
                            {u.isActive ? "Désactiver" : "Activer"}
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteUser(u._id)}
                          >
                            Sup.
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 20,
                fontSize: "0.85rem",
                color: "var(--text-muted)",
              }}
            >
              <span>
                {totalUsers} utilisateur{totalUsers > 1 ? "s" : ""} au total
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn btn-sm btn-outline"
                  disabled={userPage === 1}
                  onClick={() => setUserPage((p) => p - 1)}
                >
                  ←
                </button>
                <span
                  style={{
                    padding: "6px 12px",
                    background: "var(--bg)",
                    borderRadius: 6,
                    fontSize: "0.85rem",
                  }}
                >
                  {userPage} / {totalPages}
                </span>
                <button
                  className="btn btn-sm btn-outline"
                  disabled={userPage === totalPages}
                  onClick={() => setUserPage((p) => p + 1)}
                >
                  →
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
