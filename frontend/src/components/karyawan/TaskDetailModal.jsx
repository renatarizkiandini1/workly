import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { tugasService } from '../../api/services';
import RevisionTab from './RevisionTab';

const TaskDetailModal = ({ tugas, onClose }) => {
  const [revisions, setRevisions] = useState([]);

  useEffect(() => {
    if (tugas.workflow_status === 'Revision Required') {
      fetchRevisions();
    }
  }, [tugas.tugas_id, tugas.workflow_status]);

  const fetchRevisions = async () => {
    try {
      const response = await tugasService.getWorkflowHistory(tugas.tugas_id);
      const revisionData = response.data.filter(h => h.action === 'revision_sent');
      setRevisions(revisionData);
    } catch (error) {
      console.error('Error fetching revisions:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">{tugas.judul_tugas}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">Deskripsi:</label>
            <p className="text-slate-600">{tugas.deskripsi_tugas}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700">Status:</label>
              <p className="text-slate-600">{tugas.workflow_status}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Deadline:</label>
              <p className="text-slate-600">{new Date(tugas.deadline).toLocaleDateString('id-ID')}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Progress:</label>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full"
                  style={{ width: `${tugas.progres || 0}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold text-blue-600">{tugas.progres || 0}%</span>
            </div>
          </div>

          {tugas.catatan_mentor && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <label className="text-sm font-semibold text-yellow-800 flex items-center gap-2">
                <AlertCircle size={16} />
                Catatan Mentor:
              </label>
              <p className="text-yellow-700 mt-1">{tugas.catatan_mentor}</p>
            </div>
          )}

          {tugas.workflow_status === 'Revision Required' && (
            <div className="border-t pt-4">
              <RevisionTab tugas={tugas} onRevisionSubmit={onClose} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
