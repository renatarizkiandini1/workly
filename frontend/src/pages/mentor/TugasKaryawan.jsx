import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { Timer, X, CheckCircle, Eye, Star, AlertTriangle, User,
  FileText, Upload, Loader2, Lock, RotateCcw, RefreshCw, Clock
} from "lucide-react";
import { tugasService } from "../../api/services";
import NotificationModal from "../../components/NotificationModal";
import { useNotification } from "../../hooks/useNotification";

/* ─────────────────────────────────────────
   WORKFLOW STATUS CONSTANTS (must match backend)
─────────────────────────────────────────── */
const WORKFLOW = {
  ASSIGNED:             "Assigned",
  WAITING_CLARIFICATION: "Waiting Clarification",
  CLARIFIED:            "Clarified",
  ACKNOWLEDGED:         "Acknowledged",
  IN_PROGRESS:          "In Progress",
  SUBMITTED:            "Submitted",
  UNDER_REVIEW:         "Under Review",
  REVISION_REQUIRED:    "Revision Required",
  REVISION_IN_PROGRESS: "Revision In Progress",
  REVISION_SUBMITTED:   "Revision Submitted",
  COMPLETED:            "Completed",
};

const STATUS_LABEL = {
  [WORKFLOW.ASSIGNED]:             "Menunggu Diterima",
  [WORKFLOW.WAITING_CLARIFICATION]: "Menunggu Klarifikasi",
  [WORKFLOW.CLARIFIED]:            "Klarifikasi Dijawab",
  [WORKFLOW.ACKNOWLEDGED]:         "Dikonfirmasi",
  [WORKFLOW.IN_PROGRESS]:          "Progres",
  [WORKFLOW.SUBMITTED]:            "Menunggu Review",
  [WORKFLOW.UNDER_REVIEW]:         "Sedang Direview",
  [WORKFLOW.REVISION_REQUIRED]:    "Perlu Revisi",
  [WORKFLOW.REVISION_IN_PROGRESS]: "Revisi Progress",
  [WORKFLOW.REVISION_SUBMITTED]:   "Revisi Menunggu Review",
  [WORKFLOW.COMPLETED]:            "Selesai",
};

