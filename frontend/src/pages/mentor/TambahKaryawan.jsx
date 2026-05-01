import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { UserPlus, X, Check, Loader2, User, Mail, Lock, Phone, MapPin, Building, Briefcase } from "lucide-react";
import { karyawanService } from "../../api/services";

const TambahKaryawan = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "", nama: "", email: "", password: "",
    telepon: "", alamat: "", departemen: "", jabatan: ""
  });
  const [errors, setErrors]         = useState({});
  const [loading, setLoading]       = useState(false);
  const [showModal, setShowModal]   = useState(false);
  const [modalType, setModalType]   = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = "Username wajib diisi";
    if (!formData.nama.trim())     newErrors.nama     = "Nama lengkap wajib diisi";
    if (!formData.email.trim())    newErrors.email    = "Email wajib diisi";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Format email tidak valid";
    if (!formData.password.trim()) newErrors.password = "Password wajib diisi";
    else if (formData.password.length < 5) newErrors.password = "Password minimal 5 karakter";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      await karyawanService.create(formData);
      setModalType("success");
      setModalMessage("Karyawan berhasil ditambahkan!");
      setShowModal(true);
      setFormData({ username: "", nama: "", email: "", password: "", telepon: "", alamat: "", departemen: "", jabatan: "" });
      setErrors({});
      setTimeout(() => navigate('/tim'), 2000);
    } catch (error) {
      setModalType("error");
      setModalMessage(error.response?.data?.message || "Gagal menambahkan karyawan.");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => { setShowModal(false); setModalType(""); setModalMessage(""); };

  const inputCls = (hasError) =>
    `w-full rounded-xl px-3 py-2.5 pl-9 text-sm bg-slate-50 border
    focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50
    focus:bg-white transition-all duration-200
    ${hasError ? "border-rose-400 text-rose-700" : "border-slate-200 text-slate-700 placeholder-slate-300"}`;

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
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Tambah Karyawan Baru</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-md shadow-blue-200">
              <UserPlus size={16} className="text-white" />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Form</p>
              <p className="text-sm font-bold text-slate-800 leading-none">Data Karyawan Baru</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
            <div>
              {sectionDivider("Akun")}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: "username", label: "Username",     type: "text",     placeholder: "Masukkan username",     icon: User,  required: true },
                  { name: "nama",     label: "Nama Lengkap", type: "text",     placeholder: "Masukkan nama lengkap", icon: User,  required: true },
                  { name: "email",    label: "Email",        type: "email",    placeholder: "contoh@email.com",      icon: Mail,  required: true },
                  { name: "password", label: "Password",     type: "password", placeholder: "Minimal 5 karakter",   icon: Lock,  required: true },
                ].map((field) => {
                  const Icon = field.icon;
                  return (
                  <div key={field.name}>
                    <label className={labelCls}>
                      {field.label} {field.required && <span className="text-rose-400">*</span>}
                    </label>
                    <div className="relative">
                      <Icon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input type={field.type} name={field.name} value={formData[field.name]} onChange={handleInputChange} placeholder={field.placeholder} className={inputCls(!!errors[field.name])} />
                    </div>
                    {errors[field.name] && <p className="text-rose-500 text-xs mt-1 font-medium">{errors[field.name]}</p>}
                  </div>
                )})}
              </div>
            </div>

            <div>
              {sectionDivider("Kontak")}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: "telepon", label: "Telepon", type: "tel",  placeholder: "+62 812-3456-7890", icon: Phone },
                  { name: "alamat",  label: "Alamat",  type: "text", placeholder: "Kota / Daerah",      icon: MapPin },
                ].map((field) => {
                  const Icon = field.icon;
                  return (
                  <div key={field.name}>
                    <label className={labelCls}>{field.label}</label>
                    <div className="relative">
                      <Icon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input type={field.type} name={field.name} value={formData[field.name]} onChange={handleInputChange} placeholder={field.placeholder} className={inputCls(false)} />
                    </div>
                  </div>
                )})}
              </div>
            </div>

            <div>
              {sectionDivider("Pekerjaan")}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Departemen</label>
                  <div className="relative">
                    <Building size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <select name="departemen" value={formData.departemen} onChange={handleInputChange} className={`${inputCls(false)} appearance-none`}>
                      <option value="">Pilih Departemen</option>
                      {["IT","Keuangan","Design","Marketing","HR","Operations"].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Jabatan</label>
                  <div className="relative">
                    <Briefcase size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" name="jabatan" value={formData.jabatan} onChange={handleInputChange} placeholder="Contoh: Analis Data" className={inputCls(false)} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-px bg-slate-100" />
            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/tim')} className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                Batal
              </button>
              <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2">
                {loading
                  ? <><Loader2 size={14} className="animate-spin" /> Menyimpan...</>
                  : <><UserPlus size={14} /> Tambah Karyawan</>
                }
              </button>
            </div>
          </form>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-slate-100">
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

export default TambahKaryawan;