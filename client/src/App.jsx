import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import PetDetail from "./pages/PetDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Favourites from "./pages/Favourites.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import ShelterDashboard from "./pages/ShelterDashboard.jsx";
import ManagePets from "./pages/ManagePets.jsx";
import PetForm from "./pages/PetForm.jsx";
import ShelterApplications from "./pages/ShelterApplications.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pets/:id" element={<PetDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/favourites" element={<ProtectedRoute roles={["adopter"]}><Favourites /></ProtectedRoute>} />
          <Route path="/my-applications" element={<ProtectedRoute roles={["adopter"]}><MyApplications /></ProtectedRoute>} />

          <Route path="/shelter" element={<ProtectedRoute roles={["shelter"]}><ShelterDashboard /></ProtectedRoute>} />
          <Route path="/shelter/pets" element={<ProtectedRoute roles={["shelter"]}><ManagePets /></ProtectedRoute>} />
          <Route path="/shelter/pets/new" element={<ProtectedRoute roles={["shelter"]}><PetForm /></ProtectedRoute>} />
          <Route path="/shelter/pets/:id/edit" element={<ProtectedRoute roles={["shelter"]}><PetForm /></ProtectedRoute>} />
          <Route path="/shelter/applications" element={<ProtectedRoute roles={["shelter"]}><ShelterApplications /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminPanel /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
