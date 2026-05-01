import React, { useState } from 'react';
import { X, CheckCircle2, Circle, Clock, FileText, User, Calendar, Target, Award, AlertCircle, Send, PlayCircle } from 'lucide-react';

const WorkflowModal = ({ 
  show, 
  tugas, 
  onClose, 
  onAcknowledge, 
  onStart, 
  onUpdateProgress, 
  onSubmit,
  isSubmitting 
}) => {
  const [klarifikasi, setKlarifikasi] = useState('');
  const [progresInput, setProgresInput] = useState(tugas?.progres || 0);
  const [catatanInput, setCatatanInput] = useState(tugas?.catatan_karyawan || '');

  if (!show || !tugas) return null;

  const getWorkflowStep = () => {
    switch (tugas.workflow_status) {
      case 'Assigned': return 0;
      case 'Acknowledged': return 1;
      case 'In Progress': return 2;
      case 'Submitted': return 3;
      case 'Completed': return 4;
      default: return 0;
    }
  };

  const workflowSteps = [
    { id: 0, name: 'Ditugaskan', status: 'Assigned' },
    { id: 1, name: 'Dikonfirmasi', status: 'Acknowledged' },
    { id: 2, name: 'Dikerjakan', status: 'In Progress' },
    { id: 3, name: 'Disubmit', status: 'Submitted' },
    { id: 4, name: 'Selesai', status: 'Completed' }
  ];

  const currentStep = getWorkflowStep();

  const handleAction = async () => {
    if (tugas.workflow_status === 'Assigned') {
      await onAcknowledge(klarifikasi);
    } else if (tugas.workflow_status === 'Acknowledged') {
      await onStart();
    } else if (tugas.workflow_status === 'In Progress' && progresInput < 100) {
      await onUpdateProgress(progresInput, catatanInput);
    } else if (tugas.workflow_status === 'In Progress' && progresInput === 100) {
      await onSubmit(catatanInput);
    }
  };

  const getActionButton = () => {
    if (tugas.workflow_status === 'Assigned') {
      return {
        text: 'Konfirmasi Tugas',
        icon: <CheckCircle2 size={20} />,
        color: 'from-emerald-500 to-teal-500'
      };
    } else if (tugas.workflow_status === 'Acknowledged') {
      return {
        text: 'Mulai Mengerjakan',
        icon: <PlayCircle size={20} />,
        color: 'from-[#4F80FF] to-[#7B5EA7]'
      };
    } else if (tugas.workflow_status === 'In Progress' && progresInput < 100) {
      return {
        text: 'Update Progress',
        icon: <Target size={20} />,
        color: 'from-violet-500 to-purple-600'
      };
    } else if (tugas.workflow_status === 'In Progress' && progresInput === 100) {
      return {
        text: 'Submit Hasil Kerja',
        icon: <Send size={20} />,
        color: 'from-orange-500 to-orange-600'
      };
    } else if (tugas.workflow_status === 'Submitted') {
      return {
        text: 'Menunggu Review Mentor',
        icon: <Clock size={20} />,
        color: 'from-slate-400 to-slate-500',
        disabled: true
      };
    } else if (tugas.workflow_status === 'Completed') {
      return {
        text: 'Tugas Selesai',
        icon: <CheckCircle2 size={20} />,
        color: 'from-emerald-500 to-teal-500',
        disabled: true
      };
    }
  };

  const actionButton = getActionButton();

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white p-6 rounded-t-3xl z-10">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold">{tugas.judul_tugas}</h3>
              <p className="text-sm opacity-90 mt-1">Status: {tugas.workflow_status}</p>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 transition-all">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-8">
            <h4 className="font-semibold text-lg text-slate-800 mb-4">Alur Pengerjaan</h4>
            <div className="relative">
              <div className="absolute top-5 left-0 w-full h-1 bg-slate-200 rounded-full">
                <div className="h-full bg-gradient-to-r from-[#4F80FF] to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(currentStep / (workflowSteps.length - 1)) * 100}%` }}/>
              </div>
              <div className="relative flex justify-between">
                {workflowSteps.map((step, index) => {
                  const isCompleted = currentStep > index;
                  const isCurrent = currentStep === index;
                  
                  return (
                    <div key={step.id} className="flex flex-col items-center" style={{ width: `${100 / workflowSteps.length}%` }}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                        isCompleted 
                          ? 'bg-gradient-to-r from-[#4F80FF] to-emerald-500 text-white shadow-lg shadow-blue-200' 
                          : isCurrent
                          ? 'bg-blue-100 text-[#4F80FF] border-2 border-[#4F80FF]'
                          : 'bg-slate-200 text-slate-400'
                      }`}>
                        {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </div>
                      <p className={`text-xs font-medium text-center ${
                        isCompleted || isCurrent ? 'text-slate-800' : 'text-slate-400'
                      }`}>
                        {step.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100">
                <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                  <FileText className="text-[#4F80FF]" size={20} />
                  Deskripsi Tugas
                </h4>
                <p className="text-slate-700">{tugas.deskripsi_tugas}</p>
              </div>

              <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl p-5 border border-violet-100">
                <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                  <Target className="text-violet-500" size={20} />
                  Instruksi Kerja
                </h4>
                <ol className="space-y-2">
                  {tugas.instruksi && tugas.instruksi.length > 0 ? (
                    tugas.instruksi.map((step, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="flex-shrink-0 w-6 h-6 bg-violet-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="text-slate-700 flex-1">{step}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-600 italic">Tidak ada instruksi khusus</li>
                  )}
                </ol>
              </div>

              {tugas.kpi && tugas.kpi.length > 0 && (
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-100">
                  <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                    <Award className="text-emerald-500" size={20} />
                    KPI & Standar Output
                  </h4>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-700">Key Performance Indicators:</p>
                    <ul className="space-y-1">
                      {tugas.kpi.map((kpi, index) => (
                        <li key={index} className="flex items-start gap-2 text-slate-700">
                          <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{kpi}</span>
                        </li>
                      ))}
                    </ul>
                    {tugas.standar_output && (
                      <div className="mt-3 pt-3 border-t border-emerald-200">
                        <p className="text-sm font-medium text-slate-700 mb-1">Standar Output:</p>
                        <p className="text-sm text-slate-700">{tugas.standar_output}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200">
                <h4 className="font-semibold text-lg text-slate-800 mb-4">Detail Tugas</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600 flex items-center gap-2">
                      <User size={16} className="text-[#4F80FF]" />
                      Mentor
                    </span>
                    <span className="font-medium text-slate-800">{tugas.mentor?.nama}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600 flex items-center gap-2">
                      <Calendar size={16} className="text-emerald-500" />
                      Deadline
                    </span>
                    <span className="font-medium text-slate-800">
                      {new Date(tugas.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric'})}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Prioritas</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${tugas.prioritas === 'Tinggi' ? 'bg-red-100 text-red-700' : tugas.prioritas === 'Normal' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                      {tugas.prioritas}
                    </span>
                  </div>
                  {tugas.skor && (
                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="text-sm text-slate-600 flex items-center gap-2">
                        <Award size={16} className="text-yellow-500" />
                        Skor
                      </span>
                      <span className="text-2xl font-bold text-slate-800">{tugas.skor}/100</span>
                    </div>
                  )}
                </div>
              </div>

              {tugas.catatan_mentor && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200">
                  <h4 className="font-semibold text-lg text-slate-800 mb-2 flex items-center gap-2">
                    <AlertCircle className="text-amber-500" size={20} />
                    Catatan Mentor
                  </h4>
                  <p className="text-slate-700 italic">"{tugas.catatan_mentor}"</p>
                </div>
              )}

              {tugas.workflow_status === 'Assigned' && (
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl p-5 border border-slate-200">
                  <h4 className="font-semibold text-lg text-slate-800 mb-3">Konfirmasi Penerimaan Tugas</h4>
                  <p className="text-sm text-slate-600 mb-3">
                    Konfirmasi bahwa Anda telah memahami tugas ini. Jika ada yang perlu diklarifikasi, tuliskan di bawah.
                  </p>
                  <textarea value={klarifikasi} onChange={(e) => setKlarifikasi(e.target.value)} placeholder="Tuliskan pertanyaan atau klarifikasi (opsional)..." className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-[#4F80FF] resize-none" rows="3"/>
                </div>
              )}

              {tugas.workflow_status === 'In Progress' && (
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl p-5 border border-slate-200">
                  <h4 className="font-semibold text-lg text-slate-800 mb-4">Update Progress</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Progress Penyelesaian
                      </label>
                      <input type="range" min="0" max="100" step="5" value={progresInput} onChange={(e) => setProgresInput(parseInt(e.target.value))} className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#4F80FF]"/>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-sm text-slate-600">0%</span>
                        <span className="text-3xl font-bold text-[#4F80FF]">{progresInput}%</span>
                        <span className="text-sm text-slate-600">100%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden mt-2">
                        <div className="bg-gradient-to-r from-[#4F80FF] to-emerald-500 h-full transition-all duration-300" style={{ width: `${progresInput}%` }}/>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Catatan Progress {progresInput === 100 && <span className="text-red-500">*</span>}
                      </label>
                      <textarea value={catatanInput} onChange={(e) => setCatatanInput(e.target.value)} placeholder={progresInput === 100 ? "Wajib: Jelaskan hasil kerja yang telah diselesaikan..." : "Jelaskan progress yang sudah dicapai..."} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-[#4F80FF] resize-none" rows="4"/>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-slate-50 p-6 rounded-b-3xl border-t border-slate-200">
          <div className="flex gap-3">
            <button onClick={onClose} disabled={isSubmitting} className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 font-medium transition-all disabled:opacity-50">
              Tutup
            </button>
            {!actionButton.disabled && (
              <button onClick={handleAction} disabled={isSubmitting || (tugas.workflow_status === 'In Progress' && progresInput === 100 && !catatanInput)} className={`flex-1 px-6 py-3 bg-gradient-to-r ${actionButton.color} text-white rounded-xl hover:shadow-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}>
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Memproses...
                  </>
                ) : (
                  <>
                    {actionButton.icon}
                    {actionButton.text}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowModal;