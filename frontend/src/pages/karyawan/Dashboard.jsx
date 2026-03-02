// Dashboard.jsx (Halaman Dashboard Karyawan)
import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { X, Clock, CheckCircle, AlertTriangle, Eye, TrendingUp, Calendar, Target } from "lucide-react";
import { dashboardService } from "../../api/services";

const Dashboard = () => {
  const [overview, setOverview] = useState({
    tugasAktif: 0,
    tugasSelesai: 0,
    tugasBelum: 0,
  });
  const [tugasTerbaru, setTugasTerbaru] = useState([]);
  const [dataGrafik, setDataGrafik] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getData();
      setOverview(response.data.overview);
      setTugasTerbaru(response.data.tugasTerbaru);
      setDataGrafik(response.data.dataGrafik);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [progresInput, setProgresInput] = useState("");
  const [catatanInput, setCatatanInput] = useState("");
  const [fileInput, setFileInput] = useState(null);

  const openModal = (tugas) => {
    setSelectedTugas(tugas);
    setProgresInput(tugas.progres || "");
    setCatatanInput(tugas.catatan || "");
    setFileInput(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput("");
    setCatatanInput("");
    setFileInput(null);
  };

  const handleSubmitProgres = () => {
    // Simulasi update progres (di sini Anda bisa menambahkan logika API ke Laravel)
    const updatedTugas = tugasTerbaru.map(t =>
      t.id === selectedTugas.id
        ? { ...t, progres: parseInt(progresInput), catatan: catatanInput, lampiran: fileInput ? fileInput.name : t.lampiran }
        : t
    );
    setTugasTerbaru(updatedTugas);
    alert("Progres berhasil diperbarui!");
    closeModal();
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Dashboard Karyawan</h1>

        {/* Overview Tugas */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
            <span className="ml-3 text-slate-600">Memuat data dashboard...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Tugas Aktif</h3>
                    <p className="text-3xl font-bold">{overview.tugasAktif}</p>
                    <p className="text-sm opacity-75 mt-1">Sedang dikerjakan</p>
                  </div>
                  <Clock size={40} className="opacity-80" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Tugas Selesai</h3>
                    <p className="text-3xl font-bold">{overview.tugasSelesai}</p>
                    <p className="text-sm opacity-75 mt-1">Berhasil diselesaikan</p>
                  </div>
                  <CheckCircle size={40} className="opacity-80" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Tugas Belum</h3>
                    <p className="text-3xl font-bold">{overview.tugasBelum}</p>
                    <p className="text-sm opacity-75 mt-1">Menunggu dikerjakan</p>
                  </div>
                  <AlertTriangle size={40} className="opacity-80" />
                </div>
              </div>
            </div>

            {/* Grid Layout untuk Tugas dan Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Daftar Tugas Terbaru */}
              <div className="bg-white rounded-3xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <Target className="text-blue-500" size={28} />
                  <h2 className="text-2xl font-semibold text-slate-800">Tugas Terbaru</h2>
                </div>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {tugasTerbaru.length > 0 ? (
                    tugasTerbaru.map((tugas) => (
                      <div key={tugas.tugas_id} className="border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all duration-300">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-medium text-slate-800 mb-2">{tugas.judul_tugas}</h3>
                            <div className="space-y-1 text-sm text-slate-600">
                              <div className="flex items-center gap-2">
                                <Calendar size={14} />
                                <span>Deadline: {new Date(tugas.deadline).toLocaleDateString('id-ID')}</span>
                              </div>
                              <p>Mentor: {tugas.mentor?.nama}</p>
                            </div>
                            <div className="mt-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                tugas.status === "Selesai" ? "text-green-700 bg-green-100" :
                                tugas.status === "Progres" ? "text-blue-700 bg-blue-100" :
                                "text-yellow-700 bg-yellow-100"
                              }`}>
                                {tugas.status}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => openModal(tugas)}
                            className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-md"
                          >
                            <Eye size={16} />
                            Detail
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Target className="text-gray-400" size={32} />
                      </div>
                      <p className="text-slate-600">Belum ada tugas</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Grafik Analitik */}
              <div className="bg-white rounded-3xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <TrendingUp className="text-green-500" size={28} />
                  <h2 className="text-2xl font-semibold text-slate-800">Analitik Penyelesaian</h2>
                </div>
                <p className="text-slate-600 mb-6">Grafik progres penyelesaian tugas bulanan</p>
                {dataGrafik.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dataGrafik} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <XAxis 
                        dataKey="bulan" 
                        tick={{ fontSize: 12, fill: '#64748b' }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="selesai" stroke="#10b981" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <p className="text-slate-500">Tidak ada data grafik</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Modal Detail Tugas */}
        {showModal && selectedTugas && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Update Progres</h3>
                <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Progres (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={progresInput}
                    onChange={(e) => setProgresInput(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Catatan</label>
                  <textarea
                    value={catatanInput}
                    onChange={(e) => setCatatanInput(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Lampiran</label>
                  <input
                    type="file"
                    onChange={(e) => setFileInput(e.target.files[0])}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleSubmitProgres}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;