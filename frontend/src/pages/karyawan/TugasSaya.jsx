// Tugas.jsx (Halaman Tugas Karyawan)
import React, { useState } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { X, Send, Upload } from "lucide-react";

const Tugas = () => {
  // Data dummy tugas (ditambahkan prioritas, status dikirim)
  const [tugas, setTugas] = useState([
    {
      id: 1,
      judul: "Analisis Data Penjualan",
      deskripsi: "Analisis data penjualan bulan ini.",
      instruksi: ["Kumpulkan data dari database", "Buat grafik analisis", "Tulis laporan"],
      prioritas: "Tinggi",
      deadline: "2023-10-15T10:00",
      status: "Sedang Dikerjakan", // Status: "Sedang Dikerjakan", "Selesai", "Terlambat", "Dikirim"
      progres: 70,
      lampiran: null,
      catatan: "",
    },
    {
      id: 2,
      judul: "Laporan Keuangan",
      deskripsi: "Buat laporan keuangan Q3.",
      instruksi: ["Hitung total pendapatan", "Analisis pengeluaran", "Susun laporan"],
      prioritas: "Normal",
      deadline: "2023-10-20T15:00",
      status: "Selesai",
      progres: 100,
      lampiran: "laporan.pdf",
      catatan: "Sudah dikirim.",
    },
    {
      id: 3,
      judul: "Desain UI Mockup",
      deskripsi: "Buat mockup untuk aplikasi baru.",
      instruksi: ["Riset desain", "Buat wireframe", "Presentasikan mockup"],
      prioritas: "Rendah",
      deadline: "2023-10-25T12:00",
      status: "Terlambat",
      progres: 50,
      lampiran: null,
      catatan: "",
    },
  ]);

  const [filter, setFilter] = useState("Semua Tugas");
  const [showModal, setShowModal] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState(null);
  const [progresInput, setProgresInput] = useState("");
  const [catatanInput, setCatatanInput] = useState("");
  const [fileInput, setFileInput] = useState(null);

  // Filter tugas berdasarkan status
  const filteredTugas = filter === "Semua Tugas" ? tugas : tugas.filter(t => t.status === filter);

  // Fungsi untuk cek deadline dan update status otomatis jika terlambat
  const checkDeadline = () => {
    const now = new Date();
    const updatedTugas = tugas.map(t => {
      const deadlineDate = new Date(t.deadline);
      if (now > deadlineDate && t.status !== "Selesai" && t.status !== "Dikirim") {
        return { ...t, status: "Terlambat" };
      }
      return t;
    });
    setTugas(updatedTugas);
  };

  // Panggil checkDeadline saat komponen mount (simulasi)
  React.useEffect(() => {
    checkDeadline();
  }, []);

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

  const handleUpdateProgres = () => {
    // Simulasi update progres (di sini Anda bisa menambahkan logika API ke Laravel)
    const updatedTugas = tugas.map(t =>
      t.id === selectedTugas.id
        ? { ...t, progres: parseInt(progresInput), catatan: catatanInput, lampiran: fileInput ? fileInput.name : t.lampiran }
        : t
    );
    setTugas(updatedTugas);
    alert("Progres berhasil diperbarui!");
    closeModal();
  };

  const handleKirimTugas = () => {
    // Kirim tugas: Ubah status ke "Dikirim" (Menunggu Review)
    const updatedTugas = tugas.map(t =>
      t.id === selectedTugas.id
        ? { ...t, status: "Dikirim", progres: 100 }
        : t
    );
    setTugas(updatedTugas);
    alert("Tugas berhasil dikirim ke mentor!");
    closeModal();
  };

  // Fungsi untuk warna prioritas
  const getPrioritasColor = (prioritas) => {
    switch (prioritas) {
      case "Tinggi": return "text-red-600 bg-red-100";
      case "Normal": return "text-yellow-600 bg-yellow-100";
      case "Rendah": return "text-green-600 bg-green-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  // Fungsi untuk warna status
  const getStatusColor = (status) => {
    switch (status) {
      case "Selesai": return "text-green-600 bg-green-100";
      case "Terlambat": return "text-red-600 bg-red-100";
      case "Dikirim": return "text-blue-600 bg-blue-100";
      default: return "text-blue-600 bg-blue-100";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Tugas</h1>

        {/* Filter */}
        <div className="mb-6">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua Tugas">Semua Tugas</option>
            <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
            <option value="Selesai">Selesai</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Dikirim">Dikirim</option>
          </select>
        </div>

        {/* Daftar Tugas */}
        <div className="space-y-4">
          {filteredTugas.length === 0 ? (
            <p className="text-slate-600">Tidak ada tugas yang sesuai dengan filter.</p>
          ) : (
            filteredTugas.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl p-6 shadow-lg cursor-pointer hover:shadow-xl transition"
                onClick={() => openModal(t)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-slate-800 mb-2">{t.judul}</h2>
                    <p className="text-slate-600 mb-2">{t.deskripsi}</p>
                    <div className="flex justify-between items-center text-sm text-slate-500 mb-2">
                      <span>Deadline: {new Date(t.deadline).toLocaleString()}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioritasColor(t.prioritas)}`}>
                        Prioritas: {t.prioritas}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(t.status)}`}>
                        Status: {t.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 mb-2">
                      <span>Progres: {t.progres}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${t.progres}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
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
              <p><strong>Deskripsi:</strong> {selectedTugas.deskripsi}</p>
              <p><strong>Instruksi Kerja:</strong></p>
              <ul className="list-disc list-inside ml-4">
                {selectedTugas.instruksi.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
              <p><strong>Prioritas:</strong> <span className={getPrioritasColor(selectedTugas.prioritas)}>{selectedTugas.prioritas}</span></p>
              <p><strong>Deadline:</strong> {new Date(selectedTugas.deadline).toLocaleString()}</p>
              <p><strong>Status:</strong> <span className={getStatusColor(selectedTugas.status)}>{selectedTugas.status}</span></p>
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
                <div className="flex items-center gap-2">
                  <Upload size={20} className="text-slate-500" />
                  <input
                    type="file"
                    onChange={(e) => setFileInput(e.target.files[0])}
                    className="w-full outline-none text-slate-800"
                  />
                </div>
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
                onClick={handleUpdateProgres}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Update Progres
              </button>
              {selectedTugas.progres === 100 && selectedTugas.status !== "Dikirim" && (
                <button
                  onClick={handleKirimTugas}
                  className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition flex items-center gap-2"
                >
                  <Send size={20} />
                  Kirim Tugas
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tugas;