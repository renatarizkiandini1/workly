import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/public/LandingPage";
import LoginPage from "./pages/public/LoginPage";
import AboutPage from "./pages/public/AboutPage";
import FeaturesPage from "./pages/public/FeaturesPage";
import DashboardMentor from "./pages/mentor/DashboardMentor";
import TugasKaryawan from "./pages/mentor/TugasKaryawan";
import Tugas from "./pages/mentor/Tugas";
import Tim from "./pages/mentor/Tim";
import TambahKaryawan from "./pages/mentor/TambahKaryawan";
import Profil from "./pages/mentor/Profil";
import Dashboard from "./pages/karyawan/Dashboard";
import TugasSaya from "./pages/karyawan/TugasSaya";
import RiwayatTugas from "./pages/karyawan/RiwayatTugas";
import ProfileSaya from "./pages/karyawan/ProfileSaya";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/dashboardmentor" element={<DashboardMentor />} />
        <Route path="/tugaskaryawan" element={<TugasKaryawan />} />
        <Route path="/tugas" element={<Tugas />} />
        <Route path="/tim" element={<Tim />} />
        <Route path="/tambah-karyawan" element={<TambahKaryawan />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/dashboardkaryawan" element={<Dashboard />} />
        <Route path="/tugassaya" element={<TugasSaya />} />
        <Route path="/riwayattugas" element={<RiwayatTugas />} />
        <Route path="/profilesaya" element={<ProfileSaya />} />
      </Routes>
    </Router>
  );
}

export default App;
