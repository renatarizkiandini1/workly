import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { UserCheck, X, Check } from "lucide-react";
import { karyawanService } from "../../api/services";

const EditKaryawan = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    username: "",
    nama: "",
    email: "",
    password: "",
    telepon: "",
    alamat: "",
    departemen: "",
    jabatan: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    fetchKaryawan();
  }, [id]);

  const fetchKaryawan = async () => {
    try {
      const response = await karyawanService.getById(id);
      const karyawan = response.data;
      setFormData({
        username: karyawan.username || "",
        nama: karyawan.nama || "",
        email: karyawan.email || "",
        password: "", // Don't populate password for security
        telepon: karyawan.telepon || "",
        alamat: karyawan.alamat || "",
        departemen: karyawan.departemen || "",
        jabatan: karyawan.jabatan || ""
      });
    } catch (error) {
      setModalType("error");
      setModalMessage("Gagal memuat data karyawan");
      setShowModal(true);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) newErrors.username = "Username wajib diisi";
    if (!formData.nama.trim()) newErrors.nama = "Nama lengkap wajib diisi";
    if (!formData.email.trim()) newErrors.email = "Email wajib diisi";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Format email tidak valid";
    if (formData.password && formData.password.length < 5) newErrors.password = "Password minimal 5 karakter";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);

    try {
      const updateData = { ...formData };
      if (!updateData.password) {
        delete updateData.password; // Don't send empty password
      }
      
      await karyawanService.update(id, updateData);
      
      setModalType("success");
      setModalMessage("Data karyawan berhasil diperbarui!");
      setShowModal(true);
      
      setTimeout(() => {
        navigate('/tim');
      }, 2000);
    } catch (error) {
      setModalType("error");
      setModalMessage(error.response?.data?.message || "Gagal memperbarui data karyawan. Silakan coba lagi.");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType("");
    setModalMessage("");
  };

  if (fetchLoading) {
    return (
      <div className="flex min-h-screen">
        <MentorSidebar />
        <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
            <span className="ml-3 text-slate-600">Memuat data karyawan...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <MentorSidebar />

      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <div className="flex items-center gap-3 mb-8">
          <UserCheck size={32} className="text-[#4F80FF]" />
          <h1 className="text-3xl font-bold text-slate-800">Edit Karyawan</h1>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8 max-w-4xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  className={`w-full border rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm ${
                    errors.username ? 'border-red-500' : 'border-slate-300'
                  }`}
                  placeholder="Masukkan username"
                />
                {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  required
                  className={`w-full border rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm ${
                    errors.nama ? 'border-red-500' : 'border-slate-300'
                  }`}
                  placeholder="Masukkan nama lengkap"
                />
                {errors.nama && <p className="text-red-500 text-sm mt-1">{errors.nama}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className={`w-full border rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm ${
                    errors.email ? 'border-red-500' : 'border-slate-300'
                  }`}
                  placeholder="contoh@email.com"
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Password Baru (Kosongkan jika tidak ingin mengubah)
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full border rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm ${
                    errors.password ? 'border-red-500' : 'border-slate-300'
                  }`}
                  placeholder="Minimal 5 karakter"
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Telepon
                </label>
                <input
                  type="tel"
                  name="telepon"
                  value={formData.telepon}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm"
                  placeholder="+62 812-3456-7890"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Alamat
                </label>
                <input
                  type="text"
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm"
                  placeholder="Kota/Daerah"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Departemen
                </label>
                <select
                  name="departemen"
                  value={formData.departemen}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm"
                >
                  <option value="">Pilih Departemen</option>
                  <option value="IT">IT</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="Design">Design</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HR">HR</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Jabatan
                </label>
                <input
                  type="text"
                  name="jabatan"
                  value={formData.jabatan}
                  onChange={handleInputChange}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F80FF] focus:border-transparent shadow-sm"
                  placeholder="Contoh: Analis Data"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/tim')}
                className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition duration-200"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <UserCheck size={20} />
                    Perbarui Data
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-lg">
            <div className="text-center">
              {modalType === "success" ? (
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                  <Check className="h-6 w-6 text-green-600" />
                </div>
              ) : (
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <X className="h-6 w-6 text-red-600" />
                </div>
              )}
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                {modalType === "success" ? "Berhasil!" : "Gagal!"}
              </h3>
              <p className="text-sm text-slate-600 mb-6">{modalMessage}</p>
              <button
                onClick={closeModal}
                className="w-full px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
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

export default EditKaryawan;