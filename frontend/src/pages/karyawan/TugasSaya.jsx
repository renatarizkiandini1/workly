import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import {
  X, CheckCircle2, Clock, PlayCircle, Send, FileText,
  User, Calendar, AlertCircle, Upload, Timer, Loader2,
  RotateCcw, Eye, Star, RefreshCw, TrendingUp
} from "lucide-react";
import { tugasService, revisionService } from "../../api/services";
import NotificationModal from "../../components/NotificationModal";
import { useNotification } from "../../hooks/useNotification";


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

/* ── Helper booleans ── */
const isRevisionPhase = (s) =>
  [WORKFLOW.REVISION_REQUIRED, WORKFLOW.REVISION_IN_PROGRESS, WORKFLOW.REVISION_SUBMITTED].includes(s);

const isInProgress = (s) =>
  [WORKFLOW.IN_PROGRESS, WORKFLOW.REVISION_IN_PROGRESS].includes(s);

const isWaitingReview = (s) =>
  [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW, WORKFLOW.REVISION_SUBMITTED].includes(s);

const canEdit = (s) =>
  [WORKFLOW.IN_PROGRESS, WORKFLOW.REVISION_IN_PROGRESS].includes(s);

/* ── Label mapping ── */
const STATUS_LABEL = {
  [WORKFLOW.ASSIGNED]:             "Menunggu Diterima",
  [WORKFLOW.WAITING_CLARIFICATION]: "Menunggu Klarifikasi",
  [WORKFLOW.CLARIFIED]:            "Klarifikasi Dijawab",
  [WORKFLOW.ACKNOWLEDGED]:         "Dikonfirmasi",
  [WORKFLOW.IN_PROGRESS]:          "Progress",
  [WORKFLOW.SUBMITTED]:            "Menunggu Review",
  [WORKFLOW.UNDER_REVIEW]:         "Sedang Direview",
  [WORKFLOW.REVISION_REQUIRED]:    "Perlu Revisi",
  [WORKFLOW.REVISION_IN_PROGRESS]: "Revisi Progress",
  [WORKFLOW.REVISION_SUBMITTED]:   "Revisi Menunggu Review",
  [WORKFLOW.COMPLETED]:            "Selesai",
};

