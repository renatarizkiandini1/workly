import React, { useState, useEffect } from 'react';
import { X, Clock, CheckCircle2 } from 'lucide-react';
import { tugasService } from '../../api/services';

const MentorTaskDetail = ({ taskId, onClose }) => {
  const [task, setTask] = useState(null);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTaskDetail();
  }, [taskId]);

  const fetchTaskDetail = async () => {
    try {
      const response = await tugasService.getAll();
      const currentTask = response.data.find(t => t.tugas_id === parseInt(taskId));
      setTask(currentTask);
    } catch (error) {
      console.error('Error fetching task:', error);
    }
  };

  const handleSendRevision = async () => {
    if (!revisionNotes.trim()) {
      alert('Catatan revisi tidak boleh kosong');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await tugasService.workflowReview(taskId, {
        catatan_mentor: revisionNotes,
        status: 'Revision Required'
      });
      alert('Revisi berhasil dikirim ke karyawan');
      setRevisionNotes('');
      fetchTaskDetail();
    } catch (error) {
      alert('Gagal mengirim revisi');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!task) return <div>Loading...</div>;

  const canRevise = task.workflow_status === 'Submitted';
  const revisionSent = task.workflow_status === 'Revision Required';
  const revisionReceived = task.workflow_status === 'Revision Submitted';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">{task.judul_tugas}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">Deskripsi:</label>
            <p className="text-slate-600">{task.deskripsi_tugas}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700">Status:</label>
              <p className="text-slate-600">{task.workflow_status}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Progress:</label>
              <p className="text-slate-600">{task.progres || 0}%</p>
            </div>
          </div>

          {canRevise && (
            <div className="border-t pt-4 mt-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Catatan Revisi
              </label>
              <textarea
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="Masukkan catatan revisi untuk karyawan..."
                className="w-full border rounded-xl p-3 text-slate-800"
                rows={4}
              />
              <button
                onClick={handleSendRevision}
                disabled={isSubmitting}
                className="w-full mt-4 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 transition font-medium"
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Revisi'}
              </button>
            </div>
          )}

          {revisionSent && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={20} className="text-orange-600" />
                <span className="font-semibold text-orange-700">Revisi Sudah Dikirim</span>
              </div>
              <p className="text-orange-600 text-sm">
                Status: Menunggu karyawan untuk merevisi
              </p>
            </div>
          )}

          {revisionReceived && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={20} className="text-green-600" />
                <span className="font-semibold text-green-700">Revisi Diterima Karyawan</span>
              </div>
              <p className="text-green-600 text-sm">
                Karyawan telah menerima revisi dan mengirim ulang tugas
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorTaskDetail;
