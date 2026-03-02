// RiwayatTugas.jsx (Halaman Riwayat Tugas Karyawan)
import React, { useState } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { X, Search } from "lucide-react";

const RiwayatTugas = () => {
  // Data dummy riwayat tugas (ditambahkan tanggalPengiriman, komentarMentor)
  const [riwayatTugas] = useState([
    {
      id: 1,
      judul: "Analisis Data Penjualan",
      deskripsi: "Analisis data penjualan bulan ini.",
      instruksi: ["Kumpulkan data dari database", "Buat grafik analisis", "Tulis laporan"],
      deadline: "2023-10-15T10:00",
      tanggalPengiriman: "2023-10-14T09:00",
      status: "Selesai", // Status: "Selesai", "Terlambat", "Belum Dikumpulkan"
      progres: 100,
      lampiran: "hasil_analisis.pdf",
      catatanKaryawan: "Tugas selesai tepat waktu.",
      komentarMentor: "Bagus, analisisnya mendalam.",
    },
    {
      id: 2,
      judul: "Laporan Keuangan",
      deskripsi: "Buat laporan keuangan Q3.",
      instruksi: ["Hitung total pendapatan", "Analisis pengeluaran", "Susun laporan"],
      deadline: "2023-10-20T15:00",
      tanggalPengiriman: "2023-10-21T16:00", // Terlambat
      status: "Terlambat",
      progres: 100,
      lampiran: "laporan.pdf",
      catatanKaryawan: "Ada kendala dalam data.",
      komentarMentor: "Perlu perbaikan di bagian analisis.",
    },
    {
      id: 3,
      judul: "Desain UI Mockup",
      deskripsi: "Buat mockup untuk aplikasi baru.",
      instruksi: ["Riset desain", "Buat wireframe", "Presentasikan mockup"],
      deadline: "2023-10-25T12:00",
      tanggalPengiriman: null,
      status: "Belum Dikumpulkan",
      progres: 50,
      lampiran: null,
      catatanKaryawan: "",
      komentarMentor: null,
    },
  ]);

  const [filter, setFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);

  // Filter dan search
  let filteredRiwayat = riwayatTugas.filter(t => {
    const matchStatus = filter === "Semua" || t.status === filter;
    const matchSearch = t.judul.toLowerCase().includes(search.toLowerCase()) || t.deskripsi.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Hitung ringkasan performa
  const totalTugas = riwayatTugas.length;
  const selesaiTepatWaktu = riwayatTugas.filter(t => t.status === "Selesai" && new Date(t.tanggalPengiriman) <= new Date(t.deadline)).length;
  const terlambat = riwayatTugas.filter(t => t.status === "Terlambat").length;
  const rataRataProgres = totalTugas > 0 ? Math.round(riwayatTugas.reduce((sum, t) => sum + t.progres, 0) / totalTugas) : 0;

  // Data dummy untuk grafik (selesai vs terlambat per bulan)
  const dataGrafik = [
    { bulan: "Jan", selesai: 2, terlambat: 0 },
    { bulan: "Feb", selesai: 3, terlambat: 1 },
    { bulan: "Mar", selesai: 3, terlambat: 1 },
  ];

  const openModal = (tugas) => {
    setSelectedTugas(tugas);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
  };

  // Fungsi untuk warna status
  const getStatusColor = (status) => {
    switch (status) {
      case "Selesai": return "text-green-600 bg-green-100";
      case "Terlambat": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Riwayat Tugas</h1>

        {/* Ringkasan Performa */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-green-100 rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Selesai Tepat Waktu</h3>
            <p className="text-3xl font-bold text-green-600">{selesaiTepatWaktu}</p>
          </div>
          <div className="bg-red-100 rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Terlambat</h3>
            <p className="text-3xl font-bold text-red-600">{terlambat}</p>
          </div>
          <div className="bg-blue-100 rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Rata-rata Progres</h3>
            <p className="text-3xl font-bold text-blue-600">{rataRataProgres}%</p>
          </div>
        </div>

        {/* Grafik Performa */}
        <div className="bg-white rounded-3xl p-6 shadow-lg mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Grafik Performa Bulanan</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dataGrafik}>
              <XAxis dataKey="bulan" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="selesai" fill="#4F80FF" radius={[5, 5, 0, 0]} />
              <Bar dataKey="terlambat" fill="#FF6B6B" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Filter dan Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm bg-white">
            <Search size={20} className="text-slate-500" />
            <input
              type="text"
              placeholder="Cari tugas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none text-slate-800"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua">Semua Status</option>
            <option value="Selesai">Selesai</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Belum Dikumpulkan">Belum Dikumpulkan</option>
          </select>
        </div>

        {/* Daftar Riwayat Tugas */}
        <div className="space-y-4">
          {filteredRiwayat.length === 0 ? (
            <p className="text-slate-600">Tidak ada tugas yang sesuai dengan filter.</p>
          ) : (
            filteredRiwayat.map((tugas) => (
              <div
                key={tugas.id}
                className="bg-white rounded-3xl p-6 shadow-lg cursor-pointer hover:shadow-xl transition"
                onClick={() => openModal(tugas)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-slate-800 mb-2">{tugas.judul}</h2>
                    <p className="text-slate-600 mb-2">{tugas.deskripsi}</p>
                    <div className="flex justify-between items-center text-sm text-slate-500 mb-2">
                      <span>Deadline: {new Date(tugas.deadline).toLocaleString()}</span>
                      {tugas.tanggalPengiriman && (
                        <span>Dikirim: {new Date(tugas.tanggalPengiriman).toLocaleString()}</span>
                      )}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tugas.status)}`}>
                        Status: {tugas.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 mb-2">
                      <span>Progres: {tugas.progres}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${tugas.progres}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Detail Riwayat Tugas (Read-Only) */}
      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full mx-4 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Detail Riwayat: {selectedTugas.judul}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 text-slate-700">
              <p><strong>Deskripsi:</strong> {selectedTugas.deskripsi}</p>
              <p><strong>Instruksi Kerja:</strong></p>
              <ul className="list-disc list-inside ml-4">
                {selectedTugas.instruksi.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
              <p><strong>Deadline:</strong> {new Date(selectedTugas.deadline).toLocaleString()}</p>
              {selectedTugas.tanggalPengiriman && (
                <p><strong>Tanggal Pengiriman:</strong> {new Date(selectedTugas.tanggalPengiriman).toLocaleString()}</p>
              )}
              <p><strong>Status:</strong> <span className={getStatusColor(selectedTugas.status)}>{selectedTugas.status}</span></p>
              <p><strong>Progres:</strong> {selectedTugas.progres}%</p>
              {selectedTugas.lampiran && (
                <p><strong>Lampiran:</strong> <a href={selectedTugas.lampiran} className="text-[#4F80FF] hover:underline">Lihat Lampiran</a></p>
              )}
              <p><strong>Catatan Karyawan:</strong> {selectedTugas.catatanKaryawan || "Tidak ada catatan."}</p>
              {selectedTugas.komentarMentor && (
                <p><strong>Komentar Mentor:</strong> {selectedTugas.komentarMentor}</p>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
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