import React, { useState, useEffect } from 'react';
import { AlertCircle, Send, CheckCircle2 } from 'lucide-react';
import { tugasService } from '../../api/services';

const RevisionTab = ({ tugas, onRevisionSubmit }) => {
  const [revisions, setRevisions] = useState([]);
  const [selectedRevision, setSelectedRevision] = useState(null);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revisionStatus, setRevisionStatus] = useState(null);

  useEffect(() => {
    fetchRevisions();
  }, [tugas.tugas_id]);

  const fetchRevisions = async () => {
    try {
      const response = await tugasService.getWorkflowHistory(tugas.tugas_id);
      const revisionData = response.data.filter(h => h.action === 'revision_sent');
      setRevisions(revisionData);
      if (revisionData.length > 0) {
        setSelectedRevision(revisionData[revisionData.length - 1]);
      }
      
      const submissions = response.data.filter(h => h.action === 'revision_submitted');
      if (submissions.length > 0) {
        setRevisionStatus(submissions[submissions.length - 1]);
      }
    } catch (error) {
      console.error('Error fetching revisions:', error);
    }
  };

  const handleSubmitRevision = async () => {
    if (!revisionNotes.trim()) {
      alert('Catatan revisi tidak boleh kosong');
      return;
    }

    setIsSubmitting(true);
    try {
      await tugasService.submit(tugas.tugas_id, {
        catatan_karyawan: revisionNotes,
        is_revision: true
      });
      alert('Revisi berhasil dikirim untuk review');
      setRevisionNotes('');
      fetchRevisions();
      onRevisionSubmit();
    } catch (error) {
      alert('Gagal mengirim revisi');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (revisions.length === 0) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="mx-auto text-gray-400 mb-2" size={40} />
        <p className="text-gray-600">Tidak ada revisi untuk tugas ini</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {selectedRevision && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle size={20} className="text-orange-600" />
            <span className="font-semibold text-orange-700">Catatan Revisi dari Mentor</span>
          </div>
          <p className="text-orange-700 whitespace-pre-wrap">
            {selectedRevision.notes || selectedRevision.catatan_mentor}
          </p>
          <p className="text-xs text-orange-600 mt-2">
            Dikirim: {new Date(selectedRevision.created_at).toLocaleDateString('id-ID')}
          </p>
        </div>
      )}

      {revisionStatus && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={20} className="text-green-600" />
            <span className="font-semibold text-green-700">Status: Revisi Diterima</span>
          </div>
          <p className="text-green-600 text-sm">
            Revisi Anda telah diterima oleh mentor pada {new Date(revisionStatus.created_at).toLocaleDateString('id-ID')}
          </p>
        </div>
      )}

      {!revisionStatus && (
        <div className="border-t pt-4">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Kirim Revisi Tugas
          </label>
          <textarea
            value={revisionNotes}
            onChange={(e) => setRevisionNotes(e.target.value)}
            placeholder="Jelaskan perubahan yang telah Anda lakukan..."
            className="w-full border rounded-xl p-3 text-slate-800 mb-3"
            rows={4}
          />
          <button
            onClick={handleSubmitRevision}
            disabled={isSubmitting || !revisionNotes.trim()}
            className="w-full py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 transition font-medium flex items-center justify-center gap-2"
          >
            <Send size={20} />
            {isSubmitting ? 'Mengirim...' : 'Kirim Revisi'}
          </button>
        </div>
      )}
    </div>
  );
};

export default RevisionTab;
