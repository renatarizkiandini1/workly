import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { tugasService } from '../../api/services';

const RevisionTab = ({ tugas, onRevisionSubmit }) => {
  const [revisions, setRevisions]               = useState([]);
  const [selectedRevision, setSelectedRevision] = useState(null);
  const [revisionNotes, setRevisionNotes]       = useState('');
  const [isSubmitting, setIsSubmitting]         = useState(false);
  const [revisionStatus, setRevisionStatus]     = useState(null);

  const fetchRevisions = useCallback(async () => {
    try {
      const response     = await tugasService.getWorkflowHistory(tugas.tugas_id);
      const revisionData = response.data.filter(h => h.action === 'revision_sent');
      setRevisions(revisionData);
      if (revisionData.length > 0) setSelectedRevision(revisionData[revisionData.length - 1]);
      const submissions = response.data.filter(h => h.action === 'revision_submitted');
      if (submissions.length > 0) setRevisionStatus(submissions[submissions.length - 1]);
    } catch (error) {
      console.error('Error fetching revisions:', error);
    }
  }, [tugas.tugas_id]);

  useEffect(() => { fetchRevisions(); }, [fetchRevisions]);

  const handleSubmitRevision = async () => {
    if (!revisionNotes.trim()) return;
    setIsSubmitting(true);
    try {
      await tugasService.submit(tugas.tugas_id, {
        catatan_karyawan: revisionNotes,
        is_revision: true
      });
      setRevisionNotes('');
      fetchRevisions();
      onRevisionSubmit();
    } catch (error) {
      console.error('Gagal mengirim revisi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (revisions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2">
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100">
          <AlertCircle size={18} className="text-slate-300" />
        </div>
        <p className="text-sm text-slate-400 font-medium">Tidak ada revisi untuk tugas ini</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Catatan Revisi dari Mentor */}
      {selectedRevision && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 flex items-center justify-center rounded-lg
              bg-gradient-to-br from-amber-400 to-orange-400">
              <AlertCircle size={12} className="text-white" />
            </div>
            <p className="text-[10px] text-amber-600 uppercase tracking-[0.12em] font-bold">
              Catatan Revisi dari Mentor
            </p>
          </div>
          <p className="text-sm text-amber-800 whitespace-pre-wrap leading-relaxed">
            {selectedRevision.notes || selectedRevision.catatan_mentor}
          </p>
          <p className="text-[10px] text-amber-500 mt-2 font-medium">
            Dikirim: {new Date(selectedRevision.created_at).toLocaleDateString('id-ID', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </p>
        </div>
      )}

      {/* Status Revisi Diterima */}
      {revisionStatus && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 flex items-center justify-center rounded-lg
              bg-gradient-to-br from-emerald-500 to-teal-500">
              <CheckCircle2 size={12} className="text-white" />
            </div>
            <p className="text-[10px] text-emerald-700 uppercase tracking-[0.12em] font-bold">
              Revisi Diterima
            </p>
          </div>
          <p className="text-sm text-emerald-700 leading-relaxed">
            Revisi Anda telah diterima oleh mentor pada{' '}
            <span className="font-semibold">
              {new Date(revisionStatus.created_at).toLocaleDateString('id-ID', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </span>
          </p>
        </div>
      )}

      {/* Form Kirim Revisi */}
      {!revisionStatus && (
        <div>
          <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
            Kirim Revisi Tugas
          </label>
          <textarea
            value={revisionNotes}
            onChange={(e) => setRevisionNotes(e.target.value)}
            placeholder="Jelaskan perubahan yang telah Anda lakukan..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm
              text-slate-700 placeholder-slate-300 resize-none mb-3
              focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50
              focus:bg-white transition-all duration-200"
            rows={4}
          />
          <button
            onClick={handleSubmitRevision}
            disabled={isSubmitting || !revisionNotes.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]
              text-white text-sm font-semibold shadow-md shadow-blue-200
              hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
              flex items-center justify-center gap-2">
            {isSubmitting
              ? <><Loader2 size={14} className="animate-spin" /> Mengirim...</>
              : <><Send size={14} /> Kirim Revisi</>
            }
          </button>
        </div>
      )}
    </div>
  );
};

export default RevisionTab;