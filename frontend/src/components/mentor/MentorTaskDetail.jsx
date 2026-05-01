import React, { useState, useEffect, useCallback } from 'react';
import { X, Clock, CheckCircle2, Loader2, FileText, TrendingUp, Send } from 'lucide-react';
import { tugasService } from '../../api/services';

const statusStyle = {
  "Completed":             "bg-emerald-100 text-emerald-700 border border-emerald-200",
  "In Progress":           "bg-blue-100 text-blue-700 border border-blue-200",
  "Revision Required":     "bg-rose-100 text-rose-700 border border-rose-200",
  "Submitted":             "bg-violet-100 text-violet-700 border border-violet-200",
  "Assigned":              "bg-amber-100 text-amber-700 border border-amber-200",
  "Under Review":          "bg-violet-100 text-violet-700 border border-violet-200",
  "Acknowledged":          "bg-orange-100 text-orange-700 border border-orange-200",
  "Waiting Clarification": "bg-blue-100 text-blue-700 border border-blue-200",
  "Clarified":             "bg-green-100 text-green-700 border border-green-200",
};

const MentorTaskDetail = ({ taskId, onClose }) => {
  const [task, setTask]               = useState(null);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [isSubmitting, setIsSubmitting]   = useState(false);

  const fetchTaskDetail = useCallback(async () => {
    try {
      const response    = await tugasService.getAll();
      const currentTask = response.data.find(t => t.tugas_id === parseInt(taskId));
      setTask(currentTask);
    } catch (error) {
      console.error('Error fetching task:', error);
    }
  }, [taskId]);

  useEffect(() => { fetchTaskDetail(); }, [fetchTaskDetail]);

  const handleSendRevision = async () => {
    if (!revisionNotes.trim()) return;
    setIsSubmitting(true);
    try {
      await tugasService.workflowReview(taskId, {
        catatan_mentor: revisionNotes,
        status: 'Revision Required'
      });
      setRevisionNotes('');
      fetchTaskDetail();
    } catch (error) {
      console.error('Gagal mengirim revisi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnswerClarification = async () => {
    if (!revisionNotes.trim()) return;
    setIsSubmitting(true);
    try {
      await tugasService.answerClarification(taskId, {
        jawaban_klarifikasi: revisionNotes
      });
      setRevisionNotes('');
      fetchTaskDetail();
    } catch (error) {
      console.error('Gagal mengirim jawaban klarifikasi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── Loading state ── */
  if (!task) return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl px-6 py-5 flex items-center gap-3 shadow-2xl border border-slate-100">
        <Loader2 size={18} className="animate-spin text-[#4F80FF]" />
        <p className="text-sm font-semibold text-slate-600">Mengambil data tugas...</p>
      </div>
    </div>
  );

  const canRevise        = task.workflow_status === 'Submitted';
  const revisionSent     = task.workflow_status === 'Revision Required';
  const revisionReceived = task.workflow_status === 'Revision Submitted';

  const labelCls = "block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1";

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto
        shadow-2xl border border-slate-100">

        {/* Header */}
        <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 rounded-t-3xl z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl
                bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-md shadow-blue-200">
                <FileText size={16} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Detail Tugas</p>
                <h2 className="text-base font-extrabold text-slate-800 leading-tight">{task.judul_tugas}</h2>
              </div>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-xl
                bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">

          {/* Deskripsi */}
          <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
            <p className={labelCls}>Deskripsi Pekerjaan</p>
            <p className="text-sm text-slate-600 leading-relaxed">{task.deskripsi_tugas}</p>
          </div>

          {/* Instruksi Kerja */}
          {task.instruksi && task.instruksi.length > 0 && (
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <p className={labelCls}>Instruksi Kerja</p>
              <div className="space-y-2">
                {task.instruksi.map((instruksi, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full
                      bg-[#4F80FF] text-white text-[10px] font-bold mt-0.5">
                      {index + 1}
                    </span>
                    <p className="text-sm text-slate-600 leading-relaxed">{instruksi}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Klarifikasi Section */}
          {(task.workflow_status === 'Waiting Clarification' || task.catatan_klarifikasi) && (
            <div className="bg-blue-50 rounded-2xl px-4 py-4 border border-blue-200">
              <p className={labelCls}>Klarifikasi dari Karyawan</p>
              <div className="bg-white rounded-xl px-3 py-3 border border-blue-100 mb-3">
                <p className="text-xs text-blue-600 font-semibold mb-1">Pertanyaan:</p>
                <p className="text-sm text-slate-700 leading-relaxed">{task.catatan_klarifikasi}</p>
              </div>
              
              {task.workflow_status === 'Waiting Clarification' && (
                <div>
                  <p className="text-xs text-blue-600 font-semibold mb-2">Jawaban Anda:</p>
                  <textarea
                    value={revisionNotes}
                    onChange={(e) => setRevisionNotes(e.target.value)}
                    placeholder="Berikan jawaban untuk klarifikasi karyawan..."
                    className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm
                      text-slate-700 placeholder-slate-300 resize-none mb-3
                      focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50
                      focus:bg-white transition-all duration-200"
                    rows={3}
                  />
                  <button onClick={handleAnswerClarification}
                    disabled={isSubmitting || !revisionNotes.trim()}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600
                      text-white text-sm font-semibold shadow-md shadow-blue-200
                      hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
                      flex items-center justify-center gap-2">
                    {isSubmitting
                      ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
                      : <><Send size={14} /> Kirim Jawaban Klarifikasi</>
                    }
                  </button>
                </div>
              )}
              
              {task.jawaban_klarifikasi && (
                <div className="bg-green-50 rounded-xl px-3 py-3 border border-green-100 mt-3">
                  <p className="text-xs text-green-600 font-semibold mb-1">Jawaban Anda:</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{task.jawaban_klarifikasi}</p>
                </div>
              )}
            </div>
          )}

          {/* Status & Progress */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp size={11} className="text-slate-400" />
                <p className={labelCls + " mb-0"}>Status</p>
              </div>
              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold
                ${statusStyle[task.workflow_status] || "bg-slate-100 text-slate-500"}`}>
                {task.workflow_status}
              </span>
            </div>
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <p className={labelCls}>Progress</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] h-full rounded-full transition-all duration-500"
                    style={{ width: `${task.progres || 0}%` }} />
                </div>
                <span className="text-sm font-extrabold text-[#4F80FF] flex-shrink-0">
                  {task.progres || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Form Revisi — hanya jika Submitted */}
          {canRevise && (
            <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
              <p className={labelCls}>Catatan Revisi untuk Karyawan</p>
              <textarea
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="Masukkan catatan revisi untuk karyawan..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm
                  text-slate-700 placeholder-slate-300 resize-none mb-3
                  focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50
                  focus:bg-white transition-all duration-200"
                rows={4}
              />
              <button onClick={handleSendRevision}
                disabled={isSubmitting || !revisionNotes.trim()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]
                  text-white text-sm font-semibold shadow-md shadow-blue-200
                  hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
                  flex items-center justify-center gap-2">
                {isSubmitting
                  ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
                  : <><Send size={14} /> Kirim Revisi ke Karyawan</>
                }
              </button>
            </div>
          )}

          {/* Revisi Terkirim */}
          {revisionSent && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4 flex items-center gap-3">
              <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-xl
                bg-gradient-to-br from-amber-400 to-orange-400">
                <Clock size={16} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] text-amber-600 uppercase tracking-[0.12em] font-bold mb-0.5">
                  Revisi Terkirim
                </p>
                <p className="text-sm text-amber-700 font-medium">Menunggu karyawan untuk merevisi</p>
              </div>
            </div>
          )}

          {/* Revisi Diterima */}
          {revisionReceived && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-4 flex items-center gap-3">
              <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-xl
                bg-gradient-to-br from-emerald-500 to-teal-500">
                <CheckCircle2 size={16} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] text-emerald-700 uppercase tracking-[0.12em] font-bold mb-0.5">
                  Revisi Diterima
                </p>
                <p className="text-sm text-emerald-700 font-medium">Karyawan telah mengirim ulang tugas</p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
          <button onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200
              text-slate-600 text-sm font-semibold transition-all duration-200">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default MentorTaskDetail;