import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { X, Search, Loader2, CheckCircle, AlertTriangle, TrendingUp, History, FileText, Upload } from "lucide-react";
import api from "../../api/axios";

const ClarificationHistory = ({ tugas, showAll, onToggle }) => {
  const all = React.useMemo(() => {
    const list = [];
    if (tugas.clarification_history?.length > 0) {
      tugas.clarification_history.forEach(h => {
        if (h.question) list.push({ type: 'question', content: h.question, timestamp: h.question_date, author: 'Karyawan' });
        if (h.answer)   list.push({ type: 'answer',   content: h.answer,   timestamp: h.answer_date,   author: 'Mentor' });
      });
    }
    if (tugas.catatan_klarifikasi) {
      list.push({ type: 'question', content: tugas.catatan_klarifikasi, timestamp: tugas.clarification_requested_at, author: 'Karyawan', isLatest: !tugas.jawaban_klarifikasi });
    }
    if (tugas.jawaban_klarifikasi) {
      list.push({ type: 'answer', content: tugas.jawaban_klarifikasi, timestamp: tugas.clarification_answered_at, author: 'Mentor', isLatest: true });
    }
    return list.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }, [tugas]);

  if (all.length === 0) return null;

  const displayed = showAll ? all : all.slice(-2);

  return (
    <div className="bg-cyan-50 border border-cyan-200 rounded-2xl px-4 py-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-cyan-100 flex-shrink-0">
            <AlertTriangle size={16} className="text-cyan-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-cyan-700 mb-1">Riwayat Klarifikasi dengan Mentor</p>
            <p className="text-sm text-cyan-600">Riwayat komunikasi klarifikasi tugas</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-semibold rounded-lg transition-all flex-shrink-0 shadow-sm"
        >
          {showAll ? '📋 Ringkas' : '📜 Lihat Semua'}
          <span className="text-[9px] bg-cyan-500 px-1.5 py-0.5 rounded font-bold">{all.length}</span>
        </button>
      </div>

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

      <div className="mt-3 pt-2 border-t border-cyan-100">
        <p className="text-[10px] text-cyan-600 font-semibold">✅ Klarifikasi selesai</p>
        <p className="text-[10px] text-slate-400 mt-1">
          {showAll ? `Menampilkan semua ${all.length} percakapan` : `Menampilkan ${displayed.length} dari ${all.length} percakapan`}
        </p>
      </div>
    </div>
  );
};

