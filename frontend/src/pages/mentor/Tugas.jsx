// Tugas.jsx (Halaman Beri Tugas - dengan perbaikan popup dan redirect)
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { Calendar, FileText, Clipboard, Check, X } from "lucide-react";
import { tugasService, karyawanService } from "../../api/services";

const Tugas = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    judul_tugas: "",
    deskripsi_tugas: "",
    karyawan_id: "",
    prioritas: "Normal",
    deadline: "",
    instruksi: [""]
  });

  const [karyawanList, setKaryawanList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    fetchKaryawan();
  }, []);

  const fetchKaryawan = async () => {
    try {
      const response = await karyawanService.getAll();
      setKaryawanList(response.data);
    } catch (error) {
      console.error('Error fetching karyawan:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInstruksiChange = (index, value) => {
    const newInstruksi = [...formData.instruksi];
    newInstruksi[index] = value;
    setFormData(prev => ({
      ...prev,
      instruksi: newInstruksi
    }));
  };

  const addInstruksi = () => {
    setFormData(prev => ({
      ...prev,
      instruksi: [...prev.instruksi, ""]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Filter instruksi yang tidak kosong
      const instruksiFiltered = formData.instruksi.filter(item => item.trim() !== "");
      
      const tugasData = {
        ...formData,
        instruksi: instruksiFiltered
      };

      await tugasService.create(tugasData);
      
      setModalType("success");
      setModalMessage("Tugas berhasil diberikan ke karyawan!");
      setShowModal(true);
      
      // Reset form
      setFormData({
        judul_tugas: "",
        deskripsi_tugas: "",
        karyawan_id: "",
        prioritas: "Normal",
        deadline: "",
        instruksi: [""]
      });
      
      setTimeout(() => {
        navigate("/tugaskaryawan");
      }, 2000);
    } catch (error) {
      setModalType("error");
      setModalMessage(error.response?.data?.message || "Gagal memberikan tugas. Silakan coba lagi.");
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

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Beri Tugas</h1>

        <div className="bg-white rounded-3xl p-10 shadow-lg mx-auto w-full max-w-6xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Judul */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Judul Tugas</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm">
                <Clipboard size={20} className="text-[#4F80FF]" />
                <input
                  type="text"
                  name="judul_tugas"
                  value={formData.judul_tugas}
                  onChange={handleInputChange}
                  placeholder="Masukkan judul tugas"
                  className="w-full outline-none text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Tugas</label>
              <textarea
                name="deskripsi_tugas"
                value={formData.deskripsi_tugas}
                onChange={handleInputChange}
                placeholder="Masukkan deskripsi tugas"
                className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                rows={4}
                required
              ></textarea>
            </div>

            {/* Instruksi Kerja */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Instruksi Kerja</label>
              {formData.instruksi.map((step, index) => (
                <input
                  key={index}
                  type="text"
                  value={step}
                  onChange={(e) => handleInstruksiChange(index, e.target.value)}
                  placeholder={`Langkah ${index + 1}`}
                  className="w-full border rounded-xl px-3 py-2 mb-2 shadow-sm text-slate-800"
                />
              ))}
              <button
                type="button"
                onClick={addInstruksi}
                className="text-sm text-[#4F80FF] hover:underline"
              >
                + Tambah Instruksi
              </button>
            </div>

            {/* Pilih Karyawan */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Karyawan</label>
              <select
                name="karyawan_id"
                value={formData.karyawan_id}
                onChange={handleInputChange}
                className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                required
              >
                <option value="" disabled>Pilih karyawan</option>
                {karyawanList.map((k) => (
                  <option key={k.user_id} value={k.user_id}>{k.nama}</option>
                ))}
              </select>
            </div>

            {/* Prioritas */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prioritas</label>
              <select
                name="prioritas"
                value={formData.prioritas}
                onChange={handleInputChange}
                className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
              >
                <option value="Rendah">Rendah</option>
                <option value="Normal">Normal</option>
                <option value="Tinggi">Tinggi</option>
              </select>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm">
                <Calendar size={20} className="text-[#4F80FF]" />
                <input
                  type="datetime-local"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full outline-none text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#4F80FF] text-white font-semibold rounded-xl hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Menyimpan..." : "Simpan & Berikan Tugas"}
            </button>
          </form>
        </div>
      </main>

      {/* Modal Success/Error */}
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

export default Tugas;