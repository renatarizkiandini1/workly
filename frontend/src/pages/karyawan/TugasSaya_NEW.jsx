import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import WorkflowModal from "../../components/WorkflowModal";
import { FileText, User, Calendar, Target, PlayCircle, CheckCircle2, Clock } from "lucide-react";
import { tugasService } from "../../api/services";

const TugasSaya = () => {
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua");
  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTugas();
  }, []);

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      setTugas(response.data);
    } catch (error) {
      console.error('Error fetching tugas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTugas = filter === "Semua" ? tugas : tugas.filter(t => {
    if (filter === "Assigned") return t.workflow_status === "Assigned";
    if (filter === "In Progress") return t.workflow_status === "In Progress";
    if (filter === "Submitted") return t.workflow_status === "Submitted";
    if (filter === "Completed") return t.workflow_status === "Completed";
    return true;
  });

  const openModal = (tugasItem) => {
    setSelectedTugas(tugasItem);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
  };

  const handleAcknowledge = async (klarifikasi) => {
    setIsSubmitting(true);
    try {
      await tugasService.acknowledge(selectedTugas.tugas_id, {
        catatan_klarifikasi: klarifikasi
      });
      alert("Tugas berhasil dikonfirmasi!");
      await fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal mengkonfirmasi tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStart = async () => {
    setIsSubmitting(true);
    try {
      await tugasService.start(selectedTugas.tugas_id);
      alert("Tugas dimulai! Selamat mengerjakan.");
      await fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memulai tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProgress = async (progres, catatan) => {
    setIsSubmitting(true);
    try {
      await tugasService.updateProgress(selectedTugas.tugas_id, {
        progres: progres,
        catatan_karyawan: catatan
      });
      alert("Progress berhasil diupdate!");
      await fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal update progress");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (catatan) => {
    if (!catatan || catatan.trim() === '') {
      alert("Catatan final wajib diisi saat submit!");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await tugasService.submit(selectedTugas.tugas_id, {
        catatan_karyawan: catatan
      });
      alert("Tugas berhasil disubmit! Menunggu review mentor.");
      await fetchTugas();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal submit tugas");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWorkflowColor = (status) => {
    switch (status) {
      case 'Assigned': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Acknowledged': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'In Progress': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Submitted': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'Revision Required': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPrioritasColor = (prioritas) => {
    switch (prioritas) {
      case 'Tinggi': return 'bg-red-100 text-red-700 border-red-200';
      case 'Normal': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Rendah': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getButtonText = (status) => {
    switch (status) {
      case 'Assigned': return 'Konfirmasi Tugas';
      case 'Acknowledged': return 'Mulai Tugas';
      case 'In Progress': return 'Lanjutkan Tugas';
      case 'Submitted': return 'Lihat Status';
      case 'Completed': return 'Lihat Detail';
      case 'Revision Required': return 'Mulai Revisi';
      default: return 'Lihat Detail';
    }
  };

  return (
    <div className="flex min-h-screen">
      <KaryawanSidebar />

      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Tugas Saya</h1>
        <p className="text-slate-600 mb-8">Kelola dan kerjakan tugas dengan alur profesional</p>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["Semua", "Assigned", "In Progress", "Submitted", "Completed"].map((status) => (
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

        {/* Daftar Tugas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-2 flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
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

                {/* Info Grid */}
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

                {/* Badges */}
                <div className="flex gap-2 mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getWorkflowColor(t.workflow_status)}`}>
                    {t.workflow_status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPrioritasColor(t.prioritas)}`}>
                    {t.prioritas}
                  </span>
                </div>

                {/* Progress Bar */}
                {t.workflow_status === 'In Progress' && (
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
                )}

                {/* Action Button */}
                <button
                  onClick={() => openModal(t)}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 font-medium shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  {t.workflow_status === 'Assigned' ? <CheckCircle2 size={20} /> :
                   t.workflow_status === 'Submitted' ? <Clock size={20} /> :
                   <PlayCircle size={20} />}
                  {getButtonText(t.workflow_status)}
                </button>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Workflow Modal */}
      <WorkflowModal
        show={showModal}
        tugas={selectedTugas}
        onClose={closeModal}
        onAcknowledge={handleAcknowledge}
        onStart={handleStart}
        onUpdateProgress={handleUpdateProgress}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default TugasSaya;
