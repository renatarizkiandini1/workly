// DashboardMentor.jsx (Halaman Dashboard Mentor dengan Grafik dan Progress Bar)
import React from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

const DashboardMentor = () => {
  // Data dummy untuk grafik performa tim
  const data = [
    { name: "Budi Santoso", Selesai: 80, Terlambat: 20 },
    { name: "Siti Aminah", Selesai: 60, Terlambat: 40 },
    { name: "Agus Wijaya", Selesai: 90, Terlambat: 10 },
    { name: "Rina Lestari", Selesai: 70, Terlambat: 30 },
  ];

  // Data dummy untuk ringkasan tugas
  const summary = {
    totalTugas: 50,
    sedangDikerjakan: 15,
    selesai: 30,
    terlambat: 5,
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Dashboard Mentor</h1>

        {/* Ringkasan Performa Tim */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Total Tugas</h3>
            <p className="text-3xl font-bold text-[#4F80FF]">{summary.totalTugas}</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Sedang Dikerjakan</h3>
            <p className="text-3xl font-bold text-yellow-500">{summary.sedangDikerjakan}</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Selesai</h3>
            <p className="text-3xl font-bold text-green-500">{summary.selesai}</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Terlambat</h3>
            <p className="text-3xl font-bold text-red-500">{summary.terlambat}</p>
          </div>
        </div>

        {/* Grafik Performa Karyawan */}
        <div className="bg-white rounded-3xl shadow-lg p-8 max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Performa Karyawan</h2>
          <p className="text-slate-600 mb-6">
            Grafik ini menunjukkan persentase penyelesaian tugas dan keterlambatan setiap karyawan.
          </p>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 14 }} />
              <YAxis tick={{ fontSize: 14 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Selesai" fill="#4F80FF" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Terlambat" fill="#FF6B6B" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  );
};

export default DashboardMentor;