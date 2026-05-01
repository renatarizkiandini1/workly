import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { UserCheck, X, Check, Loader2 } from "lucide-react";
import { karyawanService } from "../../api/services";

const EditKaryawan = () => {
  const navigate = useNavigate();
  const { id }   = useParams();

  const [formData, setFormData] = useState({
    username: "", nama: "", email: "", password: "",
    telepon: "", alamat: "", departemen: "", jabatan: ""
  });
  const [errors, setErrors]           = useState({});
  const [loading, setLoading]         = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [modalType, setModalType]     = useState("");
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    const fetchKaryawan = async () => {
      try {
        const response  = await karyawanService.getById(id);
        const karyawan  = response.data;
        setFormData({
          username:   karyawan.username   || "",
          nama:       karyawan.nama       || "",
          email:      karyawan.email      || "",
          password:   "",
          telepon:    karyawan.telepon    || "",
          alamat:     karyawan.alamat     || "",
          departemen: karyawan.departemen || "",
          jabatan:    karyawan.jabatan    || "",
        });
      } catch {
        setModalType("error");
        setModalMessage("Gagal memuat data karyawan");
        setShowModal(true);
      } finally {
        setFetchLoading(false);
      }
    };
    fetchKaryawan();
  }, [id]);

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
    if (formData.password && formData.password.length < 5) newErrors.password = "Password minimal 5 karakter";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const updateData = { ...formData };
      if (!updateData.password) delete updateData.password;
      await karyawanService.update(id, updateData);
      setModalType("success");
      setModalMessage("Data karyawan berhasil diperbarui!");
      setShowModal(true);
      setTimeout(() => navigate('/tim'), 2000);
    } catch (error) {
      setModalType("error");
      setModalMessage(error.response?.data?.message || "Gagal memperbarui data karyawan.");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => { setShowModal(false); setModalType(""); setModalMessage(""); };

  /* ── shared input class ── */
  const inputCls = (hasError) =>
    `w-full rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-slate-50 border
    focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50
    focus:bg-white transition-all duration-200
    ${hasError ? "border-rose-400" : "border-slate-200"}`;

  if (fetchLoading) return (
    <div className="flex min-h-screen bg-[#F0F4F8]">
      <MentorSidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
          <span className="text-sm text-slate-500 font-medium">Memuat data karyawan...</span>
        </div>
      </main>
    </div>
  );

  const fields = [
    [
      { label: "Username",      name: "username",   type: "text",     placeholder: "Masukkan username",       required: true },
      { label: "Nama Lengkap",  name: "nama",        type: "text",     placeholder: "Masukkan nama lengkap",   required: true },
    ],
    [
      { label: "Email",         name: "email",       type: "email",    placeholder: "contoh@email.com",        required: true },
      { label: "Password Baru", name: "password",    type: "password", placeholder: "Kosongkan jika tidak ingin mengubah", hint: true },
    ],
    [
      { label: "Telepon",       name: "telepon",     type: "tel",      placeholder: "+62 812-3456-7890" },
      { label: "Alamat",        name: "alamat",      type: "text",     placeholder: "Kota / Daerah" },
    ],
  ];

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
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Karyawan</p>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Edit Karyawan</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-md shadow-blue-200">
              <UserCheck size={18} className="text-white" />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Form</p>
              <p className="text-sm font-bold text-slate-800 leading-none">Perbarui Data Karyawan</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map((row, ri) => (
              <div key={ri} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {row.map(({ label, name, type, placeholder, required, hint }) => (
                  <div key={name}>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                      {label} {required && <span className="text-rose-400 normal-case">*</span>}
                      {hint && <span className="text-slate-300 normal-case tracking-normal ml-1 font-normal">(kosongkan jika tidak berubah)</span>}
                    </label>
                    <input type={type} name={name} value={formData[name]} onChange={handleInputChange} placeholder={placeholder} className={inputCls(!!errors[name])}/>
                    {errors[name] && <p className="text-rose-500 text-xs mt-1 font-medium">{errors[name]}</p>}
                  </div>
                ))}
              </div>
            ))}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                  Departemen
                </label>
                <select name="departemen" value={formData.departemen} onChange={handleInputChange} className={inputCls(false)}>
                  <option value="">Pilih Departemen</option>
                  {["IT","Keuangan","Design","Marketing","HR","Operations"].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                  Jabatan
                </label>
                <input type="text" name="jabatan" value={formData.jabatan} onChange={handleInputChange} placeholder="Contoh: Analis Data" className={inputCls(false)}/>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => navigate('/tim')} className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                Batal
              </button>
              <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-2">
                {loading
                  ? <><Loader2 size={15} className="animate-spin" /> Menyimpan...</>
                  : <><UserCheck size={15} /> Perbarui Data</>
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

export default EditKaryawan;