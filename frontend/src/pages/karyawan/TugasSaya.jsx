import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { X, CheckCircle2, Clock, PlayCircle, Send, FileText, User, Calendar, AlertCircle } from "lucide-react";
import { tugasService } from "../../api/services";

const TugasSaya = () => {
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua");
  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [progresInput, setProgresInput] = useState(0);
  const [catatanInput, setCatatanInput] = useState("");
  const [klarifikasiInput, setKlarifikasiInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTugas();
  }, []);

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      const userTugas = response.data.filter(t => t.karyawan_id);
      setTugas(userTugas);
    } catch (error) {
      console.error('Error fetching tugas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTugas = filter === "Semua" ? tugas : tugas.filter(t => {
    if (filter === "Assigned") return t.workflow_status === "Assigned";
    if (filter === "In Progress") return ["Acknowledged", "In Progress"].includes(t.workflow_status);
    if (filter === "Submitted") return ["Submitted", "Under Review"].includes(t.workflow_status);
    if (filter === "Completed") return t.workflow_status === "Completed";
    if (filter === "Revision") return t.workflow_status === "Revision Required";
    return true;
  });

  const openModal = (tugasItem) => {
    setSelectedTugas(tugasItem);
    setProgresInput(tugasItem.progres || 0);
    setCatatanInput(tugasItem.catatan_karyawan || "");
    setKlarifikasiInput("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput(0);
    setCatatanInput("");
    setKlarifikasiInput("");
  };

  const handleAcknowledge = async () => {
    if (!selectedTugas) return;
    setIsSubmitting(true);
    try {
      await tugasService.acknowledge(selectedTugas.tugas_id, {
        catatan_klarifikasi: klarifikasiInput
      });
      alert("Tugas berhasil dikonfirmasi!");
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal konfirmasi tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStart = async () => {
    if (!selectedTugas) return;
    setIsSubmitting(true);
    try {
      await tugasService.start(selectedTugas.tugas_id);
      alert("Tugas dimulai!");
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memulai tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProgress = async () => {
    if (!selectedTugas) return;
    setIsSubmitting(true);
    try {
      await tugasService.updateProgress(selectedTugas.tugas_id, {
        progres: parseInt(progresInput),
        catatan_karyawan: catatanInput
      });
      alert("Progress berhasil diperbarui!");
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui progress");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTugas) return;
    if (progresInput < 100) {
      alert("Progress harus 100% untuk submit!");
      return;
    }
    if (!catatanInput.trim()) {
      alert("Catatan wajib diisi saat submit!");
      return;
    }
    setIsSubmitting(true);
    try {
      await tugasService.submit(selectedTugas.tugas_id, {
        catatan_karyawan: catatanInput
      });
      alert("Tugas berhasil disubmit untuk review!");
      fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal submit tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWorkflowStage = (status) => {
    const stages = {
      "Assigned": 1,
      "Acknowledged": 2,
      "In Progress": 3,
      "Submitted": 4,
      "Under Review": 4,
      "Completed": 5,
      "Revision Required": 3
    };
    return stages[status] || 1;
  };

  const getStatusColor = (status) => {
    const colors = {
      "Assigned": "text-yellow-700 bg-yellow-100 border-yellow-200",
      "Acknowledged": "text-blue-700 bg-blue-100 border-blue-200",
      "In Progress": "text-purple-700 bg-purple-100 border-purple-200",
      "Submitted": "text-indigo-700 bg-indigo-100 border-indigo-200",
      "Under Review": "text-orange-700 bg-orange-100 border-orange-200",
      "Completed": "text-green-700 bg-green-100 border-green-200",
      "Revision Required": "text-red-700 bg-red-100 border-red-200"
    };
    return colors[status] || "text-gray-700 bg-gray-100 border-gray-200";
  };

  const getPrioritasColor = (prioritas) => {
    switch (prioritas) {
      case "Tinggi": return "text-red-700 bg-red-100 border-red-200";
      case "Normal": return "text-blue-700 bg-blue-100 border-blue-200";
      case "Rendah": return "text-gray-700 bg-gray-100 border-gray-200";
      default: return "text-gray-700 bg-gray-100 border-gray-200";
    }
  };

  const renderModalContent = () => {
    if (!selectedTugas) return null;

    const currentStage = getWorkflowStage(selectedTugas.workflow_status);
    const workflowSteps = [
      { id: 1, name: "Assigned", icon: FileText },
      { id: 2, name: "Acknowledged", icon: CheckCircle2 },
      { id: 3, name: "In Progress", icon: PlayCircle },
      { id: 4, name: "Submitted", icon: Send },
      { id: 5, name: "Completed", icon: CheckCircle2 }
    ];

    return (
      <>
        {/* Workflow Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id <= currentStage;
              const isCurrent = step.id === currentStage;
              
              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-blue-200' : ''}`}>
                      <Icon size={20} />
                    </div>
                    <span className={`text-xs mt-2 font-medium ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
                      {step.name}
                    </span>
                  </div>
                  {index < workflowSteps.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 ${isActive ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Task Details */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="text-sm font-semibold text-slate-700">Deskripsi:</label>
            <p className="text-slate-600">{selectedTugas.deskripsi_tugas}</p>
          </div>

          {selectedTugas.instruksi && selectedTugas.instruksi.length > 0 && (
            <div>
              <label className="text-sm font-semibold text-slate-700">Instruksi Kerja:</label>
              <ol className="list-decimal list-inside ml-2 space-y-1">
                {selectedTugas.instruksi.map((step, index) => (
                  <li key={index} className="text-slate-600">{step}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700">Prioritas:</label>
              <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold border ${getPrioritasColor(selectedTugas.prioritas)}`}>
                {selectedTugas.prioritas}
              </span>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Deadline:</label>
              <p className="text-slate-600">{new Date(selectedTugas.deadline).toLocaleDateString('id-ID')}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Progress:</label>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${selectedTugas.progres || 0}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold text-blue-600">{selectedTugas.progres || 0}%</span>
            </div>
          </div>

          {selectedTugas.catatan_mentor && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <label className="text-sm font-semibold text-yellow-800 flex items-center gap-2">
                <AlertCircle size={16} />
                Review Mentor:
              </label>
              <p className="text-yellow-700 mt-1">{selectedTugas.catatan_mentor}</p>
            </div>
          )}
        </div>

        {/* Action Forms */}
        {selectedTugas.workflow_status === "Assigned" && (
          <div className="border-t pt-4">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Klarifikasi (Opsional)
            </label>
            <textarea
              value={klarifikasiInput}
              onChange={(e) => setKlarifikasiInput(e.target.value)}
              placeholder="Ada pertanyaan tentang tugas ini?"
              className="w-full border rounded-xl p-3 text-slate-800"
              rows={3}
            ></textarea>
            <button
              onClick={handleAcknowledge}
              disabled={isSubmitting}
              className="w-full mt-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition font-medium flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={20} />
              {isSubmitting ? "Memproses..." : "Konfirmasi Tugas"}
            </button>
          </div>
        )}

        {selectedTugas.workflow_status === "Acknowledged" && (
          <div className="border-t pt-4">
            <button
              onClick={handleStart}
              disabled={isSubmitting}
              className="w-full py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition font-medium flex items-center justify-center gap-2"
            >
              <PlayCircle size={20} />
              {isSubmitting ? "Memproses..." : "Mulai Mengerjakan"}
            </button>
          </div>
        )}

        {selectedTugas.workflow_status === "In Progress" && (
          <div className="border-t pt-4">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Update Progress (%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={progresInput}
              onChange={(e) => setProgresInput(e.target.value)}
              className="w-full mb-2"
            />
            <div className="text-center text-2xl font-bold text-blue-600 mb-4">{progresInput}%</div>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Catatan Progress {progresInput >= 100 && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={catatanInput}
              onChange={(e) => setCatatanInput(e.target.value)}
              placeholder="Jelaskan progress yang sudah dikerjakan..."
              className="w-full border rounded-xl p-3 text-slate-800"
              rows={3}
            ></textarea>

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleUpdateProgress}
                disabled={isSubmitting}
                className="flex-1 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition font-medium"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Progress"}
              </button>
              {progresInput >= 100 && (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !catatanInput.trim()}
                  className="flex-1 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send size={20} />
                  {isSubmitting ? "Mengirim..." : "Submit Tugas"}
                </button>
              )}
            </div>
          </div>
        )}

        {["Submitted", "Under Review", "Completed"].includes(selectedTugas.workflow_status) && (
          <div className="border-t pt-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <CheckCircle2 className="mx-auto text-blue-500 mb-2" size={32} />
              <p className="text-blue-700 font-medium">
                {selectedTugas.workflow_status === "Completed" 
                  ? "Tugas telah selesai!" 
                  : "Tugas sedang direview oleh mentor"}
              </p>
              {selectedTugas.skor && (
                <p className="text-blue-600 mt-2">Skor: <span className="font-bold text-xl">{selectedTugas.skor}/100</span></p>
              )}
            </div>
          </div>
        )}

        {selectedTugas.workflow_status === "Revision Required" && (
          <div className="border-t pt-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <AlertCircle className="inline text-red-500 mr-2" size={20} />
              <span className="text-red-700 font-medium">Tugas perlu diperbaiki</span>
              {selectedTugas.catatan_mentor && (
                <p className="text-red-600 mt-2">{selectedTugas.catatan_mentor}</p>
              )}
            </div>
            <button
              onClick={handleStart}
              disabled={isSubmitting}
              className="w-full py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition font-medium flex items-center justify-center gap-2"
            >
              <PlayCircle size={20} />
              {isSubmitting ? "Memproses..." : "Mulai Perbaikan"}
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="flex min-h-screen">
      <KaryawanSidebar />

      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Tugas Saya</h1>
        <p className="text-slate-600 mb-8">Kelola dan kerjakan tugas dengan alur kerja profesional</p>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["Semua", "Assigned", "In Progress", "Submitted", "Completed", "Revision"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                filter === status
                  ? "bg-blue-500 text-white shadow-lg"
                  : "bg-white text-slate-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-2 flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-slate-600">Memuat tugas...</span>
            </div>
          ) : filteredTugas.length === 0 ? (
            <div className="col-span-2 text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="text-gray-400" size={40} />
              </div>
              <p className="text-slate-600 text-lg">Tidak ada tugas {filter !== "Semua" && `dengan status ${filter}`}</p>
            </div>
          ) : (
            filteredTugas.map((t) => (
              <div
                key={t.tugas_id}
                className="bg-white rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">{t.judul_tugas}</h2>
                    <p className="text-slate-600 text-sm line-clamp-2 mb-3">{t.deskripsi_tugas}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User size={16} className="text-blue-500" />
                    <span className="text-slate-600">{t.mentor?.nama}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={16} className="text-green-500" />
                    <span className="text-slate-600">{new Date(t.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(t.workflow_status)}`}>
                    {t.workflow_status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPrioritasColor(t.prioritas)}`}>
                    {t.prioritas}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-700">Progress</span>
                    <span className="text-sm font-bold text-blue-600">{t.progres || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${t.progres || 0}%` }}
                    ></div>
                  </div>
                </div>

                <button
                  onClick={() => openModal(t)}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 font-medium shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  {t.workflow_status === "Assigned" && <><CheckCircle2 size={20} /> Konfirmasi Tugas</>}
                  {t.workflow_status === "Acknowledged" && <><PlayCircle size={20} /> Mulai Tugas</>}
                  {t.workflow_status === "In Progress" && <><PlayCircle size={20} /> Lanjutkan</>}
                  {t.workflow_status === "Revision Required" && <><AlertCircle size={20} /> Perbaiki</>}
                  {["Submitted", "Under Review", "Completed"].includes(t.workflow_status) && <><FileText size={20} /> Lihat Detail</>}
                </button>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{selectedTugas.judul_tugas}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            {renderModalContent()}
          </div>
        </div>
      )}
    </div>
  );
};

export default TugasSaya;