const STATUS_STYLE = {
  [WORKFLOW.ASSIGNED]:             "bg-amber-100 text-amber-700 border border-amber-200",
  [WORKFLOW.WAITING_CLARIFICATION]: "bg-orange-100 text-orange-700 border border-orange-200",
  [WORKFLOW.CLARIFIED]:            "bg-cyan-100 text-cyan-700 border border-cyan-200",
  [WORKFLOW.ACKNOWLEDGED]:         "bg-orange-100 text-orange-700 border border-orange-200",
  [WORKFLOW.IN_PROGRESS]:          "bg-blue-100 text-blue-700 border border-blue-200",
  [WORKFLOW.SUBMITTED]:            "bg-slate-100 text-slate-600 border border-slate-200",
  [WORKFLOW.UNDER_REVIEW]:         "bg-violet-100 text-violet-700 border border-violet-200",
  [WORKFLOW.REVISION_REQUIRED]:    "bg-rose-100 text-rose-700 border border-rose-200",
  [WORKFLOW.REVISION_IN_PROGRESS]: "bg-purple-100 text-purple-700 border border-purple-200",
  [WORKFLOW.REVISION_SUBMITTED]:   "bg-violet-100 text-violet-700 border border-violet-200",
  [WORKFLOW.COMPLETED]:            "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

const PRIORITY_STYLE = {
  Tinggi: "bg-rose-100 text-rose-700 border border-rose-200",
  Normal: "bg-blue-100 text-blue-700 border border-blue-200",
  Rendah: "bg-slate-100 text-slate-500 border border-slate-200",
};

/* ── Which statuses allow mentor to write a review ── */
const canReview = (s) =>
  [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW, WORKFLOW.REVISION_SUBMITTED].includes(s);

/* ── Format detik → HH:MM:SS ── */
const formatTime = (seconds) => {
  if (!seconds || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
};

const isRevisionPhase = (s) =>
  [WORKFLOW.REVISION_REQUIRED, WORKFLOW.REVISION_IN_PROGRESS, WORKFLOW.REVISION_SUBMITTED].includes(s);

const isLocked = (task) =>
  task.workflow_status === WORKFLOW.COMPLETED && task.catatan_mentor;

/* ──────────────────────────────────────────────────────────
   MAIN COMPONENT
────────────────────────────────────────────────────────── */
const TugasKaryawan = () => {
  const { notification, showLoading, showSuccess, showError, hideNotification } = useNotification();
  const location = useLocation();
  const [tasks, setTasks]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState("Semua");
  const [sortBy, setSortBy]         = useState("");
  const [showModal, setShowModal]   = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [reviewData, setReviewData] = useState({ catatan_mentor: "", skor: "", status: "Selesai" });
  const [jawabanKlarifikasiInput, setJawabanKlarifikasiInput] = useState("");
  const [showFullClarificationHistory, setShowFullClarificationHistory] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [reassignData, setReassignData] = useState({ karyawan_id: "", deadline: "", catatan_mentor: "" });
  const [karyawanList, setKaryawanList] = useState([]);

  useEffect(() => {
    setLoading(true);
    fetchTugas();
    fetchKaryawan();
  }, [location.key]);

  const fetchKaryawan = async () => {
    try {
      const res = await import('../../api/services').then(m => m.karyawanService.getAll());
      setKaryawanList(res.data?.data ?? res.data ?? []);
    } catch {}
  };

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      const data = response.data?.data ?? response.data;
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching tugas:", error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  /* ── Filter ── */
  const FILTER_TABS = ["Semua", "Menunggu Diterima", "Progres", "Menunggu Review", "Revisi", "Revisi Menunggu Review", "Selesai"];

  let filteredTasks = filter === "Semua" ? tasks : tasks.filter(task => {
    if (filter === "Menunggu Diterima")       return [WORKFLOW.ASSIGNED, WORKFLOW.ACKNOWLEDGED].includes(task.workflow_status);
    if (filter === "Progres")                 return task.workflow_status === WORKFLOW.IN_PROGRESS;
    if (filter === "Menunggu Review")         return [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW].includes(task.workflow_status);
    if (filter === "Revisi")                  return [WORKFLOW.REVISION_REQUIRED, WORKFLOW.REVISION_IN_PROGRESS].includes(task.workflow_status);
    if (filter === "Revisi Menunggu Review")  return task.workflow_status === WORKFLOW.REVISION_SUBMITTED;
    if (filter === "Selesai")                 return task.workflow_status === WORKFLOW.COMPLETED;
    return true;
  });

  if (sortBy) {
    filteredTasks = [...filteredTasks].sort((a, b) => {
      switch (sortBy) {
        case "judul":     return a.judul_tugas.localeCompare(b.judul_tugas);
        case "karyawan":  return (a.karyawan?.nama || "").localeCompare(b.karyawan?.nama || "");
        case "prioritas": { const o = { Tinggi: 3, Normal: 2, Rendah: 1 }; return o[b.prioritas] - o[a.prioritas]; }
        case "deadline":  return new Date(a.deadline) - new Date(b.deadline);
        case "status":    return a.workflow_status.localeCompare(b.workflow_status);
        case "created":   return new Date(b.created_at) - new Date(a.created_at);
        default: return 0;
      }
    });
  }

  /* ── Stats ── */
  const totalTasks          = tasks.length;
  const selesai             = tasks.filter(t => t.workflow_status === WORKFLOW.COMPLETED).length;
  const terlambat           = tasks.filter(t => t.status === "Terlambat").length;
  const persentaseSelesai   = totalTasks > 0 ? Math.round((selesai / totalTasks) * 100) : 0;
  const persentaseTerlambat = totalTasks > 0 ? Math.round((terlambat / totalTasks) * 100) : 0;

  /* Counts for tabs with notification badges */
  const getTabCount = (tab) => {
    if (tab === "Semua") return tasks.length;
    if (tab === "Menunggu Review") return tasks.filter(t => [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW].includes(t.workflow_status)).length;
    if (tab === "Revisi Menunggu Review") return tasks.filter(t => t.workflow_status === WORKFLOW.REVISION_SUBMITTED).length;
    return 0;
  };

  const openModal = (task) => {
    setSelectedTask(task);
    setReviewData({
      catatan_mentor: task.catatan_mentor || "",
      skor: task.skor || "",
      status: "Selesai",
    });
    setJawabanKlarifikasiInput(task.jawaban_klarifikasi || "");
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setSelectedTask(null);
    setReviewData({ catatan_mentor: "", skor: "", status: "Selesai" });
    setJawabanKlarifikasiInput("");
    setShowFullClarificationHistory(false);
  };

  const handleReview = async () => {
    try {
      showLoading("Menyimpan review...");
      await tugasService.review(selectedTask.tugas_id, reviewData);
      await fetchTugas();
      closeModal();
      showSuccess("Review berhasil disimpan!");
    } catch (error) {
      showError(error.response?.data?.message || "Gagal menyimpan review");
    }
  };

  const handleAnswerClarification = async () => {
    if (jawabanKlarifikasiInput.trim().length < 10) {
      showError("Jawaban minimal 10 karakter");
      return;
    }
    try {
      showLoading("Mengirim jawaban klarifikasi...");
      await tugasService.answerClarification(selectedTask.tugas_id, {
        jawaban_klarifikasi: jawabanKlarifikasiInput
      });
      await fetchTugas();
      closeModal();
      showSuccess("Jawaban klarifikasi berhasil dikirim ke karyawan!");
    } catch (error) {
      showError(error.response?.data?.message || "Gagal mengirim jawaban");
    }
  };

  const handleReassign = async () => {
    if (!reassignData.karyawan_id || !reassignData.deadline) {
      showError('Pilih karyawan dan deadline baru');
      return;
    }
    try {
      showLoading('Memproses reassign...');
      const api = (await import('../../api/axios')).default;
      await api.post(`/tugas/${selectedTask.tugas_id}/reassign`, reassignData);
      await fetchTugas();
      setShowReassignModal(false);
      closeModal();
      showSuccess('Tugas berhasil ditugaskan ulang!');
    } catch (error) {
      showError(error.response?.data?.message || 'Gagal reassign tugas');
    }
  };

  const inputCls  = "w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all duration-200";
  const labelCls  = "block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5";

  const timelineItems = selectedTask ? [
    { label: "Tugas Dibuat",              time: selectedTask.created_at,            color: "bg-slate-300" },
    selectedTask.acknowledged_at && { label: "Diterima Karyawan",   time: selectedTask.acknowledged_at,    color: "bg-blue-400" },
    selectedTask.started_at      && { label: "Mulai Dikerjakan",    time: selectedTask.started_at,         color: "bg-indigo-400" },
    selectedTask.submitted_at    && { label: "Disubmit untuk Review",time: selectedTask.submitted_at,      color: "bg-amber-400" },
    selectedTask.reviewed_at     && { label: "Direview Mentor",     time: selectedTask.reviewed_at,        color: "bg-violet-400" },
    selectedTask.revision_started_at && { label: "Karyawan Mulai Revisi", time: selectedTask.revision_started_at, color: "bg-purple-400" },
    selectedTask.revision_submitted_at && { label: "Revisi Dikirim", time: selectedTask.revision_submitted_at, color: "bg-rose-400" },
    selectedTask.completed_at    && { label: "Tugas Selesai",       time: selectedTask.completed_at,       color: "bg-emerald-400" },
  ].filter(Boolean) : [];

  /* ─────────────────────── RENDER ─────────────────────── */
  return (
    <div className="flex min-h-screen bg-[#F0F4F8]"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      <MentorSidebar />

      <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
        <div className="mb-7">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Mentor</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Tugas Karyawan</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl px-5 py-5 shadow-lg shadow-emerald-200 hover:-translate-y-1 transition-all duration-300">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20 mb-4">
              <CheckCircle size={18} className="text-white" />
            </div>
            <p className="text-3xl font-extrabold text-white">{persentaseSelesai}%</p>
            <p className="text-sm font-semibold text-white/80 mt-1">Persentase Selesai</p>
            <p className="text-xs text-white/60 mt-0.5">{selesai} dari {totalTasks} tugas</p>
          </div>
          <div className="bg-gradient-to-br from-rose-500 to-pink-500 rounded-2xl px-5 py-5 shadow-lg shadow-rose-200 hover:-translate-y-1 transition-all duration-300">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20 mb-4">
              <AlertTriangle size={18} className="text-white" />
            </div>
            <p className="text-3xl font-extrabold text-white">{persentaseTerlambat}%</p>
            <p className="text-sm font-semibold text-white/80 mt-1">Persentase Terlambat</p>
            <p className="text-xs text-white/60 mt-0.5">{terlambat} dari {totalTasks} tugas</p>
          </div>
        </div>

        {/* Filter & Sort */}
        <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100 mb-5">
          <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {FILTER_TABS.map((tab) => {
                const alertCount = getTabCount(tab);
                const isReviewTab = tab === "Revisi Menunggu Review";
                return (
                  <button key={tab} onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1
                      ${filter === tab
                        ? isReviewTab
                          ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md shadow-violet-200"
                          : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white shadow-md shadow-blue-200"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"}`}>
                    {tab}
                    {filter === tab && (
                      <span className="ml-0.5 bg-white/25 px-1.5 py-0.5 rounded-lg text-[10px]">
                        {filteredTasks.length}
                      </span>
                    )}
                    {/* Notification dot for pending review tabs */}
                    {filter !== tab && alertCount > 0 && (tab === "Menunggu Review" || tab === "Revisi Menunggu Review") && (
                      <span className={`ml-0.5 px-1.5 py-0.5 rounded-lg text-[9px] font-bold
                        ${isReviewTab ? "bg-violet-100 text-violet-600" : "bg-orange-100 text-orange-600"}`}>
                        {alertCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-[#4F80FF] flex-shrink-0">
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

        {/* Task list */}
        {loading ? (
          <div className="flex items-center gap-3 py-16 justify-center">
            <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
            <span className="text-sm text-slate-500 font-medium">Memuat data tugas...</span>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-100">
              <CheckCircle size={22} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-400 font-medium">Tidak ada tugas yang sesuai</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="divide-y divide-slate-50">
              {filteredTasks.map((task) => {
                const isRev = isRevisionPhase(task.workflow_status);
                const isRevSubmitted = task.workflow_status === WORKFLOW.REVISION_SUBMITTED;
                return (
                  <div key={task.tugas_id}
                    className={`px-5 py-4 hover:bg-slate-50 transition-colors duration-150
                      ${isRevSubmitted ? "border-l-4 border-l-violet-400" : isRev ? "border-l-4 border-l-purple-400" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-sm font-semibold text-slate-800 truncate">{task.judul_tugas}</p>
                          <span className={`flex-shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[task.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                            {STATUS_LABEL[task.workflow_status] || task.workflow_status}
                          </span>
                          {/* Revision badge */}
                          {isRev && (
                            <span className="flex-shrink-0 px-1.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-500 text-[9px] font-bold rounded-md flex items-center gap-0.5">
                              <RotateCcw size={8} /> REVISI
                            </span>
                          )}
                          {/* Awaiting review badge for revision submitted */}
                          {isRevSubmitted && (
                            <span className="flex-shrink-0 px-1.5 py-0.5 bg-violet-50 border border-violet-200 text-violet-600 text-[9px] font-bold rounded-md flex items-center gap-0.5">
                              <Clock size={8} /> REVIEW ULANG
                            </span>
                          )}
                          {/* Badge terlambat otomatis */}
                          {task.status === 'Terlambat' && (
                            <span className="flex-shrink-0 px-1.5 py-0.5 bg-rose-50 border border-rose-300 text-rose-600 text-[9px] font-bold rounded-md flex items-center gap-0.5">
                              ⏰ TERLAMBAT
                            </span>
                          )}
                          {/* Badge butuh jawaban klarifikasi */}
                          {task.workflow_status === WORKFLOW.WAITING_CLARIFICATION && (
                            <span className="flex-shrink-0 px-1.5 py-0.5 bg-orange-50 border border-orange-200 text-orange-600 text-[9px] font-bold rounded-md flex items-center gap-0.5 animate-pulse">
                              <AlertTriangle size={8} /> BUTUH JAWABAN
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1 mb-2">{task.deskripsi_tugas}</p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mb-2">
                          <span className="flex items-center gap-1">
                            <User size={11} /> {task.karyawan?.nama || "Belum ditugaskan"}
                          </span>
                          <span>Deadline: {new Date(task.deadline).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${PRIORITY_STYLE[task.prioritas] || "bg-slate-100 text-slate-500"}`}>
                            {task.prioritas}
                          </span>
                          {task.skor && (
                            <span className="flex items-center gap-1 text-amber-500 font-semibold">
                              <Star size={11} /> {task.skor}/100
                            </span>
                          )}
                        </div>
                        {task.progres !== undefined && (
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300
                                  ${isRev ? "bg-gradient-to-r from-purple-500 to-violet-600" : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]"}`}
                                style={{ width: `${task.progres}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-400 font-semibold">{task.progres}%</span>
                          </div>
                        )}
                      </div>
                      <button onClick={() => openModal(task)}
                        className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-200 flex-shrink-0
                          ${canReview(task.workflow_status)
                            ? "bg-blue-50 text-[#4F80FF] hover:bg-blue-100"
                            : "bg-slate-100 hover:bg-blue-50 hover:text-[#4F80FF] text-slate-400"}`}>
                        <Eye size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ── Modal ── */}
      {showModal && selectedTask && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[9999] p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-xl sm:max-w-2xl lg:max-w-3xl my-4 max-h-[95vh] overflow-y-auto shadow-2xl border border-slate-100">

            {/* Modal header */}
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 rounded-t-3xl z-10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Detail Tugas</p>
                    {isRevisionPhase(selectedTask.workflow_status) && (
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-600 text-[9px] font-bold rounded-md uppercase tracking-wide flex items-center gap-0.5">
                        <RotateCcw size={8} /> Revisi
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-800 leading-snug">{selectedTask.judul_tugas}</h2>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[selectedTask.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                    {STATUS_LABEL[selectedTask.workflow_status] || selectedTask.workflow_status}
                  </span>
                </div>
                <button onClick={closeModal}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors flex-shrink-0">
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Task info */}
              <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                <p className={labelCls}>Informasi Tugas</p>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{selectedTask.deskripsi_tugas}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Karyawan</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedTask.karyawan?.nama}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Prioritas</p>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${PRIORITY_STYLE[selectedTask.prioritas] || "bg-slate-100 text-slate-500"}`}>
                      {selectedTask.prioritas}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Deadline</p>
                    <p className="text-xs font-medium text-slate-600">{new Date(selectedTask.deadline).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Status</p>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[selectedTask.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                      {STATUS_LABEL[selectedTask.workflow_status] || selectedTask.workflow_status}
                    </span>
                  </div>
                </div>
                {selectedTask.progres !== undefined && (
                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">Progres</p>
                      <span className={`text-sm font-extrabold ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                        {selectedTask.progres}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-300
                        ${isRevisionPhase(selectedTask.workflow_status)
                          ? "bg-gradient-to-r from-purple-500 to-violet-600"
                          : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]"}`}
                        style={{ width: `${selectedTask.progres}%` }}
                      />
                    </div>
                  </div>
                )}
                {/* File Project + Catatan Pengiriman */}
                {(selectedTask.project_file || selectedTask.catatan_karyawan) && (
                  <div className="mt-3 pt-3 border-t border-slate-200 space-y-3">

                    {/* File Project ZIP/RAR */}
                    {selectedTask.project_file && (
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide mb-1.5">
                          File Project <span className="normal-case text-slate-300">(ZIP / RAR)</span>
                        </p>
                        <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border
                          ${isRevisionPhase(selectedTask.workflow_status)
                            ? "bg-purple-50 border-purple-200"
                            : "bg-blue-50 border-blue-200"}`}>
                          <div className={`w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0
                            ${isRevisionPhase(selectedTask.workflow_status) ? "bg-purple-100" : "bg-blue-100"}`}>
                            <FileText size={16} className={isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-700 truncate">{selectedTask.project_file}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {selectedTask.project_file.split(".").pop().toUpperCase()} · File Project
                            </p>
                          </div>
                          <a
                            href={`http://localhost:8000/uploads/project/${selectedTask.project_file}`}
                            download
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0
                              ${isRevisionPhase(selectedTask.workflow_status)
                                ? "bg-purple-100 hover:bg-purple-200 text-purple-700"
                                : "bg-blue-100 hover:bg-blue-200 text-[#4F80FF]"}`}>
                            <Upload size={11} className="rotate-180" />
                            Unduh
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Catatan Pengiriman */}
                    {selectedTask.catatan_karyawan && (
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide mb-1.5">
                          {selectedTask.status === 'Terlambat' ? 'Catatan Sistem' : 'Catatan Pengiriman'}
                        </p>
                        {selectedTask.status === 'Terlambat' ? (
                          <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5 flex items-start gap-2">
                            <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-rose-100 flex-shrink-0 mt-0.5">
                              <AlertTriangle size={12} className="text-rose-500" />
                            </div>
                            <div>
                              <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wide mb-1">⏰ Otomatis oleh Sistem</p>
                              <p className="text-xs text-rose-700 leading-relaxed">{selectedTask.catatan_karyawan}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-white border border-slate-200 rounded-xl px-3 py-2.5">
                            <p className="text-xs text-slate-600 leading-relaxed">{selectedTask.catatan_karyawan}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Statistik waktu pengerjaan dari progress harian */}
                {selectedTask.progress_harian?.some(p => p.elapsed_time > 0) && (() => {
                  const entries = selectedTask.progress_harian.filter(p => p.elapsed_time > 0);
                  const totalSecs = entries.reduce((sum, p) => sum + (p.elapsed_time || 0), 0);
                  const avgSecs   = Math.round(totalSecs / entries.length);
                  return (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide mb-2">Statistik Waktu Pengerjaan</p>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-white rounded-xl px-2 py-2 border border-slate-100 text-center">
                          <p className="text-[8px] text-slate-400 uppercase tracking-wide font-bold mb-0.5">Total</p>
                          <p className={`text-xs font-extrabold tabular-nums ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                            {formatTime(totalSecs)}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl px-2 py-2 border border-slate-100 text-center">
                          <p className="text-[8px] text-slate-400 uppercase tracking-wide font-bold mb-0.5">Rata-rata</p>
                          <p className={`text-xs font-extrabold tabular-nums ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                            {formatTime(avgSecs)}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl px-2 py-2 border border-slate-100 text-center">
                          <p className="text-[8px] text-slate-400 uppercase tracking-wide font-bold mb-0.5">Sesi</p>
                          <p className={`text-xs font-extrabold ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                            {entries.length}x
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Revision context banner (shown when reviewing a revision submission) */}
              {selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED && (
                <div className="bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3 flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-100 flex-shrink-0 mt-0.5">
                    <RefreshCw size={14} className="text-violet-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-violet-700 mb-0.5">Ini adalah hasil revisi karyawan</p>
                    <p className="text-xs text-violet-600">
                      Karyawan telah melakukan perbaikan sesuai catatan review sebelumnya. Periksa hasil revisinya di bawah.
                    </p>
                    {selectedTask.catatan_mentor && (
                      <div className="mt-2 bg-white/70 border border-violet-100 rounded-lg px-2.5 py-2">
                        <p className="text-[10px] text-violet-400 uppercase font-bold mb-0.5">Catatan review sebelumnya:</p>
                        <p className="text-xs text-violet-700 italic">"{selectedTask.catatan_mentor}"</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Riwayat Klarifikasi */}
              {(() => {
                const allClarifications = [];
                
                if (selectedTask.clarification_history?.length > 0) {
                  selectedTask.clarification_history.forEach(h => {
                    if (h.question) allClarifications.push({ type: 'question', content: h.question, timestamp: h.question_date, author: selectedTask.karyawan?.nama || 'Karyawan' });
                    if (h.answer)   allClarifications.push({ type: 'answer',   content: h.answer,   timestamp: h.answer_date,   author: 'Mentor' });
                  });
                }
                if (selectedTask.catatan_klarifikasi) {
                  allClarifications.push({ type: 'question', content: selectedTask.catatan_klarifikasi, timestamp: selectedTask.clarification_requested_at, author: selectedTask.karyawan?.nama || 'Karyawan', isLatest: !selectedTask.jawaban_klarifikasi });
                }
                if (selectedTask.jawaban_klarifikasi) {
                  allClarifications.push({ type: 'answer', content: selectedTask.jawaban_klarifikasi, timestamp: selectedTask.clarification_answered_at, author: 'Mentor', isLatest: true });
                }
                allClarifications.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

                if (allClarifications.length === 0) return null;

                const displayedClarifications = showFullClarificationHistory
                  ? allClarifications
                  : allClarifications.slice(-2);

                return (
                  <div className="bg-cyan-50 border border-cyan-200 rounded-2xl px-4 py-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-cyan-100 flex-shrink-0">
                          <AlertTriangle size={16} className="text-cyan-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-cyan-700 mb-1">
                            Riwayat Klarifikasi dengan {selectedTask.karyawan?.nama}
                          </p>
                          <p className="text-sm text-cyan-600">
                            {selectedTask.workflow_status === WORKFLOW.WAITING_CLARIFICATION 
                              ? "Karyawan sedang menunggu jawaban Anda"
                              : "Riwayat komunikasi klarifikasi tugas"}
                          </p>
                        </div>
                      </div>
                      
                      {/* Toggle button untuk riwayat lengkap - selalu tampil */}
                      <button
                        onClick={() => setShowFullClarificationHistory(!showFullClarificationHistory)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-semibold rounded-lg transition-all flex-shrink-0 shadow-sm"
                      >
                        {showFullClarificationHistory ? "📋 Ringkas" : "📜 Lihat Semua"}
                        {allClarifications.length > 0 && (
                          <span className="text-[9px] bg-cyan-500 px-1.5 py-0.5 rounded">{allClarifications.length}</span>
                        )}
                      </button>
                    </div>

                    {/* Konteks Tugas untuk Mentor */}
                    <div className="bg-white/70 border border-cyan-100 rounded-xl px-3 py-3 mb-4">
                      <p className="text-[10px] text-cyan-600 uppercase tracking-[0.12em] font-bold mb-2">
                        📝 Konteks Tugas untuk Referensi Jawaban:
                      </p>
                      <div className="space-y-2">
                        <div>
                          <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Deskripsi Tugas:</p>
                          <p className="text-xs text-slate-700 leading-relaxed">{selectedTask.deskripsi_tugas}</p>
                        </div>
                        {selectedTask.instruksi && selectedTask.instruksi.length > 0 && (
                          <div>
                            <p className="text-[9px] text-slate-400 uppercase font-bold mb-1">Instruksi Kerja:</p>
                            <ol className="text-xs text-slate-700 space-y-1">
                              {selectedTask.instruksi.map((instruksi, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <span className="leading-relaxed">{instruksi}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tampilkan percakapan */}
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {displayedClarifications.length > 0 ? (
                        displayedClarifications.map((item, index) => (
                          <div key={index} className={`rounded-xl px-3 py-2 border ${
                            item.type === 'question' 
                              ? 'bg-white/60 border-cyan-100' 
                              : 'bg-emerald-50 border-emerald-200'
                          }`}>
                            <p className={`text-[10px] uppercase tracking-[0.12em] font-bold mb-1 ${
                              item.type === 'question' 
                                ? 'text-cyan-400' 
                                : 'text-emerald-600'
                            }`}>
                              {item.type === 'question' ? '❓' : '✅'} {item.type === 'question' ? 'Pertanyaan' : 'Jawaban'} dari {item.author}:
                              {item.isLatest && (
                                <span className="ml-1 bg-orange-100 text-orange-600 px-1 py-0.5 rounded text-[8px] normal-case">
                                  Terbaru
                                </span>
                              )}
                            </p>
                            <p className="text-sm text-slate-700 leading-relaxed">
                              "{item.content}"
                            </p>
                            {item.timestamp && (
                              <p className="text-[10px] text-slate-400 mt-1">
                                {item.type === 'question' ? 'Ditanya' : 'Dijawab'}: {new Date(item.timestamp).toLocaleString('id-ID')}
                              </p>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="bg-white/60 border border-cyan-100 rounded-xl px-3 py-3 text-center">
                          <p className="text-xs text-slate-500 italic">
                            {selectedTask.workflow_status === WORKFLOW.WAITING_CLARIFICATION 
                              ? "Karyawan sedang menunggu jawaban klarifikasi dari Anda"
                              : "Belum ada riwayat klarifikasi untuk tugas ini"}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Status klarifikasi */}
                    <div className="mt-3 pt-2 border-t border-cyan-100">
                      <p className="text-[10px] text-cyan-600 font-semibold">
                        Status: {selectedTask.workflow_status === WORKFLOW.WAITING_CLARIFICATION 
                          ? "⏳ Menunggu jawaban Anda"
                          : selectedTask.workflow_status === WORKFLOW.CLARIFIED
                            ? "✅ Sudah dijawab, menunggu konfirmasi karyawan"
                            : "✅ Klarifikasi selesai, karyawan sudah paham"}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {showFullClarificationHistory 
                          ? `Menampilkan semua ${allClarifications.length} percakapan`
                          : `Menampilkan ${displayedClarifications.length} dari ${allClarifications.length} percakapan`}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Form Jawaban Klarifikasi - Hanya untuk WAITING_CLARIFICATION */}
              {selectedTask.workflow_status === WORKFLOW.WAITING_CLARIFICATION && (
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <label className={labelCls}>Jawaban Klarifikasi <span className="text-rose-400">*</span></label>
                  <textarea
                    value={jawabanKlarifikasiInput}
                    onChange={(e) => setJawabanKlarifikasiInput(e.target.value)}
                    placeholder="Ketik jawaban untuk karyawan..."
                    className={`${inputCls} resize-none`}
                    rows={5}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Minimal 10 karakter
                  </p>
                </div>
              )}



              {/* Review panel */}
              {(canReview(selectedTask.workflow_status) || selectedTask.catatan_mentor) && (
                <div className={`rounded-2xl px-4 py-4 border
                  ${selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                    ? "bg-violet-50 border-violet-100"
                    : "bg-slate-50 border-slate-100"}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-7 h-7 flex items-center justify-center rounded-lg
                      ${isLocked(selectedTask)
                        ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                        : selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                          ? "bg-gradient-to-br from-violet-500 to-purple-600"
                          : "bg-gradient-to-br from-amber-400 to-orange-400"}`}>
                      {isLocked(selectedTask)
                        ? <Lock size={13} className="text-white" />
                        : selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                          ? <RefreshCw size={13} className="text-white" />
                          : <Star size={13} className="text-white" />}
                    </div>
                    <p className={labelCls} style={{ marginBottom: 0 }}>
                      {isLocked(selectedTask)
                        ? "Hasil Review (Terkunci)"
                        : selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                          ? "Review Revisi"
                          : "Review Mentor"}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className={labelCls}>Catatan untuk Karyawan</label>
                      <textarea
                        value={reviewData.catatan_mentor}
                        onChange={(e) => setReviewData({ ...reviewData, catatan_mentor: e.target.value })}
                        className={`${inputCls} resize-none`}
                        rows={3}
                        placeholder="Berikan feedback dan catatan untuk karyawan..."
                        disabled={!canReview(selectedTask.workflow_status)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Skor (0–100)</label>
                        <input
                          type="number" min="0" max="100"
                          value={reviewData.skor}
                          onChange={(e) => setReviewData({ ...reviewData, skor: e.target.value })}
                          className={inputCls}
                          placeholder="0 - 100"
                          disabled={!canReview(selectedTask.workflow_status)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Keputusan Review</label>
                        {canReview(selectedTask.workflow_status) ? (
                          <select
                            value={reviewData.status}
                            onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                            className={`${inputCls} appearance-none`}>
                            <option value="Selesai">✅ Approve — Selesai</option>
                            <option value="Revisi">🔄 Request Revision</option>
                          </select>
                        ) : (
                          <input type="text" value={selectedTask.status} className={`${inputCls} opacity-50`} disabled />
                        )}
                      </div>
                    </div>
                    {isLocked(selectedTask) && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5">
                        <p className="text-xs text-emerald-700 font-medium">
                          Tugas telah selesai dan terkunci. Review tidak dapat diubah.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Instruksi Kerja */}
              {selectedTask.instruksi?.length > 0 && (() => {
                // Kumpulkan semua checklist yang sudah diselesaikan karyawan
                const checkedByKaryawan = [];
                selectedTask.progress_harian?.forEach(p => {
                  if (p.checklist_selesai) {
                    const list = Array.isArray(p.checklist_selesai) ? p.checklist_selesai : JSON.parse(p.checklist_selesai);
                    list.forEach(idx => { if (!checkedByKaryawan.includes(idx)) checkedByKaryawan.push(idx); });
                  }
                });
                const isCompleted = selectedTask.workflow_status === 'Completed';

                return (
                  <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <p className={labelCls} style={{ marginBottom: 0 }}>Instruksi Kerja</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                        isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-[#4F80FF]'
                      }`}>
                        {isCompleted ? selectedTask.instruksi.length : checkedByKaryawan.length}/{selectedTask.instruksi.length} selesai
                      </span>
                    </div>
                    <div className="space-y-2">
                      {selectedTask.instruksi.map((instruksi, idx) => {
                        const isDone = isCompleted || checkedByKaryawan.includes(idx);
                        return (
                          <div key={idx} className="flex items-start gap-3">
                            <div className={`flex-shrink-0 w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center transition-all
                              ${isDone
                                ? 'bg-slate-400 border-slate-400'
                                : 'border-slate-300 bg-white'}`}>
                              {isDone && (
                                <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                                  <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              )}
                            </div>
                            <span className={`text-xs leading-relaxed ${
                              isDone ? 'line-through text-slate-400' : 'text-slate-700'
                            }`}>{instruksi}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Not yet reviewable notice */}
              {!canReview(selectedTask.workflow_status) && !isLocked(selectedTask) && (
                <div className={`rounded-2xl px-4 py-3 border
                  ${isRevisionPhase(selectedTask.workflow_status)
                    ? "bg-purple-50 border-purple-200"
                    : "bg-blue-50 border-blue-200"}`}>
                  <p className={`text-xs ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-700" : "text-blue-700"}`}>
                    Tugas masih dalam tahap{" "}
                    <span className="font-bold">{STATUS_LABEL[selectedTask.workflow_status] || selectedTask.workflow_status}</span>.
                    {isRevisionPhase(selectedTask.workflow_status)
                      ? " Review dapat dilakukan setelah karyawan submit hasil revisi."
                      : " Review dapat dilakukan setelah karyawan submit."}
                  </p>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                <p className={labelCls}>Riwayat Aktivitas</p>
                <div className="space-y-3 max-h-44 overflow-y-auto">
                  {timelineItems.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${item.color}`} />
                      <div>
                        <p className="text-xs font-semibold text-slate-700">{item.label}</p>
                        <p className="text-[10px] text-slate-400">{new Date(item.time).toLocaleString("id-ID")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily progress */}
              {selectedTask.progress_harian?.length > 0 && (
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <p className={labelCls} style={{marginBottom:0}}>
                      Dokumentasi Progress Harian ({selectedTask.progress_harian.length})
                    </p>
                    {selectedTask.progress_harian.some(p => p.elapsed_time > 0) && (
                      <span className="text-[9px] text-slate-400 font-semibold">
                        Total: {formatTime(selectedTask.progress_harian.reduce((s,p) => s+(p.elapsed_time||0), 0))}
                      </span>
                    )}
                  </div>
                  <div className="space-y-3 max-h-[420px] overflow-y-auto">
                    {selectedTask.progress_harian.map((progress, index) => {
                      const buktiExt = progress.bukti_file
                        ? progress.bukti_file.split(".").pop().toLowerCase().trim() : "";
                      const isImg = ["jpg","jpeg","png","gif","webp","bmp"].includes(buktiExt);
                      return (
                        <div key={index} className={`bg-white rounded-2xl border overflow-hidden
                          ${isRevisionPhase(selectedTask.workflow_status) ? "border-purple-100" : "border-slate-100"}`}>

                          {/* Header */}
                          <div className={`flex items-center justify-between px-3 py-2.5 border-b
                            ${isRevisionPhase(selectedTask.workflow_status)
                              ? "bg-purple-50 border-purple-100" : "bg-slate-50 border-slate-100"}`}>
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 flex items-center justify-center rounded-lg text-[9px] font-extrabold text-white
                                ${isRevisionPhase(selectedTask.workflow_status)
                                  ? "bg-gradient-to-br from-purple-500 to-violet-600"
                                  : "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]"}`}>
                                {index + 1}
                              </div>
                              <p className="text-xs font-bold text-slate-700">Hari {progress.hari_ke}</p>
                              <p className="text-[10px] text-slate-400">
                                {new Date(progress.created_at).toLocaleString("id-ID")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {progress.elapsed_time > 0 && (
                                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold
                                  ${isRevisionPhase(selectedTask.workflow_status)
                                    ? "bg-purple-100 text-purple-700" : "bg-blue-50 text-[#4F80FF]"}`}>
                                  <Timer size={9} />
                                  {formatTime(progress.elapsed_time)}
                                </span>
                              )}
                              <span className={`text-xs font-extrabold
                                ${isRevisionPhase(selectedTask.workflow_status) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                                {progress.progress_persen}%
                              </span>
                            </div>
                          </div>

                          {/* Catatan */}
                          <div className="px-3 pt-2.5 pb-2">
                            <p className="text-[11px] text-slate-500 leading-relaxed">{progress.catatan}</p>
                          </div>

                          {/* Dokumentasi */}
                          {progress.bukti_file && (
                            <div className="px-3 pb-3">
                              <p className="text-[9px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                                Dokumentasi
                              </p>
                              {isImg ? (
                                <div className="relative group rounded-xl overflow-hidden border border-slate-100 cursor-pointer"
                                  onClick={() => window.open(`http://localhost:8000/uploads/bukti/${progress.bukti_file}`, "_blank")}>
                                  <img
                                    src={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                                    alt={`Dokumentasi Hari ${progress.hari_ke}`}
                                    className="w-full object-cover max-h-48 hover:scale-[1.02] transition-transform duration-200"
                                  />
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                                    <Eye size={20} className="text-white opacity-0 group-hover:opacity-100 drop-shadow" />
                                  </div>
                                </div>
                              ) : (
                                <a href={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                                  target="_blank" rel="noreferrer"
                                  className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition-all group">
                                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 flex-shrink-0">
                                    <FileText size={14} className="text-[#4F80FF]" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-700 truncate">{progress.bukti_file}</p>
                                    <p className="text-[10px] text-slate-400">
                                      {buktiExt.toUpperCase()} · Klik untuk buka
                                    </p>
                                  </div>
                                  <Upload size={12} className="text-slate-400 rotate-180 group-hover:text-[#4F80FF] flex-shrink-0" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
              <div className="flex gap-3">
                {selectedTask.workflow_status === WORKFLOW.WAITING_CLARIFICATION ? (
                  /* Tombol untuk jawab klarifikasi */
                  <>
                    <button onClick={closeModal}
                      className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                      Batal
                    </button>
                    <button onClick={handleAnswerClarification}
                      disabled={jawabanKlarifikasiInput.trim().length < 10}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-md shadow-emerald-200 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none">
                      Kirim Jawaban
                    </button>
                  </>
                ) : canReview(selectedTask.workflow_status) ? (
                  /* Tombol untuk review */
                  <>
                    <button onClick={closeModal}
                      className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                      Batal
                    </button>
                    {/* Tombol reassign jika terlambat */}
                    {selectedTask.status === 'Terlambat' && (
                      <button onClick={() => {
                      setReassignData({ 
                        karyawan_id: selectedTask.karyawan?.user_id || "", 
                        deadline: "", 
                        catatan_mentor: "" 
                      });
                        setShowReassignModal(true);
                      }}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-md shadow-orange-200 hover:-translate-y-0.5 transition-all duration-200">
                        🔄 Tugaskan Ulang
                      </button>
                    )}
                    <button onClick={handleReview}
                      className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md hover:-translate-y-0.5 transition-all duration-200
                        ${reviewData.status === 'Revisi'
                          ? "bg-gradient-to-r from-rose-500 to-pink-600 shadow-rose-200"
                          : selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                            ? "bg-gradient-to-r from-violet-500 to-purple-600 shadow-violet-200"
                            : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] shadow-blue-200"}`}>
                      {reviewData.status === 'Revisi'
                        ? "🔄 Kirim Permintaan Revisi"
                        : selectedTask.workflow_status === WORKFLOW.REVISION_SUBMITTED
                          ? "✅ Approve Revisi"
                          : "✅ Simpan Review"}
                    </button>
                  </>
                ) : (
                  /* Tombol tutup saja */
                  <button onClick={closeModal}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-all duration-200">
                    Tutup
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <NotificationModal
        isOpen={notification.isOpen}
        type={notification.type}
        message={notification.message}
        onClose={hideNotification}
      />

      {/* Modal Reassign */}
      {showReassignModal && selectedTask && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[99999] p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100">
            <div className="px-6 pt-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500">
                  <RotateCcw size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Tindakan</p>
                  <h2 className="text-base font-bold text-slate-800">Tugaskan Ulang</h2>
                </div>
              </div>
            </div>

            <div className="px-6 py-5 space-y-4">
              {/* Info riwayat keterlambatan */}
              <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-3 space-y-2">
                <p className="text-xs font-bold text-rose-700">⚠️ Riwayat Keterlambatan</p>
                <div className="bg-white/70 rounded-lg px-3 py-2 border border-rose-100 space-y-1">
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Dikerjakan oleh:</span> {selectedTask.karyawan?.nama}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Deadline:</span> {new Date(selectedTask.deadline).toLocaleString('id-ID')}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Progress terakhir:</span> {selectedTask.progres || 0}%
                  </p>
                  {selectedTask.catatan_karyawan && (
                    <p className="text-[11px] text-slate-600">
                      <span className="font-semibold">Catatan sistem:</span> {selectedTask.catatan_karyawan}
                    </p>
                  )}
                </div>
              </div>

              {/* Deteksi apakah ada bukti pengerjaan */}
              {(() => {
                const adaBuktiPengerjaan = (selectedTask.progres > 0) || (selectedTask.progress_harian?.length > 0);
                return adaBuktiPengerjaan ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">ℹ️</span>
                    <p className="text-[11px] text-blue-700">
                      Tugas ini sudah dikerjakan sebagian oleh <span className="font-semibold">{selectedTask.karyawan?.nama}</span>. 
                      Hanya karyawan ini yang dapat melanjutkan pengerjaan.
                    </p>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5">⚠️</span>
                    <p className="text-[11px] text-amber-700">
                      Tugas ini tidak dikerjakan sama sekali. Anda dapat menugaskan ke karyawan lain.
                    </p>
                  </div>
                );
              })()}

              {/* Pilih karyawan */}
              {(() => {
                const adaBuktiPengerjaan = (selectedTask.progres > 0) || (selectedTask.progress_harian?.length > 0);
                return (
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                      Tugaskan ke Karyawan
                    </label>
                    {adaBuktiPengerjaan ? (
                      // Terkunci ke karyawan yang sama
                      <div className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-700">{selectedTask.karyawan?.nama}</p>
                          <p className="text-[10px] text-slate-400">Karyawan yang sama — tidak dapat dipindah</p>
                        </div>
                        <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-lg font-semibold">Terkunci</span>
                      </div>
                    ) : (
                      // Bebas pilih karyawan
                      <select
                        value={reassignData.karyawan_id}
                        onChange={(e) => setReassignData({ ...reassignData, karyawan_id: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all">
                        <option value="">-- Pilih Karyawan --</option>
                        {karyawanList.map(k => (
                          <option key={k.user_id} value={k.user_id}>{k.nama}</option>
                        ))}
                      </select>
                    )}
                  </div>
                );
              })()}

              {/* Deadline baru */}
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                  Deadline Baru <span className="text-rose-400">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={reassignData.deadline}
                  onChange={(e) => setReassignData({ ...reassignData, deadline: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all"
                />
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                  Catatan untuk Karyawan <span className="text-slate-300">(Opsional)</span>
                </label>
                <textarea
                  value={reassignData.catatan_mentor}
                  onChange={(e) => setReassignData({ ...reassignData, catatan_mentor: e.target.value })}
                  placeholder="Contoh: Harap selesaikan sebelum deadline baru. Jangan sampai terlambat lagi."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all resize-none"
                  rows={3}
                />
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowReassignModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all">
                Batal
              </button>
              <button onClick={handleReassign}
                disabled={!reassignData.karyawan_id || !reassignData.deadline}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-md shadow-orange-200 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none">
                Tugaskan Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TugasKaryawan;