// Dashboard.jsx (Halaman Dashboard Karyawan)
import React, { useState } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { X, Clock, CheckCircle, AlertTriangle, Eye } from "lucide-react";

const Dashboard = () => {
  // Data dummy untuk overview
  const overview = {
    tugasAktif: 5,
    tugasSelesai: 12,
    tugasTerlambat: 2,
  };

  // Data dummy untuk daftar tugas terbaru
  const [tugasTerbaru, setTugasTerbaru] = useState([
    {
      id: 1,
      judul: "Analisis Data Penjualan",
      deadline: "2023-10-15T10:00",
      status: "Aktif",
      progres: 70,
      instruksi: ["Kumpulkan data dari database", "Buat grafik analisis", "Tulis laporan"],
      lampiran: null,
      catatan: "",
    },
    {
      id: 2,
      judul: "Laporan Keuangan",
      deadline: "2023-10-20T15:00",
      status: "Selesai",
      progres: 100,
      instruksi: ["Hitung total pendapatan", "Analisis pengeluaran", "Susun laporan"],
      lampiran: "laporan.pdf",
      catatan: "Sudah dikirim.",
    },
    {
      id: 3,
      judul: "Desain UI Mockup",
      deadline: "2023-10-25T12:00",
      status: "Terlambat",
      progres: 50,
      instruksi: ["Riset desain", "Buat wireframe", "Presentasikan mockup"],
      lampiran: null,
      catatan: "",
    },
  ]);

  // Data dummy untuk grafik analitik (persentase penyelesaian bulanan)
  const dataGrafik = [
    { bulan: "Jan", penyelesaian: 85 },
    { bulan: "Feb", penyelesaian: 90 },
    { bulan: "Mar", penyelesaian: 75 },
    { bulan: "Apr", penyelesaian: 95 },
    { bulan: "May", penyelesaian: 80 },
  ];

  // Data dummy notifikasi
  const notifikasi = [
    { id: 1, pesan: "Tugas 'Analisis Data Penjualan' mendekati deadline.", tipe: "warning" },
    { id: 2, pesan: "Pesan dari Mentor: Bagus kerja kerasnya!", tipe: "info" },
  ];

  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [progresInput, setProgresInput] = useState("");
  const [catatanInput, setCatatanInput] = useState("");
  const [fileInput, setFileInput] = useState(null);

  const openModal = (tugas) => {
    setSelectedTugas(tugas);
    setProgresInput(tugas.progres || "");
    setCatatanInput(tugas.catatan || "");
    setFileInput(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTugas(null);
    setProgresInput("");
    setCatatanInput("");
    setFileInput(null);
  };

  const handleSubmitProgres = () => {
    // Simulasi update progres (di sini Anda bisa menambahkan logika API ke Laravel)
    const updatedTugas = tugasTerbaru.map(t =>
      t.id === selectedTugas.id
        ? { ...t, progres: parseInt(progresInput), catatan: catatanInput, lampiran: fileInput ? fileInput.name : t.lampiran }
        : t
    );
    setTugasTerbaru(updatedTugas);
    alert("Progres berhasil diperbarui!");
    closeModal();
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Dashboard Karyawan</h1>

        {/* Overview Tugas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-blue-100 rounded-3xl p-6 shadow-lg text-center">
            <Clock size={32} className="text-blue-500 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-slate-700">Tugas Aktif</h3>
            <p className="text-3xl font-bold text-blue-600">{overview.tugasAktif}</p>
          </div>
          <div className="bg-green-100 rounded-3xl p-6 shadow-lg text-center">
            <CheckCircle size={32} className="text-green-500 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-slate-700">Tugas Selesai</h3>
            <p className="text-3xl font-bold text-green-600">{overview.tugasSelesai}</p>
          </div>
          <div className="bg-red-100 rounded-3xl p-6 shadow-lg text-center">
            <AlertTriangle size={32} className="text-red-500 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-slate-700">Tugas Terlambat</h3>
            <p className="text-3xl font-bold text-red-600">{overview.tugasTerlambat}</p>
          </div>
        </div>

        {/* Daftar Tugas Terbaru */}
        <div className="bg-white rounded-3xl p-6 shadow-lg mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Tugas Terbaru</h2>
          <div className="space-y-4">
            {tugasTerbaru.map((tugas) => (
              <div key={tugas.id} className="flex justify-between items-center border-b pb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-slate-800">{tugas.judul}</h3>
                  <p className="text-sm text-slate-600">Deadline: {new Date(tugas.deadline).toLocaleString()}</p>
                  <p className="text-sm text-slate-600">Progres: {tugas.progres}%</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    tugas.status === "Selesai" ? "text-green-600 bg-green-100" :
                    tugas.status === "Terlambat" ? "text-red-600 bg-red-100" :
                    "text-blue-600 bg-blue-100"
                  }`}>
                    {tugas.status}
                  </span>
                </div>
                <button
                  onClick={() => openModal(tugas)}
                  className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition flex items-center gap-2"
                >
                  <Eye size={16} />
                  Detail
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Grafik Analitik */}
        <div className="bg-white rounded-3xl p-6 shadow-lg mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Analitik Penyelesaian Tugas</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dataGrafik}>
              <XAxis dataKey="bulan" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="penyelesaian" fill="#4F80FF" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Notifikasi */}
        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Notifikasi</h2>
          <div className="space-y-2">
            {notifikasi.map((notif) => (
              <div key={notif.id} className={`p-4 rounded-xl ${
                notif.tipe === "warning" ? "bg-yellow-100 text-yellow-800" : "bg-blue-100 text-blue-800"
              }`}>
                {notif.pesan}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modal Detail Tugas */}
      {showModal && selectedTugas && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full mx-4 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Detail Tugas: {selectedTugas.judul}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 text-slate-700">
              <p><strong>Deskripsi:</strong> {selectedTugas.deskripsi || "Tidak ada deskripsi."}</p>
              <p><strong>Instruksi Kerja:</strong></p>
              <ul className="list-disc list-inside ml-4">
                {selectedTugas.instruksi.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
              <p><strong>Deadline:</strong> {new Date(selectedTugas.deadline).toLocaleString()}</p>
              <p><strong>Status:</strong> {selectedTugas.status}</p>
              <p><strong>Progres Saat Ini:</strong> {selectedTugas.progres}%</p>
              {selectedTugas.lampiran && (
                <p><strong>Lampiran:</strong> <a href={selectedTugas.lampiran} className="text-[#4F80FF] hover:underline">Lihat Lampiran</a></p>
              )}
              {/* Form Update Progres */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Update Progres (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={progresInput}
                  onChange={(e) => setProgresInput(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
                <label className="block text-sm font-medium text-slate-700 mb-1 mt-4">Catatan Tambahan</label>
                <textarea
                  value={catatanInput}
                  onChange={(e) => setCatatanInput(e.target.value)}
                  placeholder="Tambahkan catatan..."
                  className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                  rows={3}
                ></textarea>
                <label className="block text-sm font-medium text-slate-700 mb-1 mt-4">Unggah File (Opsional)</label>
                <input
                  type="file"
                  onChange={(e) => setFileInput(e.target.files[0])}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitProgres}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Simpan Progres
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;