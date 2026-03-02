// Tugas.jsx (Halaman Tugas Karyawan)
import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { X, Send, Upload } from "lucide-react";
import { tugasService } from "../../api/services";

const Tugas = () => {
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua Tugas");
  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [progresInput, setProgresInput] = useState("");
  const [catatanInput, setCatatanInput] = useState("");

  useEffect(() => {
    fetchTugas();
  }, []);

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      // Filter hanya tugas untuk user yang login
      const userTugas = response.data.filter(t => t.karyawan_id);
      setTugas(userTugas);
    } catch (error) {
      console.error('Error fetching tugas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter tugas berdasarkan status
  const filteredTugas = filter === "Semua Tugas" ? tugas : tugas.filter(t => {
    if (filter === "Sedang Dikerjakan") return t.status === "Progres";
    return t.status === filter;
  });

  const openModal = (tugasItem) => {
    setSelectedTugas(tugasItem);
    setProgresInput(tugasItem.progres || 0);
    setCatatanInput(tugasItem.catatan_karyawan || "");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput("");
    setCatatanInput("");
  };

  const handleUpdateProgres = async () => {
    try {
      await tugasService.updateProgress(selectedTugas.tugas_id, {
        progres: parseInt(progresInput),
        catatan_karyawan: catatanInput
      });
      alert("Progres berhasil diperbarui!");
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui progres");
    }
  };

  // Fungsi untuk warna prioritas
  const getPrioritasColor = (prioritas) => {
    switch (prioritas) {
      case "Tinggi": return "text-red-600 bg-red-100";
      case "Normal": return "text-yellow-600 bg-yellow-100";
      case "Rendah": return "text-green-600 bg-green-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  // Fungsi untuk warna status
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
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Tugas</h1>

        {/* Filter */}
        <div className="mb-6">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua Tugas">Semua Tugas</option>
            <option value="Belum">Belum Dikerjakan</option>
            <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
            <option value="Selesai">Selesai</option>
            <option value="Revisi">Perlu Revisi</option>
          </select>
        </div>

        {/* Daftar Tugas */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
              <span className="ml-3 text-slate-600">Memuat tugas...</span>
            </div>
          ) : filteredTugas.length === 0 ? (
            <p className="text-slate-600">Tidak ada tugas yang sesuai dengan filter.</p>
          ) : (
            filteredTugas.map((t) => (
              <div
                key={t.tugas_id}
                className="bg-white rounded-3xl p-6 shadow-lg cursor-pointer hover:shadow-xl transition"
                onClick={() => openModal(t)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-slate-800 mb-2">{t.judul_tugas}</h2>
                    <p className="text-slate-600 mb-2">{t.deskripsi_tugas}</p>
                    <div className="flex justify-between items-center text-sm text-slate-500 mb-2">
                      <span>Deadline: {new Date(t.deadline).toLocaleString()}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioritasColor(t.prioritas)}`}>
                        Prioritas: {t.prioritas}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(t.status)}`}>
                        Status: {t.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 mb-2">
                      <span>Progres: {t.progres || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${t.progres || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Detail Tugas */}
      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full mx-4 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Detail Tugas: {selectedTugas.judul}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 text-slate-700">
              <p><strong>Deskripsi:</strong> {selectedTugas.deskripsi_tugas}</p>
              <p><strong>Instruksi Kerja:</strong></p>
              <ul className="list-disc list-inside ml-4">
                {selectedTugas.instruksi && selectedTugas.instruksi.length > 0 ? (
                  selectedTugas.instruksi.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))
                ) : (
                  <li>Tidak ada instruksi khusus</li>
                )}
              </ul>
              <p><strong>Prioritas:</strong> <span className={getPrioritasColor(selectedTugas.prioritas)}>{selectedTugas.prioritas}</span></p>
              <p><strong>Deadline:</strong> {new Date(selectedTugas.deadline).toLocaleString()}</p>
              <p><strong>Status:</strong> <span className={getStatusColor(selectedTugas.status)}>{selectedTugas.status}</span></p>
              <p><strong>Progres Saat Ini:</strong> {selectedTugas.progres || 0}%</p>
              {selectedTugas.catatan_mentor && (
                <p><strong>Review Mentor:</strong> {selectedTugas.catatan_mentor}</p>
              )}
              {selectedTugas.skor && (
                <p><strong>Skor:</strong> {selectedTugas.skor}/100</p>
              )}
              {/* Form Update Progres */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Update Progres (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={progresInput}
                  onChange={(e) => setProgresInput(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
                <label className="block text-sm font-medium text-slate-700 mb-1 mt-4">Catatan Tambahan</label>
                <textarea
                  value={catatanInput}
                  onChange={(e) => setCatatanInput(e.target.value)}
                  placeholder="Tambahkan catatan..."
                  className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                  rows={3}
                ></textarea>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
              >
                Batal
              </button>
              <button
                onClick={handleUpdateProgres}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Update Progres
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tugas;