/* ── Status badge colors ── */
const STATUS_STYLE = {
  [WORKFLOW.ASSIGNED]:             "bg-amber-100 text-amber-700 border border-amber-200",
  [WORKFLOW.WAITING_CLARIFICATION]: "bg-orange-100 text-orange-700 border border-orange-200",
  [WORKFLOW.CLARIFIED]:            "bg-cyan-100 text-cyan-700 border border-cyan-200",
  [WORKFLOW.ACKNOWLEDGED]:         "bg-blue-100 text-blue-700 border border-blue-200",
  [WORKFLOW.IN_PROGRESS]:          "bg-indigo-100 text-indigo-700 border border-indigo-200",
  [WORKFLOW.SUBMITTED]:            "bg-slate-100 text-slate-600 border border-slate-200",
  [WORKFLOW.UNDER_REVIEW]:         "bg-orange-100 text-orange-700 border border-orange-200",
  [WORKFLOW.REVISION_REQUIRED]:    "bg-rose-100 text-rose-700 border border-rose-200",
  [WORKFLOW.REVISION_IN_PROGRESS]: "bg-purple-100 text-purple-700 border border-purple-200",
  [WORKFLOW.REVISION_SUBMITTED]:   "bg-violet-100 text-violet-700 border border-violet-200",
  [WORKFLOW.COMPLETED]:            "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

/* ── Card left-border accent ── */
const CARD_ACCENT = {
  [WORKFLOW.ASSIGNED]:             "border-l-4 border-l-amber-400",
  [WORKFLOW.WAITING_CLARIFICATION]: "border-l-4 border-l-orange-400",
  [WORKFLOW.CLARIFIED]:            "border-l-4 border-l-cyan-400",
  [WORKFLOW.ACKNOWLEDGED]:         "border-l-4 border-l-blue-400",
  [WORKFLOW.IN_PROGRESS]:          "border-l-4 border-l-indigo-500",
  [WORKFLOW.SUBMITTED]:            "border-l-4 border-l-slate-400",
  [WORKFLOW.UNDER_REVIEW]:         "border-l-4 border-l-orange-400",
  [WORKFLOW.REVISION_REQUIRED]:    "border-l-4 border-l-rose-500",
  [WORKFLOW.REVISION_IN_PROGRESS]: "border-l-4 border-l-purple-500",
  [WORKFLOW.REVISION_SUBMITTED]:   "border-l-4 border-l-violet-500",
  [WORKFLOW.COMPLETED]:            "border-l-4 border-l-emerald-500",
};

const PRIORITY_STYLE = {
  Tinggi: "bg-rose-100 text-rose-700 border border-rose-200",
  Normal: "bg-slate-100 text-slate-600 border border-slate-200",
  Rendah: "bg-teal-100 text-teal-600 border border-teal-200",
};

const WorkflowStepper = ({ status }) => {
  const isRevision = isRevisionPhase(status);

  const initialSteps = [
    { id: "Assigned",     label: "Diterima",   icon: FileText },
    { id: "Acknowledged", label: "Konfirmasi", icon: CheckCircle2 },
    { id: "In Progress",  label: "Progress",   icon: PlayCircle },
    { id: "Submitted",    label: "Review",     icon: Send },
    { id: "Completed",    label: "Selesai",    icon: CheckCircle2 },
  ];

  const revisionSteps = [
    { id: "Revision Required",    label: "Revisi",         icon: RotateCcw },
    { id: "Revision In Progress", label: "Revisi Progress",icon: RefreshCw },
    { id: "Revision Submitted",   label: "Review Ulang",   icon: Send },
    { id: "Completed",            label: "Selesai",        icon: CheckCircle2 },
  ];

  const initialOrder = ["Assigned","Acknowledged","In Progress","Submitted","Under Review","Completed"];
  const revisionOrder = ["Revision Required","Revision In Progress","Revision Submitted","Completed"];

  const steps = isRevision ? revisionSteps : initialSteps;
  const order = isRevision ? revisionOrder : initialOrder;
  const currentIndex = order.indexOf(status);

  return (
    <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100 overflow-x-auto">
      <div className="flex items-center gap-1 mb-3">
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">
          Alur {isRevision ? "Revisi" : "Pengerjaan"}
        </p>
        {isRevision && (
          <span className="ml-1 px-1.5 py-0.5 bg-rose-100 text-rose-600 text-[9px] font-bold rounded-md uppercase tracking-wide">
            Revisi
          </span>
        )}
      </div>
      <div className="flex justify-between items-center min-w-[300px]">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const stepStatus = order[idx];
          const isActive  = order.indexOf(stepStatus) <= currentIndex;
          const isCurrent = stepStatus === status ||
            (status === WORKFLOW.UNDER_REVIEW && stepStatus === "Submitted");
          const baseGrad = isRevision
            ? "bg-gradient-to-br from-purple-500 to-violet-600 shadow-purple-200"
            : "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-blue-200";
          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-md
                  ${isActive ? baseGrad : "bg-slate-100"}
                  ${isCurrent ? "ring-2 ring-offset-1 " + (isRevision ? "ring-purple-300" : "ring-blue-300") : ""}`}>
                  <Icon size={15} className={isActive ? "text-white" : "text-slate-300"} />
                </div>
                <span className={`text-[9px] font-semibold text-center leading-tight max-w-[52px]
                  ${isActive ? (isRevision ? "text-purple-600" : "text-[#4F80FF]") : "text-slate-300"}`}>
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 rounded-full
                  ${isActive && order.indexOf(order[idx + 1]) <= currentIndex
                    ? (isRevision ? "bg-gradient-to-r from-purple-400 to-violet-500" : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]")
                    : "bg-slate-200"}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const RevisionBanner = ({ task }) => (
  <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-4">
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-100 flex-shrink-0 mt-0.5">
        <RotateCcw size={16} className="text-rose-600" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-rose-700 mb-1">Mentor Meminta Revisi</p>
        {task.catatan_mentor && (
          <p className="text-sm text-rose-600 leading-relaxed bg-white/60 rounded-xl px-3 py-2 border border-rose-100">
            "{task.catatan_mentor}"
          </p>
        )}
        {task.reviewed_at && (
          <p className="text-[10px] text-rose-400 mt-1.5">
            Direview: {new Date(task.reviewed_at).toLocaleString('id-ID')}
          </p>
        )}
      </div>
    </div>
  </div>
);

const WaitingReviewBanner = ({ task }) => {
  const isRevision = task.workflow_status === WORKFLOW.REVISION_SUBMITTED;
  return (
    <div className={`rounded-2xl px-4 py-4 flex items-center gap-4 ${
      isRevision ? "bg-violet-50 border border-violet-200" : "bg-orange-50 border border-orange-200"}`}>
      <div className={`w-11 h-11 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md
        ${isRevision ? "bg-gradient-to-br from-violet-400 to-purple-500" : "bg-gradient-to-br from-orange-400 to-amber-400"}`}>
        <Clock size={18} className="text-white" />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-700">
          {isRevision ? "Revisi Sedang Direview Mentor" : "Menunggu Review Mentor"}
        </p>
        <p className="text-sm text-slate-500 mt-0.5">
          {isRevision
            ? "Mentor akan memeriksa hasil revisi kamu."
            : "Tugas kamu telah dikirim. Tunggu feedback dari mentor."}
        </p>
        {task.submitted_at && (
          <p className="text-[10px] text-slate-400 mt-1">
            Dikirim: {new Date(task.submitted_at).toLocaleString('id-ID')}
          </p>
        )}
      </div>
    </div>
  );
};

const CompletedBanner = ({ task }) => (
  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-4 flex items-center gap-4">
    <div className="w-11 h-11 flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-md flex-shrink-0">
      <CheckCircle2 size={18} className="text-white" />
    </div>
    <div>
      <p className="text-xs font-bold text-slate-700">Tugas Selesai! 🎉</p>
      <p className="text-sm text-slate-500 mt-0.5">Selamat! Tugas kamu telah disetujui mentor.</p>
      {task.skor && (
        <p className="text-xs text-slate-400 mt-1.5">
          Skor Akhir:{" "}
          <span className="font-extrabold text-[#4F80FF] text-base">{task.skor}</span>
          <span className="text-slate-400">/100</span>
        </p>
      )}
      {task.catatan_mentor && (
        <p className="text-xs text-emerald-600 mt-1 italic">"{task.catatan_mentor}"</p>
      )}
    </div>
  </div>
);

const ProgressEditPanel = ({
  task, timer, progresInput, catatanInput, buktiFile, checkedInstruksi,
  notification,
  setCatatanInput, setBuktiFile,
  handleUpdateProgress, formatTime,
}) => {
  const isRevision = task.workflow_status === WORKFLOW.REVISION_IN_PROGRESS;
  const accentClass = isRevision
    ? "from-purple-500 to-violet-600 shadow-purple-200"
    : "from-[#4F80FF] to-[#7B5EA7] shadow-blue-200";

  return (
    <div className={`rounded-2xl px-4 py-4 border space-y-4
      ${isRevision ? "bg-purple-50 border-purple-100" : "bg-slate-50 border-slate-100"}`}>

      {/* Phase label */}
      {isRevision && (
        <div className="flex items-center gap-2 pb-1 border-b border-purple-100">
          <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-purple-100">
            <RefreshCw size={12} className="text-purple-600" />
          </div>
          <p className="text-xs font-bold text-purple-700">Mode Revisi — Perbaiki tugas sesuai catatan mentor</p>
        </div>
      )}

      {/* Timer */}
      <div className={`flex items-center justify-center gap-3 bg-white border rounded-xl py-3 shadow-sm
        ${isRevision ? "border-purple-200" : "border-slate-200"}`}>
        <div className={`w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br ${accentClass}`}>
          <Timer size={14} className="text-white" />
        </div>
        <span className="text-2xl font-extrabold text-slate-800 tabular-nums tracking-widest">
          {formatTime(timer)}
        </span>
      </div>

      {/* Bukti foto/dokumen harian */}
      <div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-2">
          Bukti Harian <span className="text-rose-400">*</span>
          <span className="normal-case text-slate-300 ml-1">(foto / dokumen)</span>
        </p>
        <label htmlFor="bukti-upload"
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-5 cursor-pointer transition-all duration-200 gap-1.5
            ${buktiFile
              ? "border-emerald-300 bg-emerald-50"
              : isRevision
                ? "border-purple-200 hover:border-purple-400 hover:bg-purple-50/40"
                : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/40"}`}>
          <Upload size={20} className={buktiFile ? "text-emerald-500" : isRevision ? "text-purple-300" : "text-slate-300"} />
          <p className={`text-xs font-medium ${buktiFile ? "text-emerald-600" : isRevision ? "text-purple-400" : "text-slate-400"}`}>
            {buktiFile ? buktiFile.name : "Klik untuk upload bukti harian"}
          </p>
          <p className="text-[10px] text-slate-300">JPG, PNG, PDF, Word, Excel</p>
        </label>
        <input type="file" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
          onChange={(e) => setBuktiFile(e.target.files[0])}
          className="hidden" id="bukti-upload" />
      </div>



      {/* Notes */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-7 h-7 flex items-center justify-center rounded-lg 
            ${isRevision ? "bg-gradient-to-br from-purple-500 to-violet-600" : "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]"}`}>
            <TrendingUp size={13} className="text-white" />
          </div>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">
            {isRevision ? "Progress Revisi" : "Progress Harian"}
          </p>
        </div>
        <p className="text-sm text-slate-500 mb-2">
          Progress saat ini: <span className="font-bold text-lg">{progresInput}%</span>
        </p>
        <textarea
          value={catatanInput}
          onChange={(e) => setCatatanInput(e.target.value)}
          placeholder={isRevision
            ? "Jelaskan perubahan/perbaikan yang sudah dilakukan..."
            : "Jelaskan progress yang sudah dikerjakan..."}
          className={`w-full bg-white border rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-4 transition-all duration-200 resize-none
            ${isRevision
              ? "border-purple-200 focus:border-purple-400 focus:ring-purple-50"
              : "border-slate-200 focus:border-[#4F80FF] focus:ring-blue-50"}`}
          rows={2}
        />
      </div>

      {/* Save progress button only */}
      <button
        onClick={handleUpdateProgress}
        disabled={notification.isOpen && notification.type === "loading"}
        className={`w-full py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 disabled:opacity-50
          ${isRevision
            ? "bg-white border-purple-200 text-purple-700 hover:bg-purple-50"
            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
        {notification.isOpen && notification.type === "loading" ? "Menyimpan..." : "Simpan Progress Harian"}
      </button>
    </div>
  );
};

const SubmitPanel = ({
  task, projectFile, catatanInput, isSubmitting,
  setProjectFile, setCatatanInput, handleSubmit,
}) => {
  const isRevision = task.workflow_status === WORKFLOW.REVISION_IN_PROGRESS;
  const ZIP_TYPES  = [
    "application/zip","application/x-zip-compressed","application/x-zip",
    "application/x-rar-compressed","application/vnd.rar","application/octet-stream",
  ];

  const isValidZip = (file) => {
    if (!file) return false;
    const ext = file.name.split(".").pop().toLowerCase();
    return ZIP_TYPES.includes(file.type) || ["zip","rar"].includes(ext);
  };

  const fileSizeMB = projectFile ? (projectFile.size / 1024 / 1024).toFixed(1) : null;

  return (
    <div className={`rounded-2xl px-4 py-5 border space-y-4
      ${isRevision
        ? "bg-purple-50 border-purple-200"
        : "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200"}`}>

      {/* Header */}
      <div className={`flex items-center gap-2 pb-3 border-b
        ${isRevision ? "border-purple-100" : "border-emerald-100"}`}>
        <div className={`w-8 h-8 flex items-center justify-center rounded-xl
          ${isRevision
            ? "bg-gradient-to-br from-purple-500 to-violet-600"
            : "bg-gradient-to-br from-emerald-500 to-teal-500"}`}>
          <Send size={14} className="text-white" />
        </div>
        <div>
          <p className={`text-xs font-extrabold ${isRevision ? "text-purple-700" : "text-emerald-700"}`}>
            {isRevision ? "Kirim Revisi ke Mentor" : "Kirim Tugas ke Mentor"}
          </p>
          <p className="text-[10px] text-slate-400">Progres 100% — Upload file project dan kirim</p>
        </div>
      </div>

      {/* ZIP / RAR upload */}
      <div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-2">
          File Project <span className="text-rose-400">*</span>
          <span className="normal-case text-slate-300 ml-1">(ZIP atau RAR)</span>
        </p>
        <label htmlFor="project-upload"
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-6 cursor-pointer transition-all duration-200 gap-2
            ${projectFile && isValidZip(projectFile)
              ? "border-emerald-300 bg-emerald-50"
              : projectFile && !isValidZip(projectFile)
                ? "border-rose-300 bg-rose-50"
                : isRevision
                  ? "border-purple-200 hover:border-purple-400 hover:bg-purple-50/60"
                  : "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/60"}`}>
          {/* Icon */}
          <div className={`w-10 h-10 flex items-center justify-center rounded-xl
            ${projectFile && isValidZip(projectFile)
              ? "bg-emerald-100"
              : projectFile && !isValidZip(projectFile)
                ? "bg-rose-100"
                : isRevision ? "bg-purple-100" : "bg-emerald-100"}`}>
            <FileText size={18} className={
              projectFile && isValidZip(projectFile) ? "text-emerald-600"
              : projectFile && !isValidZip(projectFile) ? "text-rose-500"
              : isRevision ? "text-purple-400" : "text-emerald-500"
            } />
          </div>

          {projectFile ? (
            <>
              <p className={`text-xs font-semibold text-center px-3 ${isValidZip(projectFile) ? "text-emerald-700" : "text-rose-600"}`}>
                {projectFile.name}
              </p>
              <p className={`text-[10px] ${isValidZip(projectFile) ? "text-emerald-500" : "text-rose-400"}`}>
                {fileSizeMB} MB {!isValidZip(projectFile) && "— harus ZIP atau RAR!"}
              </p>
            </>
          ) : (
            <>
              <p className={`text-xs font-semibold ${isRevision ? "text-purple-500" : "text-emerald-600"}`}>
                Klik untuk upload file project
              </p>
              <p className="text-[10px] text-slate-400">Format: .zip atau .rar · Maks 100MB</p>
            </>
          )}
        </label>
        <input type="file" accept=".zip,.rar,application/zip,application/x-zip-compressed,application/x-rar-compressed,application/vnd.rar"
          onChange={(e) => setProjectFile(e.target.files[0])}
          className="hidden" id="project-upload" />

        {/* Change file link */}
        {projectFile && (
          <button type="button" onClick={() => setProjectFile(null)}
            className="mt-1.5 text-[10px] text-slate-400 hover:text-slate-600 underline transition-colors">
            Ganti file
          </button>
        )}
      </div>

      {/* Catatan pengiriman */}
      <div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-1.5">
          Catatan Pengiriman <span className="text-rose-400">*</span>
        </p>
        <textarea
          value={catatanInput}
          onChange={(e) => setCatatanInput(e.target.value)}
          placeholder={isRevision
            ? "Jelaskan perbaikan yang sudah dilakukan sesuai catatan mentor..."
            : "Jelaskan apa saja yang sudah diselesaikan dalam project ini..."}
          className={`w-full bg-white border rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-4 transition-all duration-200 resize-none
            ${isRevision
              ? "border-purple-200 focus:border-purple-400 focus:ring-purple-50"
              : "border-emerald-200 focus:border-emerald-400 focus:ring-emerald-50"}`}
          rows={3}
        />
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting || !catatanInput.trim() || !projectFile || !isValidZip(projectFile)}
        className={`w-full py-3 rounded-xl text-white text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none
          ${isRevision
            ? "bg-gradient-to-r from-purple-500 to-violet-600 shadow-purple-200"
            : "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-200"}`}>
        {isSubmitting
          ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
          : <><Send size={14} /> {isRevision ? "Kirim Revisi" : "Kirim Tugas"}</>}
      </button>

      {(!projectFile || !catatanInput.trim()) && (
        <p className="text-[10px] text-slate-400 text-center">
          {!projectFile ? "Upload file ZIP/RAR project terlebih dahulu" : "Isi catatan pengiriman terlebih dahulu"}
        </p>
      )}
    </div>
  );
};

const ClarificationChat = ({ selectedTugas, workflowStatus }) => {
  const [showAll, setShowAll] = React.useState(false);

  const allClarifications = React.useMemo(() => {
    const list = [];
    if (selectedTugas.clarification_history?.length > 0) {
      selectedTugas.clarification_history.forEach(h => {
        if (h.question) list.push({ type: 'question', content: h.question, timestamp: h.question_date, author: 'Karyawan' });
        if (h.answer)   list.push({ type: 'answer',   content: h.answer,   timestamp: h.answer_date,   author: 'Mentor' });
      });
    }
    if (selectedTugas.catatan_klarifikasi) {
      list.push({ type: 'question', content: selectedTugas.catatan_klarifikasi, timestamp: selectedTugas.clarification_requested_at, author: 'Karyawan', isLatest: !selectedTugas.jawaban_klarifikasi });
    }
    if (selectedTugas.jawaban_klarifikasi) {
      list.push({ type: 'answer', content: selectedTugas.jawaban_klarifikasi, timestamp: selectedTugas.clarification_answered_at, author: 'Mentor', isLatest: true });
    }
    return list.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }, [selectedTugas]);

  if (allClarifications.length === 0) return null;

  const displayed = showAll ? allClarifications : allClarifications.slice(-2);

  return (
    <div className="bg-cyan-50 border border-cyan-200 rounded-2xl px-4 py-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-cyan-100 flex-shrink-0">
            <AlertCircle size={16} className="text-cyan-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-cyan-700 mb-1">Riwayat Klarifikasi dengan Mentor</p>
            <p className="text-sm text-cyan-600">
              {workflowStatus === WORKFLOW.WAITING_CLARIFICATION
                ? "Menunggu jawaban mentor untuk pertanyaan terbaru"
                : "Riwayat komunikasi klarifikasi tugas"}
            </p>
          </div>
        </div>
        {/* Tombol selalu tampil */}
        <button
          type="button"
          onClick={() => setShowAll(prev => !prev)}
          className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-semibold rounded-lg transition-all flex-shrink-0 shadow-sm"
        >
          {showAll ? "📋 Ringkas" : "📜 Lihat Semua"}
          <span className="text-[9px] bg-cyan-500 px-1.5 py-0.5 rounded font-bold">{allClarifications.length}</span>
        </button>
      </div>

      {/* Percakapan */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {displayed.map((item, index) => (
          <div key={index} className={`rounded-xl px-3 py-2 border ${
            item.type === 'question' ? 'bg-white/60 border-cyan-100' : 'bg-emerald-50 border-emerald-200'
          }`}>
            <p className={`text-[10px] uppercase tracking-[0.12em] font-bold mb-1 ${
              item.type === 'question' ? 'text-cyan-400' : 'text-emerald-600'
            }`}>
              {item.type === 'question' ? '❓' : '✅'} {item.type === 'question' ? 'Pertanyaan' : 'Jawaban'} dari {item.author}:
              {item.isLatest && (
                <span className="ml-1 bg-orange-100 text-orange-600 px-1 py-0.5 rounded text-[8px] normal-case">Terbaru</span>
              )}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">"{item.content}"</p>
            {item.timestamp && (
              <p className="text-[10px] text-slate-400 mt-1">
                {item.type === 'question' ? 'Ditanya' : 'Dijawab'}: {new Date(item.timestamp).toLocaleString('id-ID')}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-2 border-t border-cyan-100">
        <p className="text-[10px] text-cyan-600 font-semibold">
          Status: {workflowStatus === WORKFLOW.WAITING_CLARIFICATION
            ? "⏳ Menunggu jawaban mentor"
            : workflowStatus === WORKFLOW.CLARIFIED
              ? "✅ Sudah dijawab, silakan konfirmasi"
              : "✅ Klarifikasi selesai"}
        </p>
        <p className="text-[10px] text-slate-400 mt-1">
          {showAll
            ? `Menampilkan semua ${allClarifications.length} percakapan`
            : `Menampilkan ${displayed.length} dari ${allClarifications.length} percakapan`}
        </p>
      </div>
    </div>
  );
};

const TugasSaya = () => {
  const { notification, showLoading, showSuccess, showError, hideNotification } = useNotification();
  const [tugas, setTugas]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState("Semua");
  const [showModal, setShowModal]     = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [catatanInput, setCatatanInput]   = useState("");
  const [klarifikasiInput, setKlarifikasiInput] = useState("");
  const [isSubmitting, setIsSubmitting]   = useState(false);
  const [isAcknowledging, setIsAcknowledging] = useState(false);
  const [isClarifying, setIsClarifying]   = useState(false);
  const [buktiFile, setBuktiFile]   = useState(null);
  const [projectFile, setProjectFile] = useState(null);
  const [timer, setTimer]           = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerStartTime, setTimerStartTime] = useState(null); // Track when timer started
  const [readyToSubmit, setReadyToSubmit]   = useState(false);
  const [showFullClarificationHistory, setShowFullClarificationHistory] = useState(false);
  const [progresInput, setProgresInput] = useState(0);
  const [checkedInstruksi, setCheckedInstruksi] = useState([]);
  const [lockedInstruksi, setLockedInstruksi] = useState([]);

  useEffect(() => { fetchTugas(); }, []);

  useEffect(() => {
    let interval;
    if (isTimerRunning && timerStartTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsedSeconds = Math.floor((now - timerStartTime) / 1000);
        setTimer(elapsedSeconds);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerStartTime]);

  const fetchTugas = async () => {
    try {
      const response = await tugasService.getAll();
      setTugas(response.data.filter(t => t.karyawan_id));
    } catch (error) {
      console.error("Error fetching tugas:", error);
    } finally {
      setLoading(false);
    }
  };

  const FILTER_TABS = ["Semua", "Progress", "Menunggu Review", "Revisi", "Selesai"];

  const filteredTugas = filter === "Semua" ? tugas : tugas.filter(t => {
    if (filter === "Progress")        return [WORKFLOW.ASSIGNED, WORKFLOW.WAITING_CLARIFICATION, WORKFLOW.CLARIFIED, WORKFLOW.ACKNOWLEDGED, WORKFLOW.IN_PROGRESS].includes(t.workflow_status);
    if (filter === "Menunggu Review") return [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW, WORKFLOW.REVISION_SUBMITTED].includes(t.workflow_status);
    if (filter === "Revisi")          return [WORKFLOW.REVISION_REQUIRED, WORKFLOW.REVISION_IN_PROGRESS].includes(t.workflow_status);
    if (filter === "Selesai")         return t.workflow_status === WORKFLOW.COMPLETED;
    return true;
  });

  /* ── Open modal ── */
  const openModal = async (tugasItem) => {
    try {
      const response = await tugasService.getAll();
      const all = response.data.filter(t => t.karyawan_id);
      const latest = all.find(t => t.tugas_id === tugasItem.tugas_id);
      if (latest) tugasItem = latest;
    } catch { /* gunakan data lokal jika fetch gagal */ }

    setSelectedTugas(tugasItem);
    setCatatanInput(tugasItem.catatan_karyawan || "");
    setKlarifikasiInput("");
    setShowFullClarificationHistory(false); // RESET to show recent on new modal open
    
    // Setup timer berdasarkan status dan waktu dari database
    const baseElapsedTime = tugasItem.elapsed_time || 0;
    const isTaskInProgress = isInProgress(tugasItem.workflow_status);
    
    if (isTaskInProgress) {
      // Jika task sedang in progress, hitung waktu dari started_at
      const startedAt = tugasItem.started_at || tugasItem.revision_started_at;
      if (startedAt) {
        const startTime = new Date(startedAt).getTime();
        const now = Date.now();
        const sessionElapsed = Math.floor((now - startTime) / 1000);
        const totalElapsed = baseElapsedTime + sessionElapsed;
        setTimer(totalElapsed);
        setTimerStartTime(startTime);
        setIsTimerRunning(true);
        console.log('Timer setup:', { baseElapsedTime, sessionElapsed, totalElapsed, startedAt });
      } else {
        setTimer(baseElapsedTime);
        setTimerStartTime(Date.now() - (baseElapsedTime * 1000));
        setIsTimerRunning(true);
      }
    } else {
      // Jika task tidak in progress, tampilkan waktu terakhir
      setTimer(baseElapsedTime);
      setTimerStartTime(null);
      setIsTimerRunning(false);
    }

    // Use backend progress directly
    setProgresInput(tugasItem.progres || 0);

    // Inisialisasi checklist dari progress_harian yang sudah tersimpan
    const savedChecklist = [];
    if (tugasItem.progress_harian?.length > 0 && tugasItem.instruksi?.length > 0) {
      tugasItem.progress_harian.forEach(p => {
        if (p.checklist_selesai) {
          const list = Array.isArray(p.checklist_selesai)
            ? p.checklist_selesai
            : JSON.parse(p.checklist_selesai);
          list.forEach(idx => { if (!savedChecklist.includes(idx)) savedChecklist.push(idx); });
        }
      });
    }
    setCheckedInstruksi(savedChecklist);
    setLockedInstruksi(savedChecklist);
    setProjectFile(null);
    setReadyToSubmit(false);
    setShowModal(true);
  };

  const closeModal = () => {
    // JANGAN reset timer dan isTimerRunning - biarkan tetap jalan di background
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput(0);
    setCatatanInput("");
    setKlarifikasiInput("");
    setCheckedInstruksi([]);
    setLockedInstruksi([]);
    setBuktiFile(null);
    setProjectFile(null);
    setReadyToSubmit(false);
    setShowFullClarificationHistory(false);
  };

  /* ── Actions ── */
  const handleAcknowledge = async () => {
    if (!selectedTugas) return;
    setIsAcknowledging(true);
    try {
      await tugasService.acknowledge(selectedTugas.tugas_id, { catatan_klarifikasi: klarifikasiInput });
      showSuccess("Tugas berhasil dikonfirmasi!");
      fetchTugas();
      closeModal();
    } catch (error) {
      showError(error.response?.data?.message || "Gagal konfirmasi tugas");
    } finally { setIsAcknowledging(false); }
  };

  const handleRequestClarification = async () => {
    if (!selectedTugas) return;
    if (klarifikasiInput.trim().length < 10) { showError("Pertanyaan minimal 10 karakter"); return; }
    setIsClarifying(true);
    try {
      await tugasService.requestClarification(selectedTugas.tugas_id, { catatan_klarifikasi: klarifikasiInput });
      showSuccess("Permintaan klarifikasi berhasil dikirim ke mentor!");
      fetchTugas();
      closeModal();
    } catch (error) {
      showError(error.response?.data?.message || "Gagal mengirim klarifikasi");
    } finally { setIsClarifying(false); }
  };

  const handleStart = async () => {
    if (!selectedTugas) return;
    setIsSubmitting(true);
    try {
      await tugasService.start(selectedTugas.tugas_id);
      
      // Start timer dengan timestamp saat ini
      const startTime = Date.now();
      setTimerStartTime(startTime);
      setTimer(0);
      setIsTimerRunning(true);
      
      showSuccess("Tugas dimulai! Timer berjalan.");
      fetchTugas();
      closeModal();
    } catch (error) {
      showError(error.response?.data?.message || "Gagal memulai tugas");
    } finally { setIsSubmitting(false); }
  };

  /* Start revision (Revision Required → Revision In Progress) */
  const handleStartRevision = async () => {
    if (!selectedTugas) return;
    setIsSubmitting(true);
    try {
      // Call the same start endpoint; backend should detect revision phase
      await tugasService.startRevision
        ? tugasService.startRevision(selectedTugas.tugas_id)
        : tugasService.start(selectedTugas.tugas_id);
      
      // Start timer untuk revisi
      const startTime = Date.now();
      setTimerStartTime(startTime);
      setTimer(selectedTugas.elapsed_time || 0); // Lanjutkan dari waktu sebelumnya
      setIsTimerRunning(true);
      
      showSuccess("Revisi dimulai! Perbaiki sesuai catatan mentor.");
      fetchTugas();
      closeModal();
    } catch (error) {
      showError(error.response?.data?.message || "Gagal memulai revisi");
    } finally { setIsSubmitting(false); }
  };

  const handleUpdateProgress = async () => {
    if (!selectedTugas) return;
    if (!buktiFile) { showError("Bukti file wajib diupload!"); return; }
    const validTypes = [
      "image/jpeg","image/jpg","image/png","image/gif",
      "application/pdf","application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain",
    ];
    if (!validTypes.includes(buktiFile.type)) { showError("File harus berupa gambar, PDF, Word, Excel, atau teks!"); return; }
    if (buktiFile.size > 10 * 1024 * 1024)   { showError("Ukuran file maksimal 10MB!"); return; }

    try {
      showLoading("Menyimpan progress...");
      const formData = new FormData();
      formData.append("_method", "PUT");
      formData.append("progres", String(parseInt(progresInput)));
      formData.append("catatan_karyawan", catatanInput || "");
      formData.append("bukti_file", buktiFile, buktiFile.name);
      formData.append("elapsed_time", String(timer));
      if (checkedInstruksi.length > 0)
        formData.append("checklist_selesai", JSON.stringify(checkedInstruksi));

      await tugasService.updateProgress(selectedTugas.tugas_id, formData);

      const response = await tugasService.getAll();
      const userTugas = response.data.filter(t => t.karyawan_id);
      setTugas(userTugas);
      const updated = userTugas.find(t => t.tugas_id === selectedTugas.tugas_id);
      if (updated) {
        const safeUpdated = {
          ...updated,
          workflow_status: selectedTugas.workflow_status, // jangan ikut backend jika berubah
        };
        setSelectedTugas(safeUpdated);
        // Hitung ulang progresInput dari checklist (bukan nilai backend)
        const total = safeUpdated.instruksi?.length || 0;
        if (total > 0) {
          setProgresInput(Math.round((checkedInstruksi.length / total) * 100));
        } else {
          setProgresInput(updated.progres ?? progresInput);
        }
        setLockedInstruksi(checkedInstruksi);
        setBuktiFile(null);
      }
      showSuccess("Progress berhasil diperbarui!");
    } catch (error) {
      const msg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(", ")
        : error.response?.data?.message || "Gagal memperbarui progress";
      showError(msg);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTugas) return;
    if (progresInput < 100) { showError("Progress harus 100% untuk submit!"); return; }
    if (!catatanInput.trim()) { showError("Catatan wajib diisi saat submit!"); return; }
    if (!projectFile) { showError("File project (ZIP/RAR) wajib diupload!"); return; }
    const ext = projectFile.name.split(".").pop().toLowerCase();
    if (!["zip","rar"].includes(ext)) { showError("File harus berformat ZIP atau RAR!"); return; }
    if (projectFile.size > 100 * 1024 * 1024) { showError("Ukuran file maksimal 100MB!"); return; }

    setIsSubmitting(true);
    const isRevision = selectedTugas.workflow_status === WORKFLOW.REVISION_IN_PROGRESS;
    try {
      const formData = new FormData();
      formData.append("catatan_karyawan", catatanInput);
      formData.append("project_file", projectFile, projectFile.name);
      formData.append("elapsed_time", String(timer));

      if (isRevision) {
        await revisionService.submitRevision(selectedTugas.tugas_id, formData);
      } else {
        await tugasService.submit(selectedTugas.tugas_id, formData);
      }
      
      // Stop timer setelah submit
      setIsTimerRunning(false);
      setTimerStartTime(null);
      
      showSuccess(isRevision ? "Revisi berhasil dikirim untuk review!" : "Tugas berhasil dikirim untuk review!");
      fetchTugas();
      closeModal();
    } catch (error) {
      showError(error.response?.data?.message || "Gagal mengirim tugas");
    } finally { setIsSubmitting(false); }
  };



  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  };

  /* ── Timeline items ── */
  const getTimelineItems = (t) => [
    { label: "Tugas Diterima",        time: t.created_at,        dot: "bg-slate-400" },
    t.acknowledged_at && { label: "Tugas Dikonfirmasi",          time: t.acknowledged_at,   dot: "bg-blue-400" },
    t.started_at      && { label: "Mulai Mengerjakan",           time: t.started_at,        dot: "bg-indigo-400" },
    t.submitted_at    && { label: "Tugas Disubmit",              time: t.submitted_at,      dot: "bg-orange-400" },
    t.reviewed_at     && { label: "Direview Mentor",             time: t.reviewed_at,       dot: "bg-amber-400" },
    t.revision_started_at && { label: "Mulai Revisi",            time: t.revision_started_at, dot: "bg-purple-400" },
    t.revision_submitted_at && { label: "Revisi Dikirim",        time: t.revision_submitted_at, dot: "bg-violet-400" },
    t.completed_at    && { label: "Tugas Selesai",               time: t.completed_at,      dot: "bg-emerald-400" },
  ].filter(Boolean);

  /* ── Card CTA button ── */
  const getCardCTA = (t) => {
    const s = t.workflow_status;
    if (t.status === 'Terlambat')             return { label: "Terlambat",          icon: AlertCircle,  style: "bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100" };
    if (s === WORKFLOW.ASSIGNED)             return { label: "Konfirmasi Tugas",   icon: CheckCircle2, style: "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100" };
    if (s === WORKFLOW.WAITING_CLARIFICATION) return { label: "Menunggu Jawaban",  icon: Clock,        style: "bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100" };
    if (s === WORKFLOW.CLARIFIED)            return { label: "Lihat Jawaban",      icon: CheckCircle2, style: "bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100" };
    if (s === WORKFLOW.ACKNOWLEDGED)         return { label: "Mulai Tugas",        icon: PlayCircle,   style: "bg-blue-50 text-[#4F80FF] border border-blue-100 hover:bg-blue-100" };
    if (s === WORKFLOW.IN_PROGRESS)          return { label: "Update Progress",    icon: PlayCircle,   style: "bg-blue-50 text-[#4F80FF] border border-blue-100 hover:bg-blue-100" };
    if (s === WORKFLOW.SUBMITTED)            return { label: "Lihat Detail",       icon: Eye,          style: "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100" };
    if (s === WORKFLOW.UNDER_REVIEW)         return { label: "Menunggu Review",    icon: Clock,        style: "bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100" };
    if (s === WORKFLOW.REVISION_REQUIRED)    return { label: "Lihat Revisi",       icon: RotateCcw,    style: "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100" };
    if (s === WORKFLOW.REVISION_IN_PROGRESS) return { label: "Lanjutkan Revisi",   icon: RefreshCw,    style: "bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100" };
    if (s === WORKFLOW.REVISION_SUBMITTED)   return { label: "Lihat Detail",       icon: Eye,          style: "bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100" };
    if (s === WORKFLOW.COMPLETED)            return { label: "Lihat Hasil",        icon: Star,         style: "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100" };
    return { label: "Lihat Detail", icon: Eye, style: "bg-slate-50 text-slate-600 border border-slate-200" };
  };

  /* ── Modal content ── */
  const renderModalContent = () => {
    if (!selectedTugas) return null;
    const s = selectedTugas.workflow_status;
    const timelineItems = getTimelineItems(selectedTugas);

    return (
      <div className="px-6 py-5 space-y-4">
        {/* Workflow stepper */}
        <WorkflowStepper status={s} />

        {/* Informasi Tugas */}
        <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-3">Informasi Tugas</p>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{selectedTugas.deskripsi_tugas}</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Mentor</p>
              <p className="text-sm font-semibold text-slate-700">{selectedTugas.mentor?.nama}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Prioritas</p>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${PRIORITY_STYLE[selectedTugas.prioritas] || "bg-slate-100 text-slate-500"}`}>
                {selectedTugas.prioritas}
              </span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Deadline</p>
              <p className="text-xs font-medium text-slate-600">
                {new Date(selectedTugas.deadline).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Status</p>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[s] || "bg-slate-100 text-slate-500"}`}>
                {STATUS_LABEL[s] || s}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">Progres</p>
              <span className={`text-sm font-extrabold ${isRevisionPhase(s) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                {isInProgress(s) ? progresInput : (selectedTugas.progres || 0)}%
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${
                isRevisionPhase(s) ? "bg-gradient-to-r from-purple-500 to-violet-600" : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]"
              }`} style={{ width: `${isInProgress(s) ? progresInput : (selectedTugas.progres || 0)}%` }} />
            </div>
          </div>
        </div>

        {/* Instruksi Kerja */}
        {selectedTugas.instruksi?.length > 0 && (
          <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Instruksi Kerja</p>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg
                ${s === WORKFLOW.COMPLETED ? "bg-emerald-100 text-emerald-600" : "bg-blue-50 text-[#4F80FF]"}`}>
                {s === WORKFLOW.COMPLETED
                  ? `${selectedTugas.instruksi.length}/${selectedTugas.instruksi.length} selesai`
                  : `${checkedInstruksi.length}/${selectedTugas.instruksi.length} selesai`}
              </span>
            </div>
            <div className="space-y-2">
              {selectedTugas.instruksi.map((instruksi, idx) => {
                const isDone = s === WORKFLOW.COMPLETED || checkedInstruksi.includes(idx);
                const isLocked = lockedInstruksi.includes(idx);
                return (
                  <label key={idx} className={`flex items-start gap-3 cursor-pointer group ${
                    isLocked ? "opacity-60 cursor-not-allowed" : ""
                  }`}>
                    <input
                      type="checkbox"
                      checked={isDone}
                      disabled={isLocked || s === WORKFLOW.COMPLETED || !isInProgress(s)}
                      onChange={() => {
                        if (isLocked) return;
                        const newChecked = checkedInstruksi.includes(idx)
                          ? checkedInstruksi.filter(i => i !== idx)
                          : [...checkedInstruksi, idx];
                        const total = selectedTugas.instruksi.length;
                        setCheckedInstruksi(newChecked);
                        setProgresInput(Math.round((newChecked.length / total) * 100));
                      }}
                      className="mt-0.5 flex-shrink-0 accent-[#4F80FF]"
                    />
                    <span className={`text-xs leading-relaxed ${
                      isDone ? "line-through text-slate-400" : "text-slate-700"
                    }`}>
                      {instruksi}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Banner Reassign - tugas pernah dikerjakan orang lain */}
        {selectedTugas.riwayat_reassign && (() => {
          const r = typeof selectedTugas.riwayat_reassign === 'string'
            ? JSON.parse(selectedTugas.riwayat_reassign)
            : selectedTugas.riwayat_reassign;
          return (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4 flex items-start gap-3">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-amber-100 flex-shrink-0">
                <AlertCircle size={16} className="text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-amber-700 mb-2">⚠️ Tugas Ini Pernah Ditugaskan Sebelumnya</p>
                <div className="bg-white/70 rounded-xl px-3 py-2.5 border border-amber-100 space-y-1.5">
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Dikerjakan oleh:</span> {r.karyawan_sebelumnya}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Progress terakhir:</span> {r.progres_terakhir}%
                  </p>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Deadline sebelumnya:</span> {r.deadline_sebelumnya}
                  </p>
                  {r.catatan_karyawan && r.catatan_karyawan !== 'Tidak ada catatan' && (
                    <p className="text-[11px] text-slate-600">
                      <span className="font-semibold">Catatan:</span> {r.catatan_karyawan}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Ditugaskan ulang:</span> {r.tanggal_reassign}
                  </p>
                  <p className="text-[11px] text-rose-600 font-semibold">
                    ⏰ {r.alasan}
                  </p>
                </div>
                <p className="text-[11px] text-amber-600 mt-2 font-semibold">
                  Harap selesaikan tugas ini sebelum deadline yang telah ditetapkan.
                </p>
              </div>
            </div>
          );
        })()}

        {/* Banner Terlambat */}
        {selectedTugas.status === 'Terlambat' && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-4 flex items-start gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-100 flex-shrink-0">
              <AlertCircle size={16} className="text-rose-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-rose-700 mb-1">⏰ Tugas Terlambat Dikumpulkan</p>
              <p className="text-xs text-rose-600 leading-relaxed">
                Tugas ini tidak dikumpulkan sebelum deadline. Sistem otomatis mengirimkan tugas ini ke mentor. Tunggu tindakan lebih lanjut dari mentor.
              </p>
              {selectedTugas.deadline && (
                <p className="text-[10px] text-rose-400 mt-1">
                  Deadline: {new Date(selectedTugas.deadline).toLocaleString('id-ID')}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Mentor note (shown in revision phase and if mentor left a note) */}
        {s === WORKFLOW.REVISION_REQUIRED && <RevisionBanner task={selectedTugas} />}

        {/* Mentor note for non-revision (general) */}
        {selectedTugas.catatan_mentor && ![WORKFLOW.REVISION_REQUIRED, WORKFLOW.COMPLETED].includes(s) && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-amber-100">
                <AlertCircle size={12} className="text-amber-600" />
              </div>
              <p className="text-[10px] text-amber-600 uppercase tracking-[0.15em] font-bold">Catatan Mentor</p>
            </div>
            <p className="text-sm text-amber-700 italic">"{selectedTugas.catatan_mentor}"</p>
          </div>
        )}

                {/* Riwayat Klarifikasi dengan Mentor */}
        <ClarificationChat selectedTugas={selectedTugas} workflowStatus={s} />

        {/* ── STATE-SPECIFIC PANELS ── */}

        {/* ASSIGNED: Confirm task */}
        {s === WORKFLOW.ASSIGNED && (
          <div className="space-y-4">
            {/* Textarea Klarifikasi */}
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-2">
                Klarifikasi <span className="normal-case text-slate-300">(Opsional)</span>
              </p>
              <textarea
                value={klarifikasiInput}
                onChange={(e) => setKlarifikasiInput(e.target.value)}
                placeholder="Ada pertanyaan tentang tugas ini? Jelaskan di sini..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all duration-200 resize-none"
                rows={4}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Kosongkan jika sudah paham dan siap mengerjakan tugas
              </p>
            </div>

            {/* Tombol Pilihan */}
            <div className="flex gap-2">
              {/* Tombol 1: Konfirmasi Langsung (tanpa klarifikasi) */}
              <button
                onClick={handleAcknowledge}
                disabled={isAcknowledging || klarifikasiInput.trim().length > 0}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-md shadow-emerald-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
                {isAcknowledging ? (
                  <><Loader2 size={14} className="animate-spin" /> Memproses...</>
                ) : (
                  <><CheckCircle2 size={14} /> Konfirmasi Tugas</>
                )}
              </button>

              {/* Tombol 2: Minta Klarifikasi */}
              <button
                onClick={handleRequestClarification}
                disabled={isClarifying || klarifikasiInput.trim().length < 10}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-md shadow-orange-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
                {isClarifying ? (
                  <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
                ) : (
                  <><AlertCircle size={14} /> Minta Klarifikasi</>
                )}
              </button>
            </div>

            {/* Helper text */}
            {klarifikasiInput.trim().length > 0 && klarifikasiInput.trim().length < 10 && (
              <p className="text-[10px] text-amber-600 text-center">
                Pertanyaan minimal 10 karakter
              </p>
            )}
          </div>
        )}

        {/* ACKNOWLEDGED: Start task */}
        {s === WORKFLOW.ACKNOWLEDGED && (
          <button onClick={handleStart} disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#6B6EFF] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
            {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Memproses...</> : <><PlayCircle size={14} /> Mulai Mengerjakan</>}
          </button>
        )}

        {/* WAITING CLARIFICATION: Menunggu jawaban mentor */}
        {s === WORKFLOW.WAITING_CLARIFICATION && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl px-4 py-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-orange-100 flex-shrink-0 mt-0.5">
                <Clock size={16} className="text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-orange-700 mb-1">Menunggu Jawaban Mentor</p>
                <p className="text-sm text-orange-600 leading-relaxed mb-2">
                  Pertanyaan Anda telah dikirim. Mentor akan segera menjawab.
                </p>
                
                {/* Tampilkan pertanyaan yang dikirim */}
                <div className="bg-white/60 rounded-xl px-3 py-2 border border-orange-100">
                  <p className="text-[10px] text-orange-400 uppercase tracking-[0.12em] font-bold mb-1">
                    Pertanyaan Anda:
                  </p>
                  <p className="text-sm text-slate-700">
                    "{selectedTugas.catatan_klarifikasi}"
                  </p>
                </div>

                {selectedTugas.clarification_requested_at && (
                  <p className="text-[10px] text-orange-400 mt-1.5">
                    Dikirim: {new Date(selectedTugas.clarification_requested_at).toLocaleString('id-ID')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CLARIFIED: Klarifikasi sudah dijawab */}
        {s === WORKFLOW.CLARIFIED && (
          <div className="space-y-4">
            {/* Form untuk pertanyaan lanjutan (jika masih belum paham) */}
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-2">
                Masih Ada Pertanyaan? <span className="normal-case text-slate-300">(Opsional)</span>
              </p>
              <textarea
                value={klarifikasiInput}
                onChange={(e) => setKlarifikasiInput(e.target.value)}
                placeholder="Jika masih belum paham, tulis pertanyaan lanjutan di sini..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all duration-200 resize-none"
                rows={3}
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Kosongkan jika sudah paham dan siap mengerjakan tugas
              </p>
            </div>

            {/* Tombol Pilihan */}
            <div className="flex gap-2">
              {/* Tombol 1: Konfirmasi (Sudah Paham) */}
              <button
                onClick={handleAcknowledge}
                disabled={isAcknowledging || klarifikasiInput.trim().length > 0}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-md shadow-emerald-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
                {isAcknowledging ? (
                  <><Loader2 size={14} className="animate-spin" /> Memproses...</>
                ) : (
                  <><CheckCircle2 size={14} /> Konfirmasi Tugas (Sudah Paham)</>
                )}
              </button>

              {/* Tombol 2: Bertanya Lagi */}
              <button
                onClick={handleRequestClarification}
                disabled={isClarifying || klarifikasiInput.trim().length < 10}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold shadow-md shadow-orange-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
                {isClarifying ? (
                  <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
                ) : (
                  <><AlertCircle size={14} /> Bertanya Lagi</>
                )}
              </button>
            </div>

            {/* Helper text */}
            {klarifikasiInput.trim().length > 0 && klarifikasiInput.trim().length < 10 && (
              <p className="text-[10px] text-amber-600 text-center">
                Pertanyaan minimal 10 karakter
              </p>
            )}
          </div>
        )}

        {/* IN PROGRESS / REVISION IN PROGRESS: Update progress harian */}
        {(s === WORKFLOW.IN_PROGRESS || s === WORKFLOW.REVISION_IN_PROGRESS) && !readyToSubmit && (
          <>
            <ProgressEditPanel
              task={selectedTugas}
              timer={timer}
              progresInput={progresInput}
              catatanInput={catatanInput}
              buktiFile={buktiFile}
              checkedInstruksi={checkedInstruksi}
              notification={notification}
              setCatatanInput={setCatatanInput}
              setBuktiFile={setBuktiFile}
              handleUpdateProgress={handleUpdateProgress}
              formatTime={formatTime}
            />
            {/* Tombol lanjut ke pengumpulan */}
            {progresInput >= 100 && (
              <div className={`rounded-2xl px-4 py-4 border
                ${isRevisionPhase(s) ? "bg-purple-50 border-purple-200" : "bg-emerald-50 border-emerald-200"}`}>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={15} className={isRevisionPhase(s) ? "text-purple-600" : "text-emerald-600"} />
                  <p className={`text-xs font-bold ${isRevisionPhase(s) ? "text-purple-700" : "text-emerald-700"}`}>
                    Semua instruksi selesai!
                  </p>
                </div>
                <p className={`text-xs mb-3 ${isRevisionPhase(s) ? "text-purple-600" : "text-emerald-600"}`}>
                  Pastikan kamu sudah menyimpan progress harian terlebih dahulu, lalu lanjutkan ke pengumpulan project.
                </p>
                <button
                  onClick={() => setReadyToSubmit(true)}
                  className={`w-full py-2.5 rounded-xl text-white text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2
                    ${isRevisionPhase(s)
                      ? "bg-gradient-to-r from-purple-500 to-violet-600 shadow-purple-200"
                      : "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-200"}`}>
                  <Send size={14} />
                  {isRevisionPhase(s) ? "Lanjut ke Pengumpulan Revisi" : "Lanjut ke Pengumpulan Project"}
                </button>
              </div>
            )}
          </>
        )}

        {/* Pengumpulan project — hanya muncul setelah karyawan klik tombol lanjut */}
        {(s === WORKFLOW.IN_PROGRESS || s === WORKFLOW.REVISION_IN_PROGRESS) && readyToSubmit && (
          <>
            {/* Tombol kembali ke progress */}
            <button
              onClick={() => setReadyToSubmit(false)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors mb-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              Kembali ke Progress
            </button>
            <SubmitPanel
              task={selectedTugas}
              projectFile={projectFile}
              catatanInput={catatanInput}
              isSubmitting={isSubmitting}
              setProjectFile={setProjectFile}
              setCatatanInput={setCatatanInput}
              handleSubmit={handleSubmit}
            />
          </>
        )}

        {/* SUBMITTED / UNDER REVIEW / REVISION SUBMITTED */}
        {isWaitingReview(s) && <WaitingReviewBanner task={selectedTugas} />}

        {/* Tampilkan file project yang sudah dikumpulkan untuk semua status yang sudah submit */}
        {(isWaitingReview(s) || s === WORKFLOW.COMPLETED) && selectedTugas.project_file && (
          <div className={`rounded-2xl px-4 py-4 border
            ${s === WORKFLOW.REVISION_SUBMITTED ? "bg-violet-50 border-violet-200" : 
              s === WORKFLOW.COMPLETED ? "bg-emerald-50 border-emerald-200" :
              "bg-slate-50 border-slate-100"}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 flex items-center justify-center rounded-xl
                ${s === WORKFLOW.COMPLETED ? "bg-gradient-to-br from-emerald-500 to-teal-500" :
                  s === WORKFLOW.REVISION_SUBMITTED ? "bg-gradient-to-br from-violet-500 to-purple-600" :
                  "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]"}`}>
                <FileText size={14} className="text-white" />
              </div>
              <div>
                <p className={`text-xs font-extrabold
                  ${s === WORKFLOW.COMPLETED ? "text-emerald-700" :
                    s === WORKFLOW.REVISION_SUBMITTED ? "text-violet-700" :
                    "text-slate-700"}`}>
                  {s === WORKFLOW.COMPLETED ? "📁 Hasil Pengerjaan Final" :
                   s === WORKFLOW.REVISION_SUBMITTED ? "📁 File Project Revisi" :
                   "📁 File Project Dikumpulkan"}
                </p>
                <p className="text-[10px] text-slate-400">
                  {s === WORKFLOW.COMPLETED ? "Project yang telah disetujui mentor" :
                   s === WORKFLOW.REVISION_SUBMITTED ? "Revisi yang sudah dikirim" :
                   "Sudah dikirim ke mentor"}
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-3 rounded-xl px-3 py-3 border
              ${s === WORKFLOW.COMPLETED ? "bg-white border-emerald-100" :
                s === WORKFLOW.REVISION_SUBMITTED ? "bg-white border-violet-100" :
                "bg-white border-slate-100"}`}>
              <div className={`w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0
                ${s === WORKFLOW.COMPLETED ? "bg-emerald-100" :
                  s === WORKFLOW.REVISION_SUBMITTED ? "bg-violet-100" :
                  "bg-blue-50"}`}>
                <FileText size={16} className={
                  s === WORKFLOW.COMPLETED ? "text-emerald-600" :
                  s === WORKFLOW.REVISION_SUBMITTED ? "text-violet-600" :
                  "text-[#4F80FF]"
                } />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 truncate">{selectedTugas.project_file}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[10px] text-slate-400">
                    {selectedTugas.project_file.split(".").pop().toUpperCase()}
                  </p>
                  {selectedTugas.submitted_at && (
                    <span className="text-[10px] text-slate-400">•</span>
                  )}
                  {selectedTugas.submitted_at && (
                    <p className="text-[10px] text-slate-400">
                      Dikirim: {new Date(selectedTugas.submitted_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
                {s === WORKFLOW.COMPLETED && selectedTugas.skor && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-emerald-600 font-semibold">✅ Disetujui</span>
                    <span className="text-[10px] text-slate-400">•</span>
                    <span className="text-[10px] text-emerald-600 font-bold">Skor: {selectedTugas.skor}/100</span>
                  </div>
                )}
              </div>
              <a
                href={`http://localhost:8000/uploads/project/${selectedTugas.project_file}`}
                download
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold rounded-lg transition-all flex-shrink-0
                  ${s === WORKFLOW.COMPLETED ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-700" :
                    s === WORKFLOW.REVISION_SUBMITTED ? "bg-violet-100 hover:bg-violet-200 text-violet-700" :
                    "bg-slate-100 hover:bg-slate-200 text-slate-600"}`}>
                <Upload size={10} className="rotate-180" /> Unduh
              </a>
            </div>
          </div>
        )}

        {/* REVISION REQUIRED: Start revision */}
        {s === WORKFLOW.REVISION_REQUIRED && (
          <button onClick={handleStartRevision} disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-violet-600 text-white text-sm font-semibold shadow-md shadow-purple-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none">
            {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Memproses...</> : <><RefreshCw size={14} /> Mulai Perbaikan</>}
          </button>
        )}

        {/* COMPLETED */}
        {s === WORKFLOW.COMPLETED && <CompletedBanner task={selectedTugas} />}

        {/* Daily progress history */}
        {selectedTugas.progress_harian?.length > 0 && (
          <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">
                Dokumentasi Progress Harian ({selectedTugas.progress_harian.length})
              </p>
              {/* Total waktu kecil di header */}
              {selectedTugas.progress_harian.some(p => p.elapsed_time > 0) && (
                <span className="text-[9px] text-slate-400 font-semibold">
                  Total: {formatTime(selectedTugas.progress_harian.reduce((s, p) => s + (p.elapsed_time || 0), 0))}
                </span>
              )}
            </div>
            <div className="space-y-3 max-h-[420px] overflow-y-auto">
              {selectedTugas.progress_harian.map((progress, index) => {
                // Deteksi tipe file dari ekstensi (robust terhadap nama file apapun)
                const buktiExt = progress.bukti_file
                  ? progress.bukti_file.split(".").pop().toLowerCase().trim()
                  : "";
                const isImg = ["jpg","jpeg","png","gif","webp","bmp","svg"].includes(buktiExt);
                return (
                  <div key={index} className={`bg-white rounded-2xl border overflow-hidden
                    ${isRevisionPhase(s) ? "border-purple-100" : "border-slate-100"}`}>

                    {/* ── Header entry ── */}
                    <div className={`flex items-center justify-between px-3 py-2.5 border-b
                      ${isRevisionPhase(s) ? "bg-purple-50 border-purple-100" : "bg-slate-50 border-slate-100"}`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 flex items-center justify-center rounded-lg text-[9px] font-extrabold text-white
                          ${isRevisionPhase(s)
                            ? "bg-gradient-to-br from-purple-500 to-violet-600"
                            : "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]"}`}>
                          {index + 1}
                        </div>
                        <p className="text-xs font-bold text-slate-700">Hari {progress.hari_ke}</p>
                        <p className="text-[10px] text-slate-400">{new Date(progress.created_at).toLocaleString("id-ID")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* Waktu pengerjaan sesi ini */}
                        {progress.elapsed_time > 0 && (
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold
                            ${isRevisionPhase(s) ? "bg-purple-100 text-purple-700" : "bg-blue-50 text-[#4F80FF]"}`}>
                            <Timer size={9} />
                            {formatTime(progress.elapsed_time)}
                          </span>
                        )}
                        <span className={`text-xs font-extrabold ${isRevisionPhase(s) ? "text-purple-600" : "text-[#4F80FF]"}`}>
                          {progress.progress_persen}%
                        </span>
                      </div>
                    </div>

                    {/* ── Catatan ── */}
                    <div className="px-3 pt-2.5 pb-2">
                      <p className="text-[11px] text-slate-500 leading-relaxed">{progress.catatan}</p>
                    </div>

                    {/* ── Dokumentasi: Gambar atau File ── */}
                    {progress.bukti_file && (
                      <div className="px-3 pb-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-[9px] text-slate-400 uppercase tracking-[0.12em] font-bold">
                            Dokumentasi
                          </p>
                          <span className="text-[9px] text-slate-300 truncate max-w-[160px]">
                            {progress.bukti_file}
                          </span>
                        </div>
                        {isImg ? (
                          /* Tampilkan gambar inline */
                          <div className="relative group rounded-xl overflow-hidden border border-slate-100 cursor-pointer"
                            onClick={() => window.open(`http://localhost:8000/uploads/bukti/${progress.bukti_file}`, "_blank")}>
                            <img
                              src={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                              alt={`Dokumentasi Hari ${progress.hari_ke}`}
                              className="w-full object-cover max-h-48 hover:scale-[1.02] transition-transform duration-200"
                              onError={(e) => {
                                // Jika gambar gagal load, ganti jadi file card
                                e.currentTarget.parentElement.parentElement.innerHTML =
                                  `<a href="http://localhost:8000/uploads/bukti/${progress.bukti_file}" target="_blank"
                                    class="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition-all">
                                    <div class="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F80FF" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                    </div>
                                    <div>
                                      <p class="text-xs font-semibold text-slate-700">${progress.bukti_file}</p>
                                      <p class="text-[10px] text-slate-400">Klik untuk buka</p>
                                    </div>
                                  </a>`;
                              }}
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200 flex items-center justify-center">
                              <Eye size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                            </div>
                          </div>
                        ) : (
                          /* Tampilkan file card untuk PDF/Word/Excel/dll */
                          <a href={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                            target="_blank" rel="noreferrer"
                            className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition-all duration-200 group">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 flex-shrink-0">
                              <FileText size={14} className="text-[#4F80FF]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-700 truncate">{progress.bukti_file}</p>
                              <p className="text-[10px] text-slate-400">
                                {progress.bukti_file.split(".").pop().toUpperCase()} · Klik untuk buka
                              </p>
                            </div>
                            <Upload size={12} className="text-slate-400 rotate-180 group-hover:text-[#4F80FF] transition-colors flex-shrink-0" />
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

        {/* Timeline */}
        <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-3">Riwayat Aktivitas</p>
          <div className="space-y-3 max-h-44 overflow-y-auto">
            {timelineItems.map((item, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${item.dot}`} />
                <div>
                  <p className="text-xs font-semibold text-slate-700">{item.label}</p>
                  <p className="text-[10px] text-slate-400">{new Date(item.time).toLocaleString("id-ID")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  /* ── Summary counts for filter tabs ── */
  const getFilterCount = (f) => {
    if (f === "Semua") return tugas.length;
    if (f === "Progress") return tugas.filter(t => [WORKFLOW.ASSIGNED, WORKFLOW.WAITING_CLARIFICATION, WORKFLOW.CLARIFIED, WORKFLOW.ACKNOWLEDGED, WORKFLOW.IN_PROGRESS].includes(t.workflow_status)).length;
    if (f === "Menunggu Review") return tugas.filter(t => [WORKFLOW.SUBMITTED, WORKFLOW.UNDER_REVIEW, WORKFLOW.REVISION_SUBMITTED].includes(t.workflow_status)).length;
    if (f === "Revisi") return tugas.filter(t => [WORKFLOW.REVISION_REQUIRED, WORKFLOW.REVISION_IN_PROGRESS].includes(t.workflow_status)).length;
    if (f === "Selesai") return tugas.filter(t => t.workflow_status === WORKFLOW.COMPLETED).length;
    return 0;
  };

  /* ─────────────────────── RENDER ─────────────────────── */
  return (
    <div className="flex min-h-screen bg-[#F0F4F8]"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      <KaryawanSidebar />

      <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
        <div className="mb-7">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Karyawan</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Tugas Saya</h1>
        </div>

        {/* Filter tabs with counts */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {FILTER_TABS.map((tab) => {
            const count = getFilterCount(tab);
            const isRevisionTab = tab === "Revisi";
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5
                  ${filter === tab
                    ? isRevisionTab
                      ? "bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-md shadow-purple-200"
                      : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white shadow-md shadow-blue-200"
                    : "bg-white text-slate-500 hover:text-[#4F80FF] hover:bg-blue-50 border border-slate-200"}`}>
                {tab}
                {count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold
                    ${filter === tab ? "bg-white/25 text-white" : isRevisionTab ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-500"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Task list */}
        {loading ? (
          <div className="flex items-center gap-3 py-16 justify-center">
            <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
            <span className="text-sm text-slate-500 font-medium">Memuat tugas...</span>
          </div>
        ) : filteredTugas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100">
              <FileText size={24} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-400 font-medium">
              Tidak ada tugas{filter !== "Semua" && ` pada tab "${filter}"`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredTugas.map((t) => {
              const cta = getCardCTA(t);
              const CtaIcon = cta.icon;
              const isRev = isRevisionPhase(t.workflow_status);

              return (
                <div key={t.tugas_id}
                  className={`bg-white rounded-2xl px-5 py-5 shadow-sm border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5
                    ${t.status === 'Terlambat'
                      ? 'border-rose-200 border-l-4 border-l-rose-500'
                      : 'border-slate-100 ' + (CARD_ACCENT[t.workflow_status] || '')}`}
                  style={{ minHeight: "200px" }}>

                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="text-sm font-bold text-slate-800 leading-snug flex-1" style={{ minWidth: 0 }}>
                      {t.judul_tugas}
                    </h2>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[t.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                        {STATUS_LABEL[t.workflow_status] || t.workflow_status}
                      </span>
                      {/* Revision indicator badge */}
                      {isRev && (
                        <span className="px-1.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-500 text-[9px] font-bold rounded-md flex items-center gap-0.5">
                          <RotateCcw size={8} /> REVISI
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-3" style={{ minHeight: "36px" }}>
                    {t.deskripsi_tugas}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-400 mb-3 flex-wrap">
                    <span className="flex items-center gap-1"><User size={11} /> {t.mentor?.nama}</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {new Date(t.deadline).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${isRev ? "bg-gradient-to-r from-purple-500 to-violet-600" : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]"}`}
                        style={{ width: `${t.progres || 0}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold flex-shrink-0">{t.progres || 0}%</span>
                  </div>

                  {/* Project file indicator */}
                  {t.project_file && (
                    <div className={`flex items-center gap-2 mb-3 px-2.5 py-1.5 rounded-lg border
                      ${t.workflow_status === WORKFLOW.COMPLETED ? "bg-emerald-50 border-emerald-200" :
                        isRev ? "bg-violet-50 border-violet-200" :
                        "bg-blue-50 border-blue-200"}`}>
                      <FileText size={11} className={
                        t.workflow_status === WORKFLOW.COMPLETED ? "text-emerald-600" :
                        isRev ? "text-violet-600" :
                        "text-[#4F80FF]"
                      } />
                      <span className={`text-[10px] font-semibold
                        ${t.workflow_status === WORKFLOW.COMPLETED ? "text-emerald-700" :
                          isRev ? "text-violet-700" :
                          "text-[#4F80FF]"}`}>
                        {t.workflow_status === WORKFLOW.COMPLETED ? "✅ Project Selesai" :
                         isRev ? "📁 Project Revisi" :
                         "📁 Project Dikumpulkan"}
                      </span>
                    </div>
                  )}

                  {/* Revision mentor note preview */}
                  {t.workflow_status === WORKFLOW.REVISION_REQUIRED && t.catatan_mentor && (
                    <div className="bg-rose-50 border border-rose-100 rounded-xl px-3 py-2 mb-3 flex items-start gap-2">
                      <RotateCcw size={11} className="text-rose-400 mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] text-rose-600 line-clamp-2">{t.catatan_mentor}</p>
                    </div>
                  )}

                  {/* Badge terlambat */}
                  {t.status === 'Terlambat' && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mb-3 flex items-center gap-2">
                      <span className="text-[11px] text-rose-600 font-semibold">⏰ Tugas ini terlambat dikumpulkan — menunggu tindakan mentor</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${PRIORITY_STYLE[t.prioritas] || "bg-slate-100 text-slate-500"}`}>
                      {t.prioritas}
                    </span>
                    <button
                      onClick={() => openModal(t)}
                      className={`flex-1 max-w-[160px] py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${cta.style}`}>
                      <CtaIcon size={12} />
                      {cta.label}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Modal ── */}
      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-xl sm:max-w-2xl lg:max-w-3xl my-4 max-h-[95vh] overflow-y-auto shadow-2xl border border-slate-100">
            {/* Modal header */}
            <div className={`sticky top-0 bg-white px-6 pt-6 pb-4 border-b rounded-t-3xl z-10
              ${isRevisionPhase(selectedTugas.workflow_status) ? "border-purple-100" : "border-slate-100"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Detail Tugas</p>
                    {isRevisionPhase(selectedTugas.workflow_status) && (
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-600 text-[9px] font-bold rounded-md uppercase tracking-wide flex items-center gap-0.5">
                        <RotateCcw size={8} /> Revisi
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-800 leading-snug">{selectedTugas.judul_tugas}</h2>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold ${STATUS_STYLE[selectedTugas.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                    {STATUS_LABEL[selectedTugas.workflow_status] || selectedTugas.workflow_status}
                  </span>
                </div>
                <button onClick={closeModal}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors duration-200 flex-shrink-0">
                  <X size={15} />
                </button>
              </div>
            </div>

            {renderModalContent()}

            {/* Modal footer */}
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
              <button onClick={closeModal}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-all duration-200">
                Tutup
              </button>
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
    </div>
  );
};

export default TugasSaya;