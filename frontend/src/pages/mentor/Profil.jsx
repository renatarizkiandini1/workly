// Profil.jsx (Halaman Profil Saya untuk Mentor)
import React, { useState, useEffect } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, User, Mail, Phone, MapPin, Edit } from "lucide-react";
import { profileService } from "../../api/services";

const Profil = () => {
  const [profil, setProfil] = useState({
    nama: "",
    email: "",
    telepon: "",
    alamat: "",
    jabatan: "",
    departemen: "",
  });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProfil, setEditProfil] = useState({ ...profil });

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

  const openModal = () => {
    setEditProfil({ ...profil });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditProfil({ ...editProfil, [name]: value });
  };

  const handleSave = async () => {
    try {
      const response = await profileService.update(editProfil);
      setProfil(response.data);
      closeModal();
      alert("Profil berhasil diperbarui!");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui profil");
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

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
              </div>
            </div>
            <button
              onClick={openModal}
              className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition flex items-center gap-2"
            >
              <Edit size={20} />
              Edit Profil
            </button>
          </div>

          {/* Detail Profil */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-[#4F80FF]" />
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="text-slate-800">{profil.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={20} className="text-[#4F80FF]" />
              <div>
                <p className="text-sm text-slate-500">Telepon</p>
                <p className="text-slate-800">{profil.telepon}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={20} className="text-[#4F80FF]" />
              <div>
                <p className="text-sm text-slate-500">Alamat</p>
                <p className="text-slate-800">{profil.alamat}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Departemen</p>
              <p className="text-slate-800">{profil.departemen}</p>
            </div>
          </div>
        </div>
        )}
      </main>

      {/* Modal Edit Profil */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full mx-4 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-800">Edit Profil</h2>
              <button onClick={closeModal} className="text-slate-500 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama</label>
                <input
                  type="text"
                  name="nama"
                  value={editProfil.nama}
                  onChange={handleInputChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editProfil.email}
                  onChange={handleInputChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telepon</label>
                <input
                  type="text"
                  name="telepon"
                  value={editProfil.telepon}
                  onChange={handleInputChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Alamat</label>
                <input
                  type="text"
                  name="alamat"
                  value={editProfil.alamat}
                  onChange={handleInputChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jabatan</label>
                <input
                  type="text"
                  name="jabatan"
                  value={editProfil.jabatan}
                  onChange={handleInputChange}
                  className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Departemen</label>
                <input
                  type="text"
                  name="departemen"
                  value={editProfil.departemen}
                  onChange={handleInputChange}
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
                onClick={handleSave}
                className="px-4 py-2 bg-[#4F80FF] text-white rounded-xl hover:bg-blue-600 transition"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profil;