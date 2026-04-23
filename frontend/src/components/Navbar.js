import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin, isFormateur } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dropRef = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target))
        setDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isActive = (path) => (location.pathname === path ? "active" : "");

  const handleLogout = () => {
    logout();
    navigate("/");
    setDropdown(false);
  };

  const initials =
    user?.nom
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const dashboardPath = isAdmin
    ? "/admin"
    : isFormateur
      ? "/formateur"
      : "/dashboard";

  return (
    <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">
          Forma<span>Pro</span>
        </Link>

        <ul className="navbar__links">
          <li>
            <Link to="/" className={isActive("/")}>
              Accueil
            </Link>
          </li>
          <li>
            <Link to="/formations" className={isActive("/formations")}>
              Formations
            </Link>
          </li>
          {user && (
            <li>
              <Link to={dashboardPath} className={isActive(dashboardPath)}>
                Dashboard
              </Link>
            </li>
          )}
        </ul>

        <div className="navbar__actions">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-accent btn-sm">
                S'inscrire
              </Link>
            </>
          ) : (
            <div style={{ position: "relative" }} ref={dropRef}>
              <div
                className="navbar__avatar"
                onClick={() => setDropdown(!dropdown)}
              >
                {initials}
              </div>
              {dropdown && (
                <div className="navbar__dropdown">
                  <div
                    style={{
                      padding: "14px 18px",
                      borderBottom: "1px solid var(--border-light)",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: "var(--text-primary)",
                      }}
                    >
                      {user.nom}
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {user.email}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <span
                        className={`badge badge--${user.role === "admin" ? "coral" : user.role === "formateur" ? "accent" : "teal"}`}
                      >
                        {user.role}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={dashboardPath}
                    className="navbar__dropdown-item"
                    onClick={() => setDropdown(false)}
                  >
                    <span>📊</span> Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="navbar__dropdown-item"
                    onClick={() => setDropdown(false)}
                  >
                    <span>👤</span> Mon profil
                  </Link>
                  <div
                    className="navbar__dropdown-item navbar__dropdown-item--danger"
                    onClick={handleLogout}
                  >
                    <span>🚪</span> Déconnexion
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
