// TugasKaryawan.jsx (Diperbarui dengan Alur Approve, Request Revision, dan Minta Ulang Tugas)
import React, { useState } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, CheckCircle, RotateCcw, RefreshCw, Eye } from "lucide-react";

const TugasKaryawan = () => {
  // Data dummy tugas (ditambahkan field history, deadlineBaru, dan status tambahan)
  const [tasks, setTasks] = useState([
    {
      id: 1,
      judul: "Analisis Data Penjualan",
      deskripsi: "Analisis data penjualan bulan ini.",
      instruksi: ["Kumpulkan data dari database", "Buat grafik analisis", "Tulis laporan"],
      karyawan: "Budi Santoso",
      prioritas: "Tinggi",
      deadline: "2023-10-15T10:00",
      status: "Menunggu Review", // Status: "Menunggu Review", "Selesai", "Terlambat", "Revisi", "Ulang / Reassigned"
      lampiran: "hasil_analisis.pdf",
      catatanKaryawan: "Tugas selesai tepat waktu.",
      progres: 100,
      tanggalPengiriman: "2023-10-14T09:00",
      skor: null,
      komentarMentor: null,
      history: [], // Array: {type: "revisi"|"ulang", komentar: string, tanggal: string}
      deadlineBaru: null, // Untuk ulang tugas
    },
    {
      id: 2,
      judul: "Laporan Keuangan",
      deskripsi: "Buat laporan keuangan Q3.",
      instruksi: ["Hitung total pendapatan", "Analisis pengeluaran", "Susun laporan"],
      karyawan: "Siti Aminah",
      prioritas: "Normal",
      deadline: "2023-10-20T15:00",
      status: "Selesai",
      lampiran: "laporan.pdf",
      catatanKaryawan: "Ada kendala dalam data.",
      progres: 100,
      tanggalPengiriman: "2023-10-19T14:00",
      skor: 85,
      komentarMentor: "Bagus, tapi perlu perbaikan di bagian analisis.",
      history: [{ type: "revisi", komentar: "Revisi pertama: perbaiki analisis", tanggal: "2023-10-18T10:00" }],
      deadlineBaru: null,
    },
    {
      id: 3,
      judul: "Desain UI Mockup",
      deskripsi: "Buat mockup untuk aplikasi baru.",
      instruksi: ["Riset desain", "Buat wireframe", "Presentasikan mockup"],
      karyawan: "Agus Wijaya",
      prioritas: "Rendah",
      deadline: "2023-10-25T12:00",
      status: "Terlambat",
      lampiran: null,
      catatanKaryawan: null,
      progres: 50,
      tanggalPengiriman: null,
      skor: null,
      komentarMentor: null,
      history: [],
      deadlineBaru: null,
    },
  ]);

  const [filter, setFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [revisiKomentar, setRevisiKomentar] = useState(""); // Input komentar revisi
  const [ulangDeadline, setUlangDeadline] = useState(""); // Input deadline baru untuk ulang
  const [ulangKomentar, setUlangKomentar] = useState(""); // Input komentar ulang

  // Filter tugas berdasarkan status
  let filteredTasks = filter === "Semua" ? tasks : tasks.filter(task => task.status === filter);

  // Sort berdasarkan karyawan jika dipilih
  if (sortBy) {
    filteredTasks = filteredTasks.filter(task => task.karyawan === sortBy);
  }

  // Hitung persentase otomatis
  const totalTasks = tasks.length;
  const selesai = tasks.filter(t => t.status === "Selesai").length;
  const terlambat = tasks.filter(t => t.status === "Terlambat").length;
  const persentaseSelesai = totalTasks > 0 ? Math.round((selesai / totalTasks) * 100) : 0;
  const persentaseTerlambat = totalTasks > 0 ? Math.round((terlambat / totalTasks) * 100) : 0;

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const openModal = (task) => {
    setSelectedTask(task);
    setRevisiKomentar("");
    setUlangDeadline("");
    setUlangKomentar("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTask(null);
    setRevisiKomentar("");
    setUlangDeadline("");
    setUlangKomentar("");
  };

  const handleApprove = () => {
    // Approve: Ubah status ke Selesai
    const updatedTasks = tasks.map(task =>
      task.id === selectedTask.id
        ? { ...task, status: "Selesai" }
        : task
    );
    setTasks(updatedTasks);
    alert("Tugas disetujui dan status berubah ke Selesai.");
    closeModal();
  };

  const handleRequestRevision = () => {
    // Request Revision: Ubah status ke Revisi, tambah history
    const newHistory = [...selectedTask.history, { type: "revisi", komentar: revisiKomentar, tanggal: new Date().toISOString() }];
    const updatedTasks = tasks.map(task =>
      task.id === selectedTask.id
        ? { ...task, status: "Revisi", history: newHistory }
        : task
    );
    setTasks(updatedTasks);
    alert("Permintaan revisi dikirim ke karyawan.");
    closeModal();
  };

  const handleMintaUlang = () => {
    // Minta Ulang: Ubah status ke "Ulang / Reassigned", tambah deadline baru dan history
    const newHistory = [...selectedTask.history, { type: "ulang", komentar: ulangKomentar, tanggal: new Date().toISOString() }];
    const updatedTasks = tasks.map(task =>
      task.id === selectedTask.id
        ? { ...task, status: "Ulang / Reassigned", deadlineBaru: ulangDeadline, history: newHistory }
        : task
    );
    setTasks(updatedTasks);
    alert("Tugas diminta ulang dengan deadline baru.");
    closeModal();
  };

  // Fungsi untuk indikator warna berdasarkan status
  const getStatusColor = (status) => {
    switch (status) {
      case "Selesai": return "text-green-600 bg-green-100";
      case "Terlambat": return "text-red-600 bg-red-100";
      case "Menunggu Review": return "text-yellow-600 bg-yellow-100";
      case "Revisi": return "text-blue-600 bg-blue-100";
      case "Ulang / Reassigned": return "text-purple-600 bg-purple-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Tugas Karyawan</h1>

        {/* Ringkasan Persentase */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Persentase Selesai</h3>
            <p className="text-3xl font-bold text-green-500">{persentaseSelesai}%</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg text-center">
            <h3 className="text-lg font-semibold text-slate-700">Persentase Terlambat</h3>
            <p className="text-3xl font-bold text-red-500">{persentaseTerlambat}%</p>
          </div>
        </div>

        {/* Filter dan Sort */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex space-x-4">
            {["Semua", "Menunggu Review", "Selesai", "Terlambat", "Revisi", "Ulang / Reassigned"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleFilterChange(tab)}
                className={`px-4 py-2 rounded-xl font-medium transition ${
                  filter === tab
                    ? "bg-[#4F80FF] text-white"
                    : "bg-white text-slate-700 hover:bg-gray-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={handleSortChange}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="">Sort berdasarkan Karyawan</option>
            {[...new Set(tasks.map(t => t.karyawan))].map((karyawan) => (
              <option key={karyawan} value={karyawan}>{karyawan}</option>
            ))}
          </select>
        </div>

        {/* Daftar Tugas */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <p className="text-slate-600">Tidak ada tugas yang sesuai dengan filter.</p>
          ) : (
            filteredTasks.map((task) => (
              <div key={task.id} className="bg-white rounded-3xl p-6 shadow-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-slate-800 mb-2">{task.judul}</h2>
                    <p className="text-slate-600 mb-2">{task.deskripsi}</p>
                    <div className="flex justify-between items-center text-sm text-slate-500 mb-2">
                      <span>Karyawan: {task.karyawan}</span>
                      <span>Prioritas: {task.prioritas}</span>
                      <span>Deadline: {new Date(task.deadline).toLocaleString()}</span>
                      {task.deadlineBaru && <span>Deadline Baru: {new Date(task.deadlineBaru).toLocaleString()}</span>}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        Status: {task.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500">
                      <span>Progres: {task.progres}%</span>
                      {task.tanggalPengiriman && (
                        <span className="ml-4">Dikirim: {new Date(task.tanggalPengiriman).toLocaleString()}</span>
                      )}
                    </div>
                    {task.lampiran && (
                      <div className="mt-2">
                        <a href={task.lampiran} className="text-[#4F80FF] hover:underline">
                          Lihat Lampiran
                        </a>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => openModal(task)}
                    className="ml-4 px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition flex items-center gap-2"
                  >
                    <Eye size={16} />
                    Detail
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal Detail/Aksi Tugas */}
      {showModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full mx-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Detail Tugas: {selectedTask.judul}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 text-slate-700">
              <p><strong>Deskripsi:</strong> {selectedTask.deskripsi}</p>
              <p><strong>Instruksi Kerja:</strong></p>
              <ul className="list-disc list-inside ml-4">
                {selectedTask.instruksi.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ul>
              <p><strong>Karyawan:</strong> {selectedTask.karyawan}</p>
              <p><strong>Prioritas:</strong> {selectedTask.prioritas}</p>
              <p><strong>Deadline:</strong> {new Date(selectedTask.deadline).toLocaleString()}</p>
              {selectedTask.deadlineBaru && (
                <p><strong>Deadline Baru:</strong> {new Date(selectedTask.deadlineBaru).toLocaleString()}</p>
              )}
              <p><strong>Status:</strong> <span className={getStatusColor(selectedTask.status)}>{selectedTask.status}</span></p>
              <p><strong>Progres:</strong> {selectedTask.progres}%</p>
              {selectedTask.tanggalPengiriman && (
                <p><strong>Tanggal Pengiriman:</strong> {new Date(selectedTask.tanggalPengiriman).toLocaleString()}</p>
              )}
              {selectedTask.lampiran && (
                <p><strong>Lampiran:</strong> <a href={selectedTask.lampiran} className="text-[#4F80FF] hover:underline">Lihat Lampiran</a></p>
              )}
              <p><strong>Catatan Karyawan:</strong> {selectedTask.catatanKaryawan || "Tidak ada catatan."}</p>
              {selectedTask.history.length > 0 && (
                <div>
                  <p><strong>History:</strong></p>
                  <ul className="list-disc list-inside ml-4">
                    {selectedTask.history.map((h, index) => (
                      <li key={index}>
                        {h.type === "revisi" ? "Revisi" : "Ulang"}: {h.komentar} ({new Date(h.tanggal).toLocaleString()})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Form Aksi Berdasarkan Status */}
              {selectedTask.status === "Menunggu Review" && (
                <div className="border-t pt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Komentar Revisi (Opsional)</label>
                  <textarea
                    value={revisiKomentar}
                    onChange={(e) => setRevisiKomentar(e.target.value)}
                    placeholder="Jika perlu revisi, tulis catatan di sini"
                    className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                    rows={3}
                  ></textarea>
                </div>
              )}
              {selectedTask.status === "Terlambat" && (
                <div className="border-t pt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Deadline Baru</label>
                  <input
                    type="datetime-local"
                    value={ulangDeadline}
                    onChange={(e) => setUlangDeadline(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                    required
                  />
                  <label className="block text-sm font-medium text-slate-700 mb-1 mt-4">Komentar Ulang</label>
                  <textarea
                    value={ulangKomentar}
                    onChange={(e) => setUlangKomentar(e.target.value)}
                    placeholder="Tulis instruksi atau catatan untuk ulang tugas"
                    className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                    rows={3}
                  ></textarea>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end space-x-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
              >
                Tutup
              </button>
              {selectedTask.status === "Menunggu Review" && (
                <>
                  <button
                    onClick={handleRequestRevision}
                    className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition flex items-center gap-2"
                  >
                    <RotateCcw size={20} />
                    Request Revision
                  </button>
                  <button
                    onClick={handleApprove}
                    className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition flex items-center gap-2"
                  >
                    <CheckCircle size={20} />
                    Approve
                  </button>
                </>
              )}
              {selectedTask.status === "Terlambat" && (
                <button
                  onClick={handleMintaUlang}
                  className="px-4 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition flex items-center gap-2"
                >
                  <RefreshCw size={20} />
                  Minta Ulang Tugas
                </button>
                )}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    };
    
    export default TugasKaryawan;