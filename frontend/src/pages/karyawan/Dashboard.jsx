import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { X, Clock, CheckCircle, AlertTriangle, Eye, TrendingUp, Calendar, Target, Award, FileText, User, Loader2 } from "lucide-react";
import { dashboardService } from "../../api/services";
import Toast from "../../components/Toast";
import { useToast } from "../../hooks/useToast";

const Dashboard = () => {
  const { toast, hideToast } = useToast();
  const [overview, setOverview] = useState({
    tugasAktif: 0,
    tugasSelesai: 0,
    tugasBelum: 0,
    totalTugas: 0,
    rataRataSkor: 0
  });
  const [tugasTerbaru, setTugasTerbaru] = useState([]);
  const [dataGrafik, setDataGrafik] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getData();
      setOverview(response.data.overview);
      setTugasTerbaru(response.data.tugasTerbaru);
      setDataGrafik(response.data.dataGrafik);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);

  const openModal = (tugas) => {
    setSelectedTugas(tugas);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
  };

  const statCards = [
    {
      label: "Tugas Aktif", value: overview.tugasAktif, sub: "Sedang dikerjakan",
      icon: Clock,
      cardBg: "bg-gradient-to-br from-[#4F80FF] to-[#6B6EFF]",
      shadow: "shadow-blue-200",
    },
    {
      label: "Tugas Selesai", value: overview.tugasSelesai, sub: "Berhasil diselesaikan",
      icon: CheckCircle,
      cardBg: "bg-gradient-to-br from-emerald-500 to-teal-500",
      shadow: "shadow-emerald-200",
    },
    {
      label: "Tugas Belum", value: overview.tugasBelum, sub: "Menunggu dikerjakan",
      icon: AlertTriangle,
      cardBg: "bg-gradient-to-br from-rose-500 to-pink-500",
      shadow: "shadow-rose-200",
    },
    {
      label: "Rata-rata Skor", value: overview.rataRataSkor || 0, sub: "Penilaian mentor",
      icon: Award,
      cardBg: "bg-gradient-to-br from-violet-500 to-purple-600",
      shadow: "shadow-violet-200",
    },
  ];

  const statusStyle = {
    "Selesai": "bg-emerald-100 text-emerald-700 border border-emerald-200",
    "Progres": "bg-blue-100 text-blue-700 border border-blue-200",
    "Revisi":  "bg-orange-100 text-orange-700 border border-orange-200",
  };
  const priorityStyle = {
    "Tinggi": "bg-rose-100 text-rose-700 border border-rose-200",
    "Normal": "bg-slate-100 text-slate-600 border border-slate-200",
  };

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        `}
      </style>

      <KaryawanSidebar />

      <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
        <div className="mb-7">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Overview</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Dashboard Karyawan</h1>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-16 justify-center">
            <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
            <span className="text-sm text-slate-500 font-medium">Memuat data dashboard...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className={`${card.cardBg} rounded-2xl px-5 py-5 shadow-lg ${card.shadow} hover:-translate-y-1 hover:shadow-xl transition-all duration-300`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20">
                        <Icon size={18} className="text-white" />
                      </div>
                    </div>
                    <p className="text-3xl font-extrabold text-white tracking-tight">{card.value}</p>
                    <p className="text-sm font-semibold text-white/90 mt-1">{card.label}</p>
                    <p className="text-xs text-white/60 mt-0.5">{card.sub}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                    <Target size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Daftar</p>
                    <p className="text-sm font-bold text-slate-800 leading-none">Tugas Terbaru</p>
                  </div>
                </div>

                <div className="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
                  {tugasTerbaru.length > 0 ? (
                    tugasTerbaru.map((tugas) => (
                      <div key={tugas.tugas_id}
                        className="px-5 py-4 hover:bg-slate-50 transition-colors duration-150">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">{tugas.judul_tugas}</p>
                            <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{tugas.deskripsi_tugas}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                                <Calendar size={11} />
                                {new Date(tugas.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </div>
                              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                                <User size={11} />
                                {tugas.mentor?.nama}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2.5">
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${statusStyle[tugas.status] || "bg-slate-100 text-slate-500"}`}>
                                {tugas.status}
                              </span>
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${priorityStyle[tugas.prioritas] || "bg-slate-100 text-slate-500"}`}>
                                {tugas.prioritas}
                              </span>
                              <span className="text-[10px] text-slate-400 ml-auto font-semibold">{tugas.progres}%</span>
                            </div>
                          </div>
                          <button onClick={() => openModal(tugas)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-blue-50 hover:bg-blue-100 text-[#4F80FF] transition-colors duration-200 flex-shrink-0">
                            <Eye size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-14 gap-3">
                      <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-100">
                        <Target size={20} className="text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium">Belum ada tugas</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500">
                    <TrendingUp size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Grafik</p>
                    <p className="text-sm font-bold text-slate-800 leading-none">Analitik Penyelesaian</p>
                  </div>
                </div>
                <div className="px-4 py-5">
                  {dataGrafik.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                      <LineChart data={dataGrafik} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                        <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontSize: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} cursor={{ stroke: '#e2e8f0' }}/>
                        <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                        <Line type="monotone" dataKey="penyelesaian" stroke="#4F80FF" strokeWidth={2.5} dot={{ fill: '#4F80FF', r: 4, strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 6 }} name="Tugas Selesai"/>
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 gap-3">
                      <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-100">
                        <TrendingUp size={20} className="text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium">Tidak ada data grafik</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {showModal && selectedTugas && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
              <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 rounded-t-3xl z-10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-1">Detail Tugas</p>
                    <h3 className="text-base font-bold text-slate-800 leading-snug">{selectedTugas.judul_tugas}</h3>
                  </div>
                  <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors duration-200 flex-shrink-0">
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="px-6 py-5 space-y-4">
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                      <FileText size={13} className="text-white" />
                    </div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-[0.15em] font-bold">Informasi Tugas</p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 leading-relaxed">{selectedTugas.deskripsi_tugas}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-0.5">Mentor</p>
                        <p className="text-xs font-semibold text-slate-700">{selectedTugas.mentor?.nama}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-0.5">Deadline</p>
                        <p className="text-xs font-semibold text-slate-700">
                          {new Date(selectedTugas.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Status</p>
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${statusStyle[selectedTugas.status] || "bg-slate-100 text-slate-500"}`}>
                          {selectedTugas.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Prioritas</p>
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${priorityStyle[selectedTugas.prioritas] || "bg-slate-100 text-slate-500"}`}>
                          {selectedTugas.prioritas}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Progress</p>
                        <p className="text-xs font-bold text-[#4F80FF]">{selectedTugas.progres}%</p>
                      </div>
                    </div>
                    {selectedTugas.skor && (
                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-semibold">Skor</span>
                        <span className="text-xl font-extrabold text-[#4F80FF]">{selectedTugas.skor}<span className="text-sm text-slate-400">/100</span></span>
                      </div>
                    )}
                    {selectedTugas.catatan_mentor && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                        <p className="text-[10px] text-amber-600 uppercase tracking-[0.1em] font-bold mb-1">Catatan Mentor</p>
                        <p className="text-xs text-amber-700 italic">"{selectedTugas.catatan_mentor}"</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
                <button onClick={closeModal} className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
};

export default Dashboard;