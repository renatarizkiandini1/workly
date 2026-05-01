import React, { useState, useEffect } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { dashboardService, laporanService } from "../../api/services";
import { Users, CheckCircle, Clock, AlertTriangle, TrendingUp, Download, Loader2 } from "lucide-react";

const DashboardMentor = () => {
  const [data, setData]       = useState([]);
  const [summary, setSummary] = useState({ totalTugas: 0, sedangDikerjakan: 0, selesai: 0, belum: 0 });
  const [loading, setLoading]         = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getData();
      setData(response.data.performaKaryawan);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadLaporan = async () => {
    try {
      setDownloading(true);
      const response = await laporanService.download();
      const url  = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Laporan_Tugas_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading laporan:', error);
      alert('Gagal mengunduh laporan. Silakan coba lagi.');
    } finally {
      setDownloading(false);
    }
  };

  const statCards = [
    { label: "Total Tugas",        value: summary.totalTugas,        icon: Users,         cardBg: "bg-gradient-to-br from-[#4F80FF] to-[#6B6EFF]", shadow: "shadow-blue-200" },
    { label: "Sedang Dikerjakan",  value: summary.sedangDikerjakan,  icon: Clock,         cardBg: "bg-gradient-to-br from-amber-400 to-orange-400",  shadow: "shadow-amber-200" },
    { label: "Selesai",            value: summary.selesai,           icon: CheckCircle,   cardBg: "bg-gradient-to-br from-emerald-500 to-teal-500",  shadow: "shadow-emerald-200" },
    { label: "Belum Dikerjakan",   value: summary.belum,             icon: AlertTriangle, cardBg: "bg-gradient-to-br from-rose-500 to-pink-500",     shadow: "shadow-rose-200" },
  ];

  const pieData = [
    { name: 'Selesai', value: summary.selesai,           color: '#10b981' },
    { name: 'Progres', value: summary.sedangDikerjakan,  color: '#f59e0b' },
    { name: 'Belum',   value: summary.belum,             color: '#f43f5e' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        `}
      </style>

      <MentorSidebar />

      <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
        <div className="flex items-end justify-between mb-7">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Overview</p>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Dashboard Mentor</h1>
          </div>
          <button onClick={handleDownloadLaporan} disabled={downloading} className="flex items-center gap-2 bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0">
            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            {downloading ? 'Mengunduh...' : 'Download Laporan'}
          </button>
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
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20 mb-4">
                      <Icon size={18} className="text-white" />
                    </div>
                    <p className="text-3xl font-extrabold text-white tracking-tight">{card.value}</p>
                    <p className="text-sm font-semibold text-white/80 mt-1">{card.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                    <TrendingUp size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Grafik</p>
                    <p className="text-sm font-bold text-slate-800 leading-none">Performa Karyawan</p>
                  </div>
                </div>
                <div className="px-4 py-5">
                  {data.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barCategoryGap="35%">
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontSize: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} cursor={{ fill: '#f8faff' }}/>
                        <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                        <Bar dataKey="Selesai" fill="#10b981" radius={[6,6,0,0]} name="Tugas Selesai" />
                        <Bar dataKey="Progres" fill="#f59e0b" radius={[6,6,0,0]} name="Tugas Progres" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100">
                        <TrendingUp size={18} className="text-slate-300" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium">Belum ada data performa</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                    <div className="w-3.5 h-3.5 rounded-full bg-white/80" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Distribusi</p>
                    <p className="text-sm font-bold text-slate-800 leading-none">Status Tugas</p>
                  </div>
                </div>
                <div className="px-4 py-5">
                  {summary.totalTugas > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontSize: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex justify-center gap-5 mt-2">
                        {pieData.map((item) => (
                          <div key={item.name} className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                            <span className="text-xs text-slate-500 font-medium">{item.name}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100">
                        <div className="w-5 h-5 rounded-full bg-slate-200" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium">Belum ada data tugas</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardMentor;