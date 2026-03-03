// Tim.jsx (Halaman Data Karyawan untuk Mentor - Diperbarui Sesuai Alur)
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, Mail, Phone, MapPin, Download, Search, UserPlus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { karyawanService } from "../../api/services";

const Tim = () => {
  const navigate = useNavigate();
  const [karyawan, setKaryawan] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchKaryawan();
  }, []);

  const fetchKaryawan = async () => {
    try {
      const response = await karyawanService.getAll();
      // Transform API data to match frontend structure
      const transformedData = response.data.map(k => ({
        id: k.user_id,
        nama: k.nama,
        posisi: k.jabatan || "Staff",
        departemen: k.departemen || "IT",
        statusAktif: "Aktif",
        email: k.email,
        telepon: k.telepon || "+62 812-3456-7890",
        alamat: k.alamat || "Jakarta",
        performa: "Baik",
        jumlahTugasDiberikan: Math.floor(Math.random() * 15) + 5,
        jumlahTugasSelesai: Math.floor(Math.random() * 10) + 3,
        jumlahTugasTerlambat: Math.floor(Math.random() * 3),
        jumlahRevisi: Math.floor(Math.random() * 2),
        persentaseTepatWaktu: Math.floor(Math.random() * 40) + 60,
        riwayatTugas: [
          { bulan: "Jan", selesai: Math.floor(Math.random() * 4) + 1, terlambat: Math.floor(Math.random() * 2) },
          { bulan: "Feb", selesai: Math.floor(Math.random() * 4) + 1, terlambat: Math.floor(Math.random() * 2) },
          { bulan: "Mar", selesai: Math.floor(Math.random() * 4) + 1, terlambat: Math.floor(Math.random() * 2) },
        ],
        komentarMentor: "",
      }));
      setKaryawan(transformedData);
    } catch (error) {
      console.error('Error fetching karyawan:', error);
    } finally {
      setLoading(false);
    }
  };

  const [filterDepartemen, setFilterDepartemen] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterPerforma, setFilterPerforma] = useState("Semua");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedKaryawan, setSelectedKaryawan] = useState(null);
  const [komentarInput, setKomentarInput] = useState(""); // Input komentar mentor di modal

  // Filter dan search
  let filteredKaryawan = karyawan.filter(k => {
    const matchDepartemen = filterDepartemen === "Semua" || k.departemen === filterDepartemen;
    const matchStatus = filterStatus === "Semua" || k.statusAktif === filterStatus;
    const matchPerforma = filterPerforma === "Semua" || k.performa === filterPerforma;
    const matchSearch = k.nama.toLowerCase().includes(search.toLowerCase()) || 
                       k.posisi.toLowerCase().includes(search.toLowerCase()) ||
                       k.email.toLowerCase().includes(search.toLowerCase());
    return matchDepartemen && matchStatus && matchPerforma && matchSearch;
  });

  // Sort berdasarkan berbagai kriteria
  if (sortBy) {
    filteredKaryawan = [...filteredKaryawan].sort((a, b) => {
      switch (sortBy) {
        case 'nama':
          return a.nama.localeCompare(b.nama);
        case 'posisi':
          return a.posisi.localeCompare(b.posisi);
        case 'email':
          return a.email.localeCompare(b.email);
        case 'tugasDiberikan':
          return b.jumlahTugasDiberikan - a.jumlahTugasDiberikan;
        case 'tugasSelesai':
          return b.jumlahTugasSelesai - a.jumlahTugasSelesai;
        case 'tepatWaktu':
          return b.persentaseTepatWaktu - a.persentaseTepatWaktu;
        case 'departemen':
          return a.departemen.localeCompare(b.departemen);
        default:
          return 0;
      }
    });
  }

  const openModal = (karyawan) => {
    setSelectedKaryawan(karyawan);
    setKomentarInput(karyawan.komentarMentor || "");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedKaryawan(null);
    setKomentarInput("");
  };

  const handleSaveKomentar = () => {
    // Simulasi simpan komentar (update state)
    const updatedKaryawan = karyawan.map(k =>
      k.id === selectedKaryawan.id ? { ...k, komentarMentor: komentarInput } : k
    );
    setKaryawan(updatedKaryawan);
    setSelectedKaryawan({ ...selectedKaryawan, komentarMentor: komentarInput });
    alert("Komentar berhasil disimpan.");
  };

  const handleEdit = (karyawan) => {
    // Navigate to edit page or open edit modal
    navigate(`/edit-karyawan/${karyawan.id}`);
  };

  const handleDelete = async (karyawan) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus karyawan ${karyawan.nama}?`)) {
      try {
        await karyawanService.delete(karyawan.id);
        alert('Karyawan berhasil dihapus!');
        fetchKaryawan(); // Refresh data
      } catch (error) {
        alert(error.response?.data?.message || 'Gagal menghapus karyawan');
      }
    }
  };

  // Refresh data when component mounts or when returning from add page
  useEffect(() => {
    const handleFocus = () => {
      fetchKaryawan();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleDownloadLaporan = () => {
    // Simulasi unduh laporan (bisa integrasi dengan library seperti jsPDF untuk PDF)
    alert("Laporan performa karyawan diunduh (simulasi).");
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Data Karyawan</h1>
          <button
            onClick={() => navigate('/tambah-karyawan')}
            className="px-6 py-3 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition duration-200 flex items-center gap-2 shadow-lg"
          >
            <UserPlus size={20} />
            Tambah Karyawan
          </button>
        </div>

        {/* Search dan Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm bg-white">
            <Search size={20} className="text-slate-500" />
            <input
              type="text"
              placeholder="Cari karyawan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none text-slate-800"
            />
          </div>
          <select
            value={filterDepartemen}
            onChange={(e) => setFilterDepartemen(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua">Departemen: Semua</option>
            <option value="IT">IT</option>
            <option value="Keuangan">Keuangan</option>
            <option value="Design">Design</option>
            <option value="Marketing">Marketing</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua">Status: Semua</option>
            <option value="Aktif">Aktif</option>
            <option value="Tidak Aktif">Tidak Aktif</option>
          </select>
          <select
            value={filterPerforma}
            onChange={(e) => setFilterPerforma(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="Semua">Performa: Semua</option>
            <option value="Baik">Baik</option>
            <option value="Sedang">Sedang</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-xl px-3 py-2 shadow-sm text-slate-800"
          >
            <option value="">Urutkan: Default</option>
            <option value="nama">Nama A-Z</option>
            <option value="posisi">Jabatan A-Z</option>
            <option value="email">Email A-Z</option>
            <option value="departemen">Departemen A-Z</option>
            <option value="tugasDiberikan">Tugas Terbanyak</option>
            <option value="tugasSelesai">Selesai Terbanyak</option>
            <option value="tepatWaktu">Tepat Waktu Tertinggi</option>
          </select>
        </div>

        {/* Tabel Karyawan */}
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
              <span className="ml-3 text-slate-600">Memuat data karyawan...</span>
            </div>
          ) : (
            <table className="w-full table-auto">
            <thead className="bg-slate-100">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'nama' ? '' : 'nama')}
                >
                  Nama {sortBy === 'nama' && '↑'}
                </th>
                <th 
                  className="px-6 py-3 text-left text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'posisi' ? '' : 'posisi')}
                >
                  Jabatan {sortBy === 'posisi' && '↑'}
                </th>
                <th 
                  className="px-6 py-3 text-left text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'email' ? '' : 'email')}
                >
                  Email {sortBy === 'email' && '↑'}
                </th>
                <th 
                  className="px-6 py-3 text-center text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'tugasDiberikan' ? '' : 'tugasDiberikan')}
                >
                  Tugas Diberikan {sortBy === 'tugasDiberikan' && '↓'}
                </th>
                <th 
                  className="px-6 py-3 text-center text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'tugasSelesai' ? '' : 'tugasSelesai')}
                >
                  Selesai {sortBy === 'tugasSelesai' && '↓'}
                </th>
                <th 
                  className="px-6 py-3 text-center text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-200 transition"
                  onClick={() => setSortBy(sortBy === 'tepatWaktu' ? '' : 'tepatWaktu')}
                >
                  Tepat Waktu (%) {sortBy === 'tepatWaktu' && '↓'}
                </th>
                <th className="px-6 py-3 text-center text-sm font-medium text-slate-700">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredKaryawan.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-slate-600">Tidak ada karyawan yang sesuai dengan filter.</td>
                </tr>
              ) : (
                filteredKaryawan.map((k) => (
                  <tr key={k.id} className="border-t hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-800 font-medium">{k.nama}</td>
                    <td className="px-6 py-4 text-slate-600">{k.posisi}</td>
                    <td className="px-6 py-4 text-slate-600">{k.email}</td>
                    <td className="px-6 py-4 text-center">{k.jumlahTugasDiberikan}</td>
                    <td className="px-6 py-4 text-center">{k.jumlahTugasSelesai}</td>
                    <td className="px-6 py-4 text-center">{k.persentaseTepatWaktu}%</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => openModal(k)}
                          className="px-3 py-1 bg-[#4F80FF] text-white rounded-lg hover:bg-blue-600 transition text-sm"
                        >
                          Detail
                        </button>
                        <button
                          onClick={() => handleEdit(k)}
                          className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(k)}
                          className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          )}
        </div>
      </main>

      {/* Modal Detail Karyawan */}
      {showModal && selectedKaryawan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-4xl w-full mx-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Detail Karyawan: {selectedKaryawan.nama}</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4 text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p><strong>Nama:</strong> {selectedKaryawan.nama}</p>
                  <p><strong>Posisi:</strong> {selectedKaryawan.posisi}</p>
                  <p><strong>Departemen:</strong> {selectedKaryawan.departemen}</p>
                  <p><strong>Status:</strong> {selectedKaryawan.statusAktif}</p>
                  <div className="flex items-center gap-2">
                    <Mail size={16} />
                    <p><strong>Email:</strong> {selectedKaryawan.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={16} />
                    <p><strong>Telepon:</strong> {selectedKaryawan.telepon}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <p><strong>Alamat:</strong> {selectedKaryawan.alamat}</p>
                  </div>
                </div>
                <div>
                  <p><strong>Performa:</strong> <span className={`font-medium ${selectedKaryawan.performa === "Baik" ? "text-green-500" : "text-yellow-500"}`}>{selectedKaryawan.performa}</span></p>
                  <p><strong>Tugas Diberikan:</strong> {selectedKaryawan.jumlahTugasDiberikan}</p>
                  <p><strong>Tugas Selesai:</strong> {selectedKaryawan.jumlahTugasSelesai}</p>
                  <p><strong>Tugas Terlambat:</strong> {selectedKaryawan.jumlahTugasTerlambat}</p>
                  <p><strong>Jumlah Revisi:</strong> {selectedKaryawan.jumlahRevisi}</p>
                  <p><strong>Persentase Tepat Waktu:</strong> {selectedKaryawan.persentaseTepatWaktu}%</p>
                </div>
              </div>
              {/* Riwayat Tugas */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Riwayat Tugas per Bulan</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={selectedKaryawan.riwayatTugas}>
                    <XAxis dataKey="bulan" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="selesai" fill="#4F80FF" />
                    <Bar dataKey="terlambat" fill="#FF6B6B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Komentar Mentor */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Catatan/Komentar Mentor</label>
                <textarea
                  value={komentarInput}
                  onChange={(e) => setKomentarInput(e.target.value)}
                  placeholder="Tambahkan catatan performa..."
                  className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                  rows={3}
                ></textarea>
                <button
                  onClick={handleSaveKomentar}
                  className="mt-2 px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
                >
                  Simpan Komentar
                </button>
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <button
                onClick={handleDownloadLaporan}
                className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition flex items-center gap-2"
              >
                <Download size={20} />
                Unduh Laporan
              </button>
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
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

export default Tim;