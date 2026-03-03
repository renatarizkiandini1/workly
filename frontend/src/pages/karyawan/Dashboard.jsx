import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { X, Clock, CheckCircle, AlertTriangle, Eye, TrendingUp, Calendar, Target, Award, FileText, User } from "lucide-react";
import { dashboardService, tugasService } from "../../api/services";

const Dashboard = () => {
  const [overview, setOverview] = useState({
    tugasAktif: 0,
    tugasSelesai: 0,
    tugasBelum: 0,
    totalTugas: 0,
    rataRataSkor: 0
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openModal = (tugas) => {
    setSelectedTugas(tugas);
    setProgresInput(tugas.progres || 0);
    setCatatanInput(tugas.catatan_karyawan || "");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput("");
    setCatatanInput("");
  };

  const handleSubmitProgres = async () => {
    if (!selectedTugas) return;
    
    setIsSubmitting(true);
    try {
      await tugasService.updateProgress(selectedTugas.tugas_id, {
        progres: parseInt(progresInput),
        catatan_karyawan: catatanInput
      });
      
      alert("Progres berhasil diperbarui!");
      closeModal();
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating progress:', error);
      alert(error.response?.data?.message || "Gagal memperbarui progres");
    } finally {
      setIsSubmitting(false);
    }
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Rata-rata Skor</h3>
                    <p className="text-3xl font-bold">{overview.rataRataSkor || 0}</p>
                    <p className="text-sm opacity-75 mt-1">Penilaian mentor</p>
                  </div>
                  <Award size={40} className="opacity-80" />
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
                      <div key={tugas.tugas_id} className="border border-gray-200 rounded-2xl p-5 hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-white to-gray-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">{tugas.judul_tugas}</h3>
                            <p className="text-sm text-slate-600 mb-3 line-clamp-2">{tugas.deskripsi_tugas}</p>
                            <div className="space-y-2 text-sm text-slate-600">
                              <div className="flex items-center gap-2">
                                <Calendar size={14} className="text-blue-500" />
                                <span>Deadline: {new Date(tugas.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <User size={14} className="text-green-500" />
                                <span>Mentor: {tugas.mentor?.nama}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Target size={14} className="text-purple-500" />
                                <span>Progress: {tugas.progres}%</span>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                tugas.status === "Selesai" ? "text-green-700 bg-green-100" :
                                tugas.status === "Progres" ? "text-blue-700 bg-blue-100" :
                                tugas.status === "Revisi" ? "text-orange-700 bg-orange-100" :
                                "text-yellow-700 bg-yellow-100"
                              }`}>
                                {tugas.status}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                tugas.prioritas === "Tinggi" ? "text-red-700 bg-red-100" :
                                tugas.prioritas === "Normal" ? "text-blue-700 bg-blue-100" :
                                "text-gray-700 bg-gray-100"
                              }`}>
                                {tugas.prioritas}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => openModal(tugas)}
                            className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-lg"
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
                      <Line type="monotone" dataKey="penyelesaian" stroke="#10b981" strokeWidth={3} name="Tugas Selesai" />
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
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              {/* Header Modal */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-3xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-2xl font-bold">Detail Tugas</h3>
                    <p className="text-sm opacity-90 mt-1">Update progress dan catatan tugas</p>
                  </div>
                  <button 
                    onClick={closeModal} 
                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              
              {/* Content Modal */}
              <div className="p-6 space-y-6">
                {/* Informasi Tugas */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100">
                  <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                    <FileText className="text-blue-500" size={20} />
                    Informasi Tugas
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Judul Tugas</p>
                      <p className="font-semibold text-slate-800">{selectedTugas.judul_tugas}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Deskripsi</p>
                      <p className="text-slate-700">{selectedTugas.deskripsi_tugas}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Mentor</p>
                        <p className="font-medium text-slate-800">{selectedTugas.mentor?.nama}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Prioritas</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          selectedTugas.prioritas === "Tinggi" ? "text-red-700 bg-red-100" :
                          selectedTugas.prioritas === "Normal" ? "text-blue-700 bg-blue-100" :
                          "text-gray-700 bg-gray-100"
                        }`}>
                          {selectedTugas.prioritas}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Deadline</p>
                        <p className="font-medium text-slate-800">
                          {new Date(selectedTugas.deadline).toLocaleDateString('id-ID', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Status</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          selectedTugas.status === "Selesai" ? "text-green-700 bg-green-100" :
                          selectedTugas.status === "Progres" ? "text-blue-700 bg-blue-100" :
                          selectedTugas.status === "Revisi" ? "text-orange-700 bg-orange-100" :
                          "text-yellow-700 bg-yellow-100"
                        }`}>
                          {selectedTugas.status}
                        </span>
                      </div>
                    </div>
                    {selectedTugas.skor && (
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Skor</p>
                        <div className="flex items-center gap-2">
                          <Award className="text-yellow-500" size={20} />
                          <span className="text-2xl font-bold text-slate-800">{selectedTugas.skor}</span>
                          <span className="text-slate-600">/100</span>
                        </div>
                      </div>
                    )}
                    {selectedTugas.catatan_mentor && (
                      <div>
                        <p className="text-sm text-slate-600 mb-1">Catatan Mentor</p>
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <p className="text-slate-700 italic">"{selectedTugas.catatan_mentor}"</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Form Update Progress */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                    <Target className="text-green-500" size={20} />
                    Update Progress
                  </h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Progress Penyelesaian (%)
                    </label>
                    <div className="space-y-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={progresInput}
                        onChange={(e) => setProgresInput(e.target.value)}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">0%</span>
                        <span className="text-2xl font-bold text-blue-600">{progresInput}%</span>
                        <span className="text-sm text-slate-600">100%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-green-500 h-full transition-all duration-300"
                          style={{ width: `${progresInput}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Catatan Progress
                    </label>
                    <textarea
                      value={catatanInput}
                      onChange={(e) => setCatatanInput(e.target.value)}
                      placeholder="Tuliskan catatan progress, kendala, atau hasil yang sudah dicapai..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      rows="4"
                    />
                  </div>
                </div>
              </div>
              
              {/* Footer Modal */}
              <div className="sticky bottom-0 bg-gray-50 p-6 rounded-b-3xl border-t border-gray-200">
                <div className="flex gap-3">
                  <button
                    onClick={closeModal}
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 font-medium transition-all disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSubmitProgres}
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Menyimpan...
                      </span>
                    ) : (
                      'Simpan Progress'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;