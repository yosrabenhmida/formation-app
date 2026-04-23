import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { PrivateRoute, NotFound } from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import EditFormation from "./pages/EditFormation";
import Home from "./pages/Home";
import Formations from "./pages/Formations";
import FormationDetail from "./pages/FormationDetail";
import { Login, Register } from "./pages/Auth";
import EtudiantDashboard from "./pages/EtudiantDashboard";
import FormateurDashboard from "./pages/FormateurDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import "./styles/global.css";
import FormationPlayer from "./pages/FormationPlayer";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/formations" element={<Formations />} />
          <Route
            path="/formations/:id/player"
            element={
              <PrivateRoute>
                <FormationPlayer />
              </PrivateRoute>
            }
          />
          <Route path="/formations/:id" element={<FormationDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/formations/edit/:id" element={<EditFormation />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute roles={["etudiant"]}>
                <EtudiantDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/formateur"
            element={
              <PrivateRoute roles={["formateur"]}>
                <FormateurDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <PrivateRoute roles={["admin"]}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfileRedirect />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function ProfileRedirect() {
  const { useAuth } = require("./context/AuthContext");
  const { user } = useAuth();
  const { Navigate } = require("react-router-dom");
  if (user?.role === "admin") return <Navigate to="/admin" />;
  if (user?.role === "formateur") return <Navigate to="/formateur" />;
  return <Navigate to="/dashboard" />;
}
