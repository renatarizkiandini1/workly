import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { Calendar, Clipboard, Check, X, Plus, Loader2, User, Flag } from "lucide-react";
import { tugasService, karyawanService } from "../../api/services";

const Tugas = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    judul_tugas: "", deskripsi_tugas: "", karyawan_id: "",
    prioritas: "Normal", deadline: "", instruksi: [""]
  });
  const [karyawanList, setKaryawanList]     = useState([]);
  const [loading, setLoading]               = useState(false);
  const [showModal, setShowModal]           = useState(false);
  const [modalType, setModalType]           = useState("");
  const [modalMessage, setModalMessage]     = useState("");

  useEffect(() => { fetchKaryawan(); }, []);

  const fetchKaryawan = async () => {
    try {
      const response = await karyawanService.getAll();
      setKaryawanList(response.data?.data ?? response.data ?? []);
    } catch (error) {
      console.error('Error fetching karyawan:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInstruksiChange = (index, value) => {
    const newInstruksi = [...formData.instruksi];
    newInstruksi[index] = value;
    setFormData(prev => ({ ...prev, instruksi: newInstruksi }));
  };

  const removeInstruksi = (index) => {
    if (formData.instruksi.length === 1) return;
    setFormData(prev => ({ ...prev, instruksi: prev.instruksi.filter((_,i) => i !== index) }));
  };

  const addInstruksi = () => setFormData(prev => ({ ...prev, instruksi: [...prev.instruksi, ""] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.karyawan_id) {
      setModalType("error");
      setModalMessage("Pilih karyawan terlebih dahulu!");
      setShowModal(true);
      return;
    }
    
    if (!formData.judul_tugas.trim()) {
      setModalType("error");
      setModalMessage("Judul tugas wajib diisi!");
      setShowModal(true);
      return;
    }
    
    if (!formData.deskripsi_tugas.trim()) {
      setModalType("error");
      setModalMessage("Deskripsi tugas wajib diisi!");
      setShowModal(true);
      return;
    }
    
    if (!formData.deadline) {
      setModalType("error");
      setModalMessage("Deadline wajib diisi!");
      setShowModal(true);
      return;
    }
    
    setLoading(true);
    try {
      const instruksiFiltered = formData.instruksi.filter(item => item.trim() !== "");
      const deadlineFormatted = formData.deadline.length === 16 ? formData.deadline + ':00' : formData.deadline;
      await tugasService.create({ ...formData, deadline: deadlineFormatted, instruksi: instruksiFiltered });
      setModalType("success");
      setModalMessage("Tugas berhasil diberikan ke karyawan!");
      setShowModal(true);
      setFormData({ judul_tugas:"", deskripsi_tugas:"", karyawan_id:"", prioritas:"Normal", deadline:"", instruksi:[""] });
      setTimeout(() => navigate("/tugaskaryawan"), 2000);
    } catch (error) {
      setModalType("error");
      const errors = error.response?.data?.errors;
      const msg = errors
        ? Object.values(errors).flat().join(', ')
        : error.response?.data?.message || "Gagal memberikan tugas.";
      setModalMessage(msg);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => { setShowModal(false); setModalType(""); setModalMessage(""); };

  const inputCls = "w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all duration-200";
  const inputIconCls = `${inputCls} pl-9`;
  const labelCls = "block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5";

  const sectionDivider = (label) => (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex-1 h-px bg-slate-100" />
      <span className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">{label}</span>
      <div className="flex-1 h-px bg-slate-100" />
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        `}
      </style>

      <MentorSidebar />

      <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
        <div className="mb-7">
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Mentor</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Beri Tugas</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-md shadow-blue-200">
              <Clipboard size={16} className="text-white" />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Form</p>
              <p className="text-sm font-bold text-slate-800 leading-none">Pemberian Tugas</p>
            </div>
          </div>

          <form className="px-6 py-6 space-y-6" onSubmit={handleSubmit}>
            <div>
              {sectionDivider("Detail Tugas")}
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Judul Tugas <span className="text-rose-400">*</span></label>
                  <div className="relative">
                    <Clipboard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" name="judul_tugas" value={formData.judul_tugas} onChange={handleInputChange} placeholder="Masukkan judul tugas" className={inputIconCls} required />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Deskripsi Tugas <span className="text-rose-400">*</span></label>
                  <textarea name="deskripsi_tugas" value={formData.deskripsi_tugas} onChange={handleInputChange} placeholder="Masukkan deskripsi tugas" className={`${inputCls} resize-none`} rows={4} required />
                </div>
              </div>
            </div>

            <div>
              {sectionDivider("Instruksi Kerja")}
              <div className="space-y-2">
                {formData.instruksi.map((step, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-5 h-5 flex-shrink-0 rounded border-2 border-slate-200 bg-slate-50" />
                    <input type="text" value={step} onChange={(e) => handleInstruksiChange(index, e.target.value)} placeholder={`Langkah ${index + 1}`} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all duration-200" />
                    {formData.instruksi.length > 1 && (
                      <button type="button" onClick={() => removeInstruksi(index)} className="w-7 h-7 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-400 transition-all duration-200 flex-shrink-0">
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addInstruksi} className="mt-2.5 flex items-center gap-1.5 text-xs text-[#4F80FF] font-semibold hover:text-[#3a6bff] transition-colors duration-200">
                <Plus size={12} /> Tambah Instruksi
              </button>
            </div>

            <div>
              {sectionDivider("Penugasan")}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Pilih Karyawan <span className="text-rose-400">*</span></label>
                  <div className="relative">
                    <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <select name="karyawan_id" value={formData.karyawan_id} onChange={handleInputChange} className={`${inputIconCls} appearance-none`} required>
                      <option value="" disabled>Pilih karyawan</option>
                      {karyawanList.map((k) => (
                        <option key={k.user_id} value={k.user_id}>{k.nama}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Prioritas</label>
                  <div className="relative">
                    <Flag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <select name="prioritas" value={formData.prioritas} onChange={handleInputChange} className={`${inputIconCls} appearance-none`}>
                      <option value="Rendah">Rendah</option>
                      <option value="Normal">Normal</option>
                      <option value="Tinggi">Tinggi</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div>
              {sectionDivider("Waktu")}
              <div>
                <label className={labelCls}>Deadline <span className="text-rose-400">*</span></label>
                <div className="relative">
                  <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input type="datetime-local" name="deadline" value={formData.deadline} onChange={handleInputChange} min={new Date().toISOString().slice(0,16)} className={inputIconCls} required />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/tugaskaryawan')} className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                Batal
              </button>
              <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2">
                {loading
                  ? <><Loader2 size={14} className="animate-spin" /> Menyimpan...</>
                  : <><Check size={14} /> Simpan & Berikan Tugas</>
                }
              </button>
            </div>
          </form>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm sm:max-w-md w-full shadow-2xl border border-slate-100">
            <div className="text-center">
              <div className={`mx-auto w-14 h-14 flex items-center justify-center rounded-2xl mb-4 ${modalType === "success" ? "bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-200" : "bg-gradient-to-br from-rose-500 to-pink-500 shadow-lg shadow-rose-200"}`}>
                {modalType === "success" ? <Check size={24} className="text-white" /> : <X size={24} className="text-white" />}
              </div>
              <h3 className="text-base font-extrabold text-slate-800 mb-1">
                {modalType === "success" ? "Berhasil!" : "Gagal!"}
              </h3>
              <p className="text-sm text-slate-500 mb-6">{modalMessage}</p>
              <button onClick={closeModal} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 transition-all duration-200">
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