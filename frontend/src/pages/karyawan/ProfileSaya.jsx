// ProfileSaya.jsx (Halaman Profil Saya Karyawan)
import React, { useState, useEffect } from "react";
import KaryawanSidebar from "../../components/sidebar/KaryawanSidebar";
import { X, User, Mail, Phone, MapPin, Edit, Lock } from "lucide-react";
import { profileService } from "../../api/services";

const ProfileSaya = () => {
  const [profil, setProfil] = useState({
    nama: "",
    jabatan: "",
    departemen: "",
    user_id: "",
    email: "",
    telepon: "",
    alamat: "",
  });
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editProfil, setEditProfil] = useState({ ...profil });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await profileService.get();
      setProfil(response.data);
      setEditProfil(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditProfil({ ...editProfil, [name]: value });
  };

  const handleSave = async () => {
    if (!editProfil.email.includes("@")) {
      alert("Email tidak valid!");
      return;
    }
    if (editProfil.telepon && editProfil.telepon.length < 10) {
      alert("Nomor telepon terlalu pendek!");
      return;
    }
    
    try {
      const response = await profileService.update(editProfil);
      setProfil(response.data);
      setEditMode(false);
      alert("Profil berhasil diperbarui!");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui profil");
    }
  };

  const handleCancel = () => {
    setEditProfil({ ...profil });
    setEditMode(false);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
  };

  const handleSavePassword = async () => {
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      alert("Konfirmasi password tidak cocok!");
      return;
    }
    if (passwordData.new_password.length < 5) {
      alert("Password minimal 5 karakter!");
      return;
    }
    
    try {
      await profileService.updatePassword(passwordData);
      alert("Password berhasil diubah!");
      setShowPasswordModal(false);
      setPasswordData({ old_password: "", new_password: "", new_password_confirmation: "" });
    } catch (error) {
      alert(error.response?.data?.message || "Gagal mengubah password");
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <KaryawanSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Profil Saya</h1>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4F80FF]"></div>
            <span className="ml-3 text-slate-600">Memuat profil...</span>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 shadow-lg mx-auto w-full max-w-4xl">
          {/* Header Profil */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-[#4F80FF] rounded-full flex items-center justify-center">
                <User size={32} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-slate-800">{profil.nama}</h2>
                <p className="text-slate-600">{profil.jabatan} - {profil.departemen}</p>
                <p className="text-sm text-slate-500">ID Karyawan: {profil.user_id}</p>
              </div>
            </div>
            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition flex items-center gap-2"
              >
                <Edit size={20} />
                Edit Profil
              </button>
            )}
          </div>

          {/* Form Profil */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  name="nama"
                  value={editMode ? editProfil.nama : profil.nama}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jabatan</label>
                <input
                  type="text"
                  name="jabatan"
                  value={editMode ? editProfil.jabatan : profil.jabatan}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Departemen</label>
                <input
                  type="text"
                  name="departemen"
                  value={editMode ? editProfil.departemen : profil.departemen}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ID Karyawan</label>
                <input
                  type="text"
                  name="user_id"
                  value={editMode ? editProfil.user_id : profil.user_id}
                  disabled={true}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 bg-gray-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={20} className="text-[#4F80FF]" />
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editMode ? editProfil.email : profil.email}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={20} className="text-[#4F80FF]" />
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Nomor Telepon</label>
                <input
                  type="text"
                  name="telepon"
                  value={editMode ? editProfil.telepon : profil.telepon}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={20} className="text-[#4F80FF]" />
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Alamat</label>
                <input
                  type="text"
                  name="alamat"
                  value={editMode ? editProfil.alamat : profil.alamat}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800 disabled:bg-gray-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Lock size={20} className="text-[#4F80FF]" />
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="px-4 py-2 bg-gray-200 text-slate-700 rounded-xl hover:bg-gray-300 transition"
                >
                  Ubah Password
                </button>
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          {editMode && (
            <div className="mt-6 flex justify-end space-x-4">
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Simpan Perubahan
              </button>
            </div>
          )}

          {/* Ringkasan Aktivitas Terakhir - Akan diimplementasi nanti */}
          <div className="mt-8 border-t pt-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Aktivitas Terakhir</h3>
            <p className="text-slate-600">Fitur aktivitas akan segera tersedia</p>
          </div>
        </div>
        )}
      </main>

      {/* Modal Ubah Password */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Ubah Password</h2>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password Lama</label>
                <input
                  type="password"
                  name="old_password"
                  value={passwordData.old_password}
                  onChange={handlePasswordChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password Baru</label>
                <input
                  type="password"
                  name="new_password"
                  value={passwordData.new_password}
                  onChange={handlePasswordChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password Baru</label>
                <input
                  type="password"
                  name="new_password_confirmation"
                  value={passwordData.new_password_confirmation}
                  onChange={handlePasswordChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-4">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 bg-gray-300 text-slate-700 rounded-xl hover:bg-gray-400 transition"
              >
                Batal
              </button>
              <button
                onClick={handleSavePassword}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Simpan Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSaya;