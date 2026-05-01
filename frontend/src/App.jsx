import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/public/LandingPage";
import LoginPage from "./pages/public/LoginPage";
import AboutPage from "./pages/public/AboutPage";
import FeaturesPage from "./pages/public/FeaturesPage";
import DashboardMentor from "./pages/mentor/DashboardMentor";
import TugasKaryawan from "./pages/mentor/TugasKaryawan";
import Tugas from "./pages/mentor/Tugas";
import Tim from "./pages/mentor/Tim";
import TambahKaryawan from "./pages/mentor/TambahKaryawan";
import EditKaryawan from "./pages/mentor/EditKaryawan";
import Profil from "./pages/mentor/Profil";
import Dashboard from "./pages/karyawan/Dashboard";
import TugasSaya from "./pages/karyawan/TugasSaya";
import RiwayatTugas from "./pages/karyawan/RiwayatTugas";
import ProfileSaya from "./pages/karyawan/ProfileSaya";

const getToken = () => sessionStorage.getItem('token') || localStorage.getItem('token');
const getUser  = () => {
  const u = sessionStorage.getItem('user') || localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
};

const ProtectedRoute = ({ element, role }) => {
  const token = getToken();
  const user  = getUser();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'Mentor' ? '/dashboardmentor' : '/dashboardkaryawan'} replace />;
  }
  return element;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />

        {/* Mentor routes */}
        <Route path="/dashboardmentor"    element={<ProtectedRoute role="Mentor" element={<DashboardMentor />} />} />
        <Route path="/tugaskaryawan"      element={<ProtectedRoute role="Mentor" element={<TugasKaryawan />} />} />
        <Route path="/tugas"              element={<ProtectedRoute role="Mentor" element={<Tugas />} />} />
        <Route path="/tim"                element={<ProtectedRoute role="Mentor" element={<Tim />} />} />
        <Route path="/tambah-karyawan"    element={<ProtectedRoute role="Mentor" element={<TambahKaryawan />} />} />
        <Route path="/edit-karyawan/:id"  element={<ProtectedRoute role="Mentor" element={<EditKaryawan />} />} />
        <Route path="/profil"             element={<ProtectedRoute role="Mentor" element={<Profil />} />} />

        {/* Karyawan routes */}
        <Route path="/dashboardkaryawan"  element={<ProtectedRoute role="Karyawan" element={<Dashboard />} />} />
        <Route path="/tugassaya"          element={<ProtectedRoute role="Karyawan" element={<TugasSaya />} />} />
        <Route path="/riwayattugas"       element={<ProtectedRoute role="Karyawan" element={<RiwayatTugas />} />} />
        <Route path="/profilesaya"        element={<ProtectedRoute role="Karyawan" element={<ProfileSaya />} />} />
      </Routes>
    </Router>
  );
}

export default App;
