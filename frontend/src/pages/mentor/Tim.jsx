import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, Mail, Phone, MapPin, Download, Search, UserPlus, Loader2, Trash2, Edit, Eye } from "lucide-react";
import { karyawanService, tugasService, laporanService, authService } from "../../api/services";
import NotificationModal from "../../components/NotificationModal";
import { useNotification } from "../../hooks/useNotification";

const Tim = () => {
  const navigate = useNavigate();
  const { notification, showLoading, showSuccess, showError, hideNotification } = useNotification();
  const currentUser = authService.getCurrentUser();
  const [karyawan, setKaryawan]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [filterDepartemen, setFilterDepartemen] = useState("Semua");
  const [filterStatus, setFilterStatus]       = useState("Semua");
  const [filterPerforma, setFilterPerforma]   = useState("Semua");
  const [search, setSearch]                   = useState("");
  const [sortBy, setSortBy]                   = useState("");
  const [showModal, setShowModal]             = useState(false);
  const [selectedKaryawan, setSelectedKaryawan] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [karyawanToDelete, setKaryawanToDelete] = useState(null);

  useEffect(() => { fetchKaryawan(); }, []);

  useEffect(() => {
    const handleFocus = () => fetchKaryawan();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const fetchKaryawan = async () => {
    try {
      const response      = await karyawanService.getAll();
      const tugasResponse = await tugasService.getAll();
      const transformedData = response.data.map(k => {
        const karyawanTugas      = tugasResponse.data.filter(t => t.karyawan_id === k.user_id);
        const totalTugas         = karyawanTugas.length;
        const tugasSelesai       = karyawanTugas.filter(t => t.workflow_status === 'Completed').length;
        const tugasTerlambat     = karyawanTugas.filter(t =>
          t.workflow_status === 'Completed' && t.completed_at &&
          new Date(t.completed_at) > new Date(t.deadline)
        ).length;
        const persentaseTepatWaktu = totalTugas > 0
          ? Math.round(((tugasSelesai - tugasTerlambat) / totalTugas) * 100) : 0;
        return {
          id: k.user_id, nama: k.nama, posisi: k.jabatan || "Staff",
          departemen: k.departemen || "IT", statusAktif: "Aktif",
          email: k.email, telepon: k.telepon || "-", alamat: k.alamat || "-",
          performa: persentaseTepatWaktu >= 80 ? "Baik" : persentaseTepatWaktu >= 60 ? "Sedang" : "Perlu Perbaikan",
          jumlahTugasDiberikan: totalTugas, jumlahTugasSelesai: tugasSelesai,
          jumlahTugasTerlambat: tugasTerlambat,
          jumlahRevisi: karyawanTugas.filter(t => t.workflow_status === 'Revision Required').length,
          persentaseTepatWaktu,
          ditambahkanOleh: k.mentor_yang_menambahkan?.nama || null,
          tanggalDitambahkan: k.created_at,
        };
      });
      setKaryawan(transformedData);
    } catch (error) {
      console.error('Error fetching karyawan:', error);
    } finally {
      setLoading(false);
    }
  };

  let filteredKaryawan = karyawan.filter(k => {
    const matchDepartemen = filterDepartemen === "Semua" || k.departemen === filterDepartemen;
    const matchStatus     = filterStatus     === "Semua" || k.statusAktif  === filterStatus;
    const matchPerforma   = filterPerforma   === "Semua" || k.performa     === filterPerforma;
    const matchSearch     = k.nama.toLowerCase().includes(search.toLowerCase()) ||
                            k.posisi.toLowerCase().includes(search.toLowerCase()) ||
                            k.email.toLowerCase().includes(search.toLowerCase());
    return matchDepartemen && matchStatus && matchPerforma && matchSearch;
  });

  if (sortBy) {
    filteredKaryawan = [...filteredKaryawan].sort((a, b) => {
      switch (sortBy) {
        case 'nama':            return a.nama.localeCompare(b.nama);
        case 'posisi':          return a.posisi.localeCompare(b.posisi);
        case 'email':           return a.email.localeCompare(b.email);
        case 'tugasDiberikan':  return b.jumlahTugasDiberikan - a.jumlahTugasDiberikan;
        case 'tugasSelesai':    return b.jumlahTugasSelesai - a.jumlahTugasSelesai;
        case 'tepatWaktu':      return b.persentaseTepatWaktu - a.persentaseTepatWaktu;
        case 'departemen':      return a.departemen.localeCompare(b.departemen);
        default: return 0;
      }
    });
  }

  const openModal   = (k) => { setSelectedKaryawan(k); setShowModal(true); };
  const closeModal  = ()  => { setShowModal(false); setSelectedKaryawan(null); };
  const handleEdit  = (k) => navigate(`/edit-karyawan/${k.id}`);

  const handleDelete = async () => {
    if (!karyawanToDelete) return;
    try {
      showLoading("Menghapus karyawan...");
      await karyawanService.delete(karyawanToDelete.id);
      await fetchKaryawan();
      showSuccess('Karyawan berhasil dihapus!');
    } catch (error) {
      showError(error.response?.data?.message || 'Gagal menghapus karyawan');
    } finally {
      setShowDeleteModal(false);
      setKaryawanToDelete(null);
    }
  };

  const openDeleteModal = (k) => {
    setKaryawanToDelete(k);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setKaryawanToDelete(null);
  };

  const handleDownloadLaporan = async () => {
    try {
      showLoading("Mengunduh laporan...");
      const response = await laporanService.download(selectedKaryawan.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Laporan_${selectedKaryawan.nama}_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccess(`Laporan ${selectedKaryawan.nama} berhasil diunduh.`);
    } catch (error) {
      showError(error.response?.data?.message || "Gagal mengunduh laporan");
    }
  };

  const performaStyle = {
    "Baik":             "bg-emerald-100 text-emerald-700 border border-emerald-200",
    "Sedang":           "bg-amber-100 text-amber-700 border border-amber-200",
    "Perlu Perbaikan":  "bg-rose-100 text-rose-700 border border-rose-200",
  };

  const performaBarColor = {
    "Baik":            "bg-gradient-to-r from-emerald-400 to-teal-500",
    "Sedang":          "bg-gradient-to-r from-amber-400 to-orange-400",
    "Perlu Perbaikan": "bg-gradient-to-r from-rose-400 to-pink-500",
  };

  const selectCls = "bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-[#4F80FF] appearance-none cursor-pointer";
  const labelCls  = "block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5";
  const thCls     = "px-4 py-3 text-left text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold cursor-pointer hover:text-slate-600 transition-colors select-none";
  const thCenterCls = `${thCls} text-center`;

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
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Mentor</p>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Data Karyawan</h1>
          </div>
          <button onClick={() => navigate('/tambah-karyawan')} className="flex items-center gap-2 bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 transition-all duration-200">
            <UserPlus size={14} /> Tambah Karyawan
          </button>
        </div>

        <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100 mb-5">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex-1 focus-within:border-[#4F80FF] focus-within:ring-4 focus-within:ring-blue-50 transition-all">
              <Search size={13} className="text-slate-400 flex-shrink-0" />
              <input type="text" placeholder="Cari karyawan..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-300 focus:outline-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { value: filterDepartemen, setter: setFilterDepartemen, options: [["Semua","Departemen: Semua"],["IT","IT"],["Keuangan","Keuangan"],["Design","Design"],["Marketing","Marketing"]] },
                { value: filterStatus,     setter: setFilterStatus,     options: [["Semua","Status: Semua"],["Aktif","Aktif"],["Tidak Aktif","Tidak Aktif"]] },
                { value: filterPerforma,   setter: setFilterPerforma,   options: [["Semua","Performa: Semua"],["Baik","Baik"],["Sedang","Sedang"],["Perlu Perbaikan","Perlu Perbaikan"]] },
                { value: sortBy,           setter: setSortBy,           options: [["","Urutkan: Default"],["nama","Nama A-Z"],["posisi","Jabatan A-Z"],["email","Email A-Z"],["departemen","Departemen A-Z"],["tugasDiberikan","Tugas Terbanyak"],["tugasSelesai","Selesai Terbanyak"],["tepatWaktu","Tepat Waktu Tertinggi"]] },
              ].map((f, i) => (
                <select key={i} value={f.value} onChange={(e) => f.setter(e.target.value)} className={selectCls}>
                  {f.options.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                </select>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center gap-3 py-16 justify-center">
              <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
              <span className="text-sm text-slate-500 font-medium">Memuat data karyawan...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className={thCls}       onClick={() => setSortBy(sortBy==='nama'?'':'nama')}>Nama {sortBy==='nama'&&'↑'}</th>
                    <th className={thCls}       onClick={() => setSortBy(sortBy==='posisi'?'':'posisi')}>Jabatan {sortBy==='posisi'&&'↑'}</th>
                    <th className={thCls}       onClick={() => setSortBy(sortBy==='email'?'':'email')}>Email {sortBy==='email'&&'↑'}</th>
                    <th className={thCenterCls} onClick={() => setSortBy(sortBy==='tugasDiberikan'?'':'tugasDiberikan')}>Diberikan {sortBy==='tugasDiberikan'&&'↓'}</th>
                    <th className={thCenterCls} onClick={() => setSortBy(sortBy==='tugasSelesai'?'':'tugasSelesai')}>Selesai {sortBy==='tugasSelesai'&&'↓'}</th>
                    <th className={thCenterCls} onClick={() => setSortBy(sortBy==='tepatWaktu'?'':'tepatWaktu')}>Tepat Waktu {sortBy==='tepatWaktu'&&'↓'}</th>
                    <th className={thCenterCls}>Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredKaryawan.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100">
                            <Search size={18} className="text-slate-300" />
                          </div>
                          <p className="text-sm text-slate-400 font-medium">Tidak ada karyawan yang sesuai</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredKaryawan.map((k) => (
                      <tr key={k.id} className="hover:bg-slate-50 transition-colors duration-150">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 flex-shrink-0 rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] flex items-center justify-center shadow-sm shadow-blue-200">
                              <span className="text-[11px] font-extrabold text-white">
                                {k.nama.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{k.nama}</p>
                              <p className="text-[10px] text-slate-400">{k.departemen}</p>
                              {k.ditambahkanOleh && k.ditambahkanOleh !== currentUser?.nama && (
                                <p className="text-[10px] text-blue-400 font-medium">
                                  Oleh: {k.ditambahkanOleh} · {new Date(k.tanggalDitambahkan).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 font-medium">{k.posisi}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{k.email}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm font-bold text-slate-700">{k.jumlahTugasDiberikan}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm font-bold text-emerald-600">{k.jumlahTugasSelesai}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${performaStyle[k.performa] || "bg-slate-100 text-slate-500"}`}>
                            {k.persentaseTepatWaktu}%
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button onClick={() => openModal(k)} className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-[#4F80FF] text-slate-400 transition-all duration-200" title="Detail">
                              <Eye size={13} />
                            </button>
                            <button onClick={() => handleEdit(k)} className="w-7 h-7 flex items-center justify-center rounded-lg bg-blue-50 hover:bg-blue-100 text-[#4F80FF] transition-all duration-200" title="Edit">
                              <Edit size={13} />
                            </button>
                            <button onClick={() => openDeleteModal(k)} className="w-7 h-7 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-all duration-200" title="Hapus">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {showModal && selectedKaryawan && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl sm:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 rounded-t-3xl z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] flex items-center justify-center shadow-md shadow-blue-200">
                    <span className="text-base font-extrabold text-white">
                      {selectedKaryawan.nama.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Detail Karyawan</p>
                    <h2 className="text-base font-bold text-slate-800 leading-tight">{selectedKaryawan.nama}</h2>
                  </div>
                </div>
                <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors flex-shrink-0">
                  <X size={15} />
                </button>
              </div>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <p className={labelCls}>Identitas</p>
                  <div className="space-y-2.5">
                    {[
                      { label: "Posisi",      value: selectedKaryawan.posisi },
                      { label: "Departemen",  value: selectedKaryawan.departemen },
                      { label: "Status",      value: selectedKaryawan.statusAktif },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold">{label}</p>
                        <p className="text-sm font-semibold text-slate-700">{value}</p>
                      </div>
                    ))}
                    {selectedKaryawan.ditambahkanOleh && selectedKaryawan.ditambahkanOleh !== currentUser?.nama && (
                      <div className="pt-2 border-t border-slate-200">
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Ditambahkan Oleh</p>
                        <p className="text-sm font-semibold text-[#4F80FF]">{selectedKaryawan.ditambahkanOleh}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(selectedKaryawan.tanggalDitambahkan).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          {' pukul '}
                          {new Date(selectedKaryawan.tanggalDitambahkan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                        </p>
                      </div>
                    )}
                    <div className="pt-3 space-y-2 border-t border-slate-200">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Mail size={11} className="text-slate-400" /> {selectedKaryawan.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Phone size={11} className="text-slate-400" /> {selectedKaryawan.telepon}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <MapPin size={11} className="text-slate-400" /> {selectedKaryawan.alamat}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-2xl px-4 py-4 border border-slate-100">
                  <p className={labelCls}>Performa</p>
                  <div className="space-y-2.5">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-1">Status</p>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${performaStyle[selectedKaryawan.performa] || "bg-slate-100 text-slate-500"}`}>
                        {selectedKaryawan.performa}
                      </span>
                    </div>
                    {[
                      { label: "Tugas Diberikan", value: selectedKaryawan.jumlahTugasDiberikan, color: "text-slate-700" },
                      { label: "Tugas Selesai",   value: selectedKaryawan.jumlahTugasSelesai,   color: "text-emerald-600" },
                      { label: "Tugas Terlambat", value: selectedKaryawan.jumlahTugasTerlambat, color: "text-rose-600" },
                      { label: "Jumlah Revisi",   value: selectedKaryawan.jumlahRevisi,          color: "text-amber-600" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="flex items-center justify-between">
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold">{label}</p>
                        <p className={`text-sm font-extrabold ${color}`}>{value}</p>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold">Tepat Waktu</p>
                        <p className="text-sm font-extrabold text-[#4F80FF]">{selectedKaryawan.persentaseTepatWaktu}%</p>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${performaBarColor[selectedKaryawan.performa] || "bg-slate-400"}`} style={{ width: `${selectedKaryawan.persentaseTepatWaktu}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 rounded-b-3xl">
              <div className="flex gap-3">
                <button onClick={handleDownloadLaporan} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-semibold border border-emerald-200 transition-all duration-200">
                  <Download size={14} /> Unduh Laporan
                </button>
                <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm sm:max-w-md w-full shadow-2xl border border-slate-100">
            <div className="text-center">
              <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-2xl mb-4 bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-lg shadow-blue-200">
                <Trash2 size={24} className="text-white" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800 mb-1">Hapus Karyawan?</h3>
              <p className="text-sm text-slate-500 mb-6">
                Apakah Anda yakin ingin menghapus <span className="font-semibold text-slate-700">{karyawanToDelete?.nama}</span>? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex gap-3">
                <button onClick={closeDeleteModal} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                  Batal
                </button>
                <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2">
                  <Trash2 size={15} /> Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <NotificationModal isOpen={notification.isOpen} type={notification.type} message={notification.message} onClose={hideNotification} />
    </div>
  );
};

export default Tim;