const RiwayatTugas = () => {
  const [riwayatTugas, setRiwayatTugas] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState("Semua");
  const [search, setSearch]             = useState("");
  const [showModal, setShowModal]       = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [showFullClarificationHistory, setShowFullClarificationHistory] = useState(false);

  useEffect(() => { fetchRiwayat(); }, []);

  const fetchRiwayat = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tugas/riwayat');
      if (response.data.status) setRiwayatTugas(response.data.data);
    } catch (error) {
      console.error('Error fetching riwayat:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRiwayat = riwayatTugas.filter(t => {
    const matchStatus = filter === "Semua" || t.status === filter;
    const matchSearch = t.judul.toLowerCase().includes(search.toLowerCase()) ||
                        t.deskripsi.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalTugas        = riwayatTugas.length;
  const selesaiTepatWaktu = riwayatTugas.filter(t => t.status === "Selesai").length;
  const terlambat         = riwayatTugas.filter(t => t.status === "Terlambat").length;
  const rataRataProgres   = totalTugas > 0
    ? Math.round(riwayatTugas.reduce((sum, t) => sum + t.progres, 0) / totalTugas) : 0;

  const dataGrafik = React.useMemo(() => {
    const monthlyData = {};
    riwayatTugas.forEach(tugas => {
      if (tugas.tanggalPengiriman) {
        const month = new Date(tugas.tanggalPengiriman).toLocaleString('id-ID', { month: 'short' });
        if (!monthlyData[month]) monthlyData[month] = { bulan: month, selesai: 0, terlambat: 0 };
        if (tugas.status === 'Selesai') monthlyData[month].selesai++;
        else if (tugas.status === 'Terlambat') monthlyData[month].terlambat++;
      }
    });
    return Object.values(monthlyData);
  }, [riwayatTugas]);

  const openModal  = (tugas) => { setSelectedTugas(tugas); setShowModal(true); };
  const closeModal = ()      => { setShowModal(false); setSelectedTugas(null); setShowFullClarificationHistory(false); };

  const statusStyle = {
    "Selesai":           "bg-emerald-100 text-emerald-700 border border-emerald-200",
    "Terlambat":         "bg-rose-100 text-rose-700 border border-rose-200",
    "Belum Dikumpulkan": "bg-amber-100 text-amber-700 border border-amber-200",
  };

  const statCards = [
    {
      label: "Selesai Tepat Waktu", value: selesaiTepatWaktu, icon: CheckCircle,
      cardBg: "bg-gradient-to-br from-emerald-500 to-teal-500", shadow: "shadow-emerald-200",
    },
    {
      label: "Terlambat", value: terlambat, icon: AlertTriangle,
      cardBg: "bg-gradient-to-br from-rose-500 to-pink-500", shadow: "shadow-rose-200",
    },
    {
      label: "Rata-rata Progres", value: `${rataRataProgres}%`, icon: TrendingUp,
      cardBg: "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]", shadow: "shadow-blue-200",
    },
  ];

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
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Tugas</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Riwayat Tugas</h1>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-16 justify-center">
            <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
            <span className="text-sm text-slate-500 font-medium">Memuat riwayat...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className={`${card.cardBg} rounded-2xl px-5 py-5 shadow-lg ${card.shadow} hover:-translate-y-1 hover:shadow-xl transition-all duration-300`}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20 mb-4">
                      <Icon size={18} className="text-white" />
                    </div>
                    <p className="text-3xl font-extrabold text-white tracking-tight">{card.value}</p>
                    <p className="text-sm font-semibold text-white/80 mt-1">{card.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-6 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                  <TrendingUp size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Grafik</p>
                  <p className="text-sm font-bold text-slate-800 leading-none">Performa Bulanan</p>
                </div>
              </div>
              <div className="px-4 py-5">
                {dataGrafik.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={dataGrafik} barCategoryGap="35%">
                      <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontSize: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} cursor={{ fill: '#f8faff' }}/>
                      <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                      <Bar dataKey="selesai"   fill="#10b981" radius={[6,6,0,0]} name="Selesai" />
                      <Bar dataKey="terlambat" fill="#f43f5e" radius={[6,6,0,0]} name="Terlambat" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 gap-2">
                    <TrendingUp size={24} className="text-slate-200" />
                    <p className="text-sm text-slate-400">Belum ada data grafik</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2.5 flex-1 focus-within:border-[#4F80FF] focus-within:ring-4 focus-within:ring-blue-50 transition-all">
                <Search size={14} className="text-slate-400 flex-shrink-0" />
                <input type="text" placeholder="Cari tugas..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-300 focus:outline-none"/>
              </div>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all">
                <option value="Semua">Semua Status</option>
                <option value="Selesai">Selesai</option>
                <option value="Terlambat">Terlambat</option>
                <option value="Belum Dikumpulkan">Belum Dikumpulkan</option>
              </select>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                  <History size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Daftar</p>
                  <p className="text-sm font-bold text-slate-800 leading-none">Riwayat Tugas</p>
                </div>
                <span className="ml-auto text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                  {filteredRiwayat.length} tugas
                </span>
              </div>

              {filteredRiwayat.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 gap-3">
                  <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-100">
                    <History size={20} className="text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-400 font-medium">Tidak ada tugas yang sesuai</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {filteredRiwayat.map((tugas) => (
                    <div key={tugas.id} className="px-5 py-4 hover:bg-slate-50 transition-colors duration-150">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-slate-800 truncate">{tugas.judul}</p>
                            <span className={`flex-shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-semibold
                              ${statusStyle[tugas.status] || "bg-slate-100 text-slate-500"}`}>
                              {tugas.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-1 mb-2">{tugas.deskripsi}</p>
                          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 mb-2.5">
                            <span>Deadline: {new Date(tugas.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            {tugas.tanggalPengiriman && (
                              <span>Dikirim: {new Date(tugas.tanggalPengiriman).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-full transition-all duration-300 rounded-full ${tugas.status === "Selesai" ? "bg-gradient-to-r from-emerald-400 to-teal-500" : tugas.status === "Terlambat" ? "bg-gradient-to-r from-rose-400 to-pink-500" : "bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7]"}`} style={{ width: `${tugas.progres}%` }}/>
                            </div>
                            <span className="text-[10px] text-slate-400 font-semibold flex-shrink-0">
                              {tugas.progres}%
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => openModal(tugas)}
                          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] hover:from-[#3a6bff] hover:to-[#6a4d97] text-white text-xs font-semibold rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                          <FileText size={14} />
                          <span>Detail</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl sm:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 rounded-t-3xl z-10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-1">Detail Riwayat</p>
                  <h2 className="text-base font-bold text-slate-800 leading-snug">{selectedTugas.judul}</h2>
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
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Informasi Tugas</p>
                </div>
                <p className="text-sm text-slate-600 mb-4 leading-relaxed">{selectedTugas.deskripsi}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Status</p>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${statusStyle[selectedTugas.status] || "bg-slate-100 text-slate-500"}`}>
                      {selectedTugas.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Progres</p>
                    <p className="text-sm font-extrabold text-[#4F80FF]">{selectedTugas.progres}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Deadline</p>
                    <p className="text-xs font-medium text-slate-600">
                      {new Date(selectedTugas.deadline).toLocaleString('id-ID')}
                    </p>
                  </div>
                  {selectedTugas.tanggalPengiriman && (
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Dikirim</p>
                      <p className="text-xs font-medium text-slate-600">
                        {new Date(selectedTugas.tanggalPengiriman).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                  {selectedTugas.skor && (
                    <div className="col-span-2 pt-3 border-t border-slate-200 flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-500">Skor Akhir</p>
                      <p className="text-2xl font-extrabold text-[#4F80FF]">
                        {selectedTugas.skor}<span className="text-sm text-slate-400">/100</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>



              {selectedTugas.progress_harian?.length > 0 && (
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-3">
                    Dokumentasi Progress Harian
                    <span className="ml-2 text-[#4F80FF] bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full normal-case text-[9px]">
                      {selectedTugas.progress_harian.length} entri
                    </span>
                  </p>
                  <div className="space-y-3 max-h-[420px] overflow-y-auto">
                    {selectedTugas.progress_harian.map((progress, index) => {
                      const buktiExt = progress.bukti_file
                        ? progress.bukti_file.split(".").pop().toLowerCase().trim() : "";
                      const isImg = ["jpg","jpeg","png","gif","webp","bmp"].includes(buktiExt);
                      return (
                        <div key={index} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                          {/* Header */}
                          <div className="flex items-center justify-between px-3 py-2.5 border-b bg-slate-50 border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 flex items-center justify-center rounded-lg text-[9px] font-extrabold text-white bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                                {index + 1}
                              </div>
                              <p className="text-xs font-bold text-slate-700">Hari {progress.hari_ke}</p>
                              <p className="text-[10px] text-slate-400">{new Date(progress.created_at).toLocaleString("id-ID")}</p>
                            </div>
                            <span className="text-xs font-extrabold text-[#4F80FF]">{progress.progress_persen}%</span>
                          </div>
                          {/* Catatan */}
                          <div className="px-3 pt-2.5 pb-2">
                            <p className="text-[11px] text-slate-500 leading-relaxed">{progress.catatan || 'Tidak ada catatan'}</p>
                          </div>
                          {/* Bukti file */}
                          {progress.bukti_file && (
                            <div className="px-3 pb-3">
                              <p className="text-[9px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">Dokumentasi</p>
                              {isImg ? (
                                <div className="rounded-xl overflow-hidden border border-slate-100 cursor-pointer"
                                  onClick={() => window.open(`http://localhost:8000/uploads/bukti/${progress.bukti_file}`, "_blank")}>
                                  <img
                                    src={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                                    alt={`Dokumentasi Hari ${progress.hari_ke}`}
                                    className="w-full object-cover max-h-48"
                                  />
                                </div>
                              ) : (
                                <a href={`http://localhost:8000/uploads/bukti/${progress.bukti_file}`}
                                  target="_blank" rel="noreferrer"
                                  className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 transition-all">
                                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 flex-shrink-0">
                                    <FileText size={14} className="text-[#4F80FF]" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-700 truncate">{progress.bukti_file}</p>
                                    <p className="text-[10px] text-slate-400">{buktiExt.toUpperCase()} · Klik untuk buka</p>
                                  </div>
                                  <Upload size={12} className="text-slate-400 rotate-180 flex-shrink-0" />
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

{/* Riwayat Klarifikasi */}
              <ClarificationHistory
                tugas={selectedTugas}
                showAll={showFullClarificationHistory}
                onToggle={() => setShowFullClarificationHistory(v => !v)}
              />

              {selectedTugas.komentarMentor && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                  <p className="text-[10px] text-amber-600 uppercase tracking-[0.1em] font-bold mb-1.5">
                    Komentar Mentor
                  </p>
                  <p className="text-sm text-amber-700 italic">"{selectedTugas.komentarMentor}"</p>
                </div>
              )}

              {selectedTugas.project_file && (
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
                      <FileText size={13} className="text-white" />
                    </div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">
                      📁 Hasil Pengerjaan Project
                    </p>
                  </div>
                  <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2.5 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-100">
                        <FileText size={14} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">{selectedTugas.project_file}</p>
                        <p className="text-[10px] text-slate-400">
                          {selectedTugas.project_file.split(".").pop().toUpperCase()} • File Project Final
                        </p>
                      </div>
                    </div>
                    <a
                      href={`http://localhost:8000/uploads/project/${selectedTugas.project_file}`}
                      download
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-semibold rounded-lg transition-all">
                      <Upload size={10} className="rotate-180" /> Unduh
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
              <button onClick={closeModal} className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-all duration-200">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiwayatTugas;