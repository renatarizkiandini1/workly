// DashboardMentor.jsx (Halaman Dashboard Mentor dengan Grafik dan Progress Bar)
import React, { useState, useEffect } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { dashboardService } from "../../api/services";
import { Users, CheckCircle, Clock, AlertTriangle, TrendingUp } from "lucide-react";

const DashboardMentor = () => {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({
    totalTugas: 0,
    sedangDikerjakan: 0,
    selesai: 0,
    belum: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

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

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Dashboard Mentor</h1>

        {/* Ringkasan Performa Tim */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
            <span className="ml-3 text-slate-600">Memuat data dashboard...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Total Tugas</h3>
                    <p className="text-3xl font-bold">{summary.totalTugas}</p>
                  </div>
                  <Users size={40} className="opacity-80" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Sedang Dikerjakan</h3>
                    <p className="text-3xl font-bold">{summary.sedangDikerjakan}</p>
                  </div>
                  <Clock size={40} className="opacity-80" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Selesai</h3>
                    <p className="text-3xl font-bold">{summary.selesai}</p>
                  </div>
                  <CheckCircle size={40} className="opacity-80" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-3xl p-6 shadow-xl text-white transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold opacity-90">Belum Dikerjakan</h3>
                    <p className="text-3xl font-bold">{summary.belum}</p>
                  </div>
                  <AlertTriangle size={40} className="opacity-80" />
                </div>
              </div>
            </div>

            {/* Grid Layout untuk Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Grafik Performa Karyawan */}
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <TrendingUp className="text-blue-500" size={28} />
                  <h2 className="text-2xl font-bold text-slate-800">Performa Karyawan</h2>
                </div>
                <p className="text-slate-600 mb-6">
                  Grafik persentase penyelesaian tugas setiap karyawan.
                </p>
                {data.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <XAxis 
                        dataKey="name" 
                        tick={{ fontSize: 12, fill: '#64748b' }} 
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={{ stroke: '#e2e8f0' }}
                      />
                      <YAxis 
                        tick={{ fontSize: 12, fill: '#64748b' }} 
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={{ stroke: '#e2e8f0' }}
                        grid={{ stroke: '#f1f5f9' }}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: 'white',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Legend />
                      <Bar 
                        dataKey="Selesai" 
                        fill="url(#gradientSelesai)" 
                        radius={[8, 8, 0, 0]} 
                        name="Tugas Selesai"
                      />
                      <Bar 
                        dataKey="Progres" 
                        fill="url(#gradientProgres)" 
                        radius={[8, 8, 0, 0]} 
                        name="Tugas Progres"
                      />
                      <defs>
                        <linearGradient id="gradientSelesai" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                        <linearGradient id="gradientProgres" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#d97706" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <TrendingUp className="text-gray-400" size={32} />
                    </div>
                    <p className="text-slate-600">Belum ada data performa karyawan</p>
                  </div>
                )}
              </div>

              {/* Pie Chart Status Tugas */}
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-7 h-7 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                  <h2 className="text-2xl font-bold text-slate-800">Distribusi Status Tugas</h2>
                </div>
                <p className="text-slate-600 mb-6">
                  Persentase distribusi status semua tugas.
                </p>
                {summary.totalTugas > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Selesai', value: summary.selesai, color: '#10b981' },
                          { name: 'Progres', value: summary.sedangDikerjakan, color: '#f59e0b' },
                          { name: 'Belum', value: summary.belum, color: '#ef4444' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {[
                          { name: 'Selesai', value: summary.selesai, color: '#10b981' },
                          { name: 'Progres', value: summary.sedangDikerjakan, color: '#f59e0b' },
                          { name: 'Belum', value: summary.belum, color: '#ef4444' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: 'white'
                        }}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        iconType="circle"
                        wrapperStyle={{ paddingTop: '20px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                    </div>
                    <p className="text-slate-600">Belum ada data tugas</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardMentor;