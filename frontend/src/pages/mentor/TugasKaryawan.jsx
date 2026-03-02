// TugasKaryawan.jsx (Diperbarui dengan Alur Approve, Request Revision, dan Minta Ulang Tugas)
import React, { useState, useEffect } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, CheckCircle, RotateCcw, Eye, Star, AlertTriangle } from "lucide-react";
import { tugasService } from "../../api/services";

const TugasKaryawan = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTugas();
  }, []);

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tugas:', error);
    } finally {
      setLoading(false);
    }
  };

  const [filter, setFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [reviewData, setReviewData] = useState({
    catatan_mentor: '',
    skor: '',
    status: 'Selesai'
  });

  // Filter tugas berdasarkan status
  let filteredTasks = filter === "Semua" ? tasks : tasks.filter(task => task.status === filter);

  // Sort berdasarkan kriteria yang dipilih
  if (sortBy) {
    filteredTasks = [...filteredTasks].sort((a, b) => {
      switch (sortBy) {
        case 'judul':
          return a.judul_tugas.localeCompare(b.judul_tugas);
        case 'karyawan':
          return (a.karyawan?.nama || '').localeCompare(b.karyawan?.nama || '');
        case 'prioritas': {
          const priorityOrder = { 'Tinggi': 3, 'Normal': 2, 'Rendah': 1 };
          return priorityOrder[b.prioritas] - priorityOrder[a.prioritas];
        }
        case 'deadline':
          return new Date(a.deadline) - new Date(b.deadline);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'created':
          return new Date(b.created_at) - new Date(a.created_at);
        default:
          return 0;
      }
    });
  }

  // Hitung persentase otomatis
  const totalTasks = tasks.length;
  const selesai = tasks.filter(t => t.status === "Selesai").length;
  const terlambat = tasks.filter(t => t.status === "Terlambat").length;
  const persentaseSelesai = totalTasks > 0 ? Math.round((selesai / totalTasks) * 100) : 0;
  const persentaseTerlambat = totalTasks > 0 ? Math.round((terlambat / totalTasks) * 100) : 0;

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const openModal = (task) => {
    setSelectedTask(task);
    setReviewData({
      catatan_mentor: task.catatan_mentor || '',
      skor: task.skor || '',
      status: 'Selesai'
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTask(null);
    setReviewData({
      catatan_mentor: '',
      skor: '',
      status: 'Selesai'
    });
  };

  const handleReview = async () => {
    try {
      await tugasService.review(selectedTask.tugas_id, reviewData);
      alert('Review berhasil disimpan!');
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal menyimpan review');
    }
  };

  // Fungsi untuk indikator warna berdasarkan status
  const getStatusColor = (status) => {
    switch (status) {
      case "Selesai": return "text-green-600 bg-green-100";
      case "Progres": return "text-blue-600 bg-blue-100";
      case "Belum": return "text-yellow-600 bg-yellow-100";
      case "Revisi": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Tugas Karyawan</h1>

        {/* Ringkasan Persentase */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold opacity-90">Persentase Selesai</h3>
                <p className="text-4xl font-bold">{persentaseSelesai}%</p>
                <p className="text-sm opacity-75 mt-1">{selesai} dari {totalTasks} tugas</p>
              </div>
              <CheckCircle size={48} className="opacity-80" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold opacity-90">Persentase Terlambat</h3>
                <p className="text-4xl font-bold">{persentaseTerlambat}%</p>
                <p className="text-sm opacity-75 mt-1">{terlambat} dari {totalTasks} tugas</p>
              </div>
              <AlertTriangle size={48} className="opacity-80" />
            </div>
          </div>
        </div>

        {/* Filter dan Sort */}
        <div className="bg-white rounded-3xl p-6 shadow-xl mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {["Semua", "Belum", "Progres", "Selesai", "Revisi"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleFilterChange(tab)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                    filter === tab
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105"
                      : "bg-gray-100 text-slate-700 hover:bg-gray-200 hover:shadow-md"
                  }`}
                >
                  {tab}
                  {filter === tab && (
                    <span className="ml-2 bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                      {tab === "Semua" ? totalTasks : filteredTasks.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="border border-gray-200 rounded-xl px-4 py-3 shadow-sm text-slate-800 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
            >
              <option value="">Urutkan: Default</option>
              <option value="judul">Judul A-Z</option>
              <option value="karyawan">Karyawan A-Z</option>
              <option value="prioritas">Prioritas Tertinggi</option>
              <option value="deadline">Deadline Terdekat</option>
              <option value="status">Status A-Z</option>
              <option value="created">Terbaru</option>
            </select>
          </div>
        </div>

        {/* Daftar Tugas */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
              <span className="ml-3 text-slate-600">Memuat data tugas...</span>
            </div>
          ) : filteredTasks.length === 0 ? (
            <p className="text-slate-600">Tidak ada tugas yang sesuai dengan filter.</p>
          ) : (
            filteredTasks.map((task) => (
              <div key={task.tugas_id} className="bg-white rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <h2 className="text-xl font-semibold text-slate-800">{task.judul_tugas}</h2>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                    <p className="text-slate-600 mb-4 line-clamp-2">{task.deskripsi_tugas}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-600 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>Karyawan: {task.karyawan?.nama || 'Belum ditugaskan'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span>Prioritas: {task.prioritas}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>Deadline: {new Date(task.deadline).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Dibuat: {new Date(task.created_at).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm">
                      {task.progres !== undefined && (
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 rounded-full h-2 max-w-24">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300" 
                              style={{ width: `${task.progres}%` }}
                            ></div>
                          </div>
                          <span className="text-slate-600 font-medium">{task.progres}%</span>
                        </div>
                      )}
                      {task.skor && (
                        <div className="flex items-center gap-2">
                          <Star className="text-yellow-500" size={16} />
                          <span className="text-slate-600 font-medium">Skor: {task.skor}/100</span>
                        </div>
                      )}
                      {task.instruksi && task.instruksi.length > 0 && (
                        <span className="text-slate-500 bg-gray-100 px-2 py-1 rounded-lg">
                          {task.instruksi.length} langkah instruksi
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => openModal(task)}
                    className="ml-6 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <Eye size={18} />
                    Detail
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Detail/Aksi Tugas */}
      {showModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Review Tugas</h2>
              <button 
                onClick={closeModal} 
                className="text-slate-500 hover:text-slate-700 p-2 hover:bg-gray-100 rounded-full transition-all duration-300"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Detail Tugas */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">{selectedTask.judul_tugas}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Karyawan:</span>
                    <p className="font-medium text-slate-800">{selectedTask.karyawan?.nama}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Prioritas:</span>
                    <p className="font-medium text-slate-800">{selectedTask.prioritas}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Deadline:</span>
                    <p className="font-medium text-slate-800">{new Date(selectedTask.deadline).toLocaleDateString('id-ID')}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Status:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedTask.status)}`}>
                      {selectedTask.status}
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-slate-600">Deskripsi:</span>
                  <p className="text-slate-800 mt-1">{selectedTask.deskripsi_tugas}</p>
                </div>
                {selectedTask.progres !== undefined && (
                  <div className="mt-4">
                    <span className="text-slate-600">Progres Saat Ini:</span>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-300" 
                          style={{ width: `${selectedTask.progres}%` }}
                        ></div>
                      </div>
                      <span className="font-medium text-slate-800">{selectedTask.progres}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Review */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-slate-800">Review Mentor</h4>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Catatan untuk Karyawan
                  </label>
                  <textarea
                    value={reviewData.catatan_mentor}
                    onChange={(e) => setReviewData({...reviewData, catatan_mentor: e.target.value})}
                    className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    rows="4"
                    placeholder="Berikan feedback dan catatan untuk karyawan..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Skor (0-100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={reviewData.skor}
                      onChange={(e) => setReviewData({...reviewData, skor: e.target.value})}
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      placeholder="Masukkan skor"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Status Review
                    </label>
                    <select
                      value={reviewData.status}
                      onChange={(e) => setReviewData({...reviewData, status: e.target.value})}
                      className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="Selesai">Approve - Selesai</option>
                      <option value="Revisi">Request Revision</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={closeModal}
                className="flex-1 px-6 py-3 bg-gray-200 text-slate-700 rounded-xl hover:bg-gray-300 transition-all duration-300 font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleReview}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 font-medium shadow-lg"
              >
                Simpan Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TugasKaryawan;