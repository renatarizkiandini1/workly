import React, { useState, useEffect } from "react";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { X, User, Mail, Phone, MapPin, Edit, Loader2, Building, Briefcase, Lock, Eye, EyeOff, Activity, CheckCircle } from "lucide-react";
import { profileService, authService } from "../../api/services";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import NotificationModal from "../../components/NotificationModal";
import { useNotification } from "../../hooks/useNotification";

const Profil = () => {
  const navigate = useNavigate();
  const { notification, showLoading, showSuccess, showError, hideNotification } = useNotification();
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);
  // const [hasProfileError, setHasProfileError] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editProfil, setEditProfil] = useState({ nama: "", email: "", telepon: "", alamat: "", jabatan: "", departemen: "" });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCooldownModal, setShowCooldownModal] = useState(false);
  const [cooldownCount, setCooldownCount] = useState(5);
  const [passwordData, setPasswordData] = useState({
    old_password: "", new_password: "", new_password_confirmation: "",
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [aktivitas, setAktivitas] = useState([]);

  useEffect(() => { 
    console.log('🚀 Component mounted - checking stored user data...');
    
    // Try to load user data from storage first
    const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
    console.log('💾 Stored user data:', storedUser);
    
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('👤 Parsed user data:', userData);
        
        if (userData && userData.nama) {
          console.log('✅ Setting initial profile from stored data');
          const initialProfile = {
            nama: userData.nama || "",
            email: userData.email || "",
            telepon: userData.telepon || "",
            alamat: userData.alamat || "",
            jabatan: userData.jabatan || "",
            departemen: userData.departemen || ""
          };
          setProfil(initialProfile);
          setEditProfil(initialProfile);
          console.log('📋 Initial profile set:', initialProfile);
        }
      } catch (e) {
        console.error('❌ Error parsing stored user data:', e);
      }
    } else {
      console.log('⚠️ No stored user data found');
    }
    
    // Then fetch fresh data from API
    fetchProfile(); 
    fetchAktivitas(); 
  }, []);

  const fetchProfile = async () => {
    try {
      console.log('🔄 Fetching mentor profile...');
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');
      console.log('🔑 Token available:', token ? 'Yes (' + token.substring(0, 20) + '...)' : 'No');
      
      if (!token) {
        console.error('❌ No token found, redirecting to login');
        window.location.href = '/login';
        return;
      }
      
      console.log('📡 Making profile API request...');
      const response = await profileService.get();
      console.log('📥 Raw response:', response);
      console.log('📋 Response data:', response.data);
      
      if (response && response.data && response.data.status && response.data.data) {
        console.log('✅ Valid profile response structure');
        console.log('👤 Profile data to set:', response.data.data);
        setProfil(response.data.data);
        setEditProfil(response.data.data);
        console.log('✅ Profile state updated');
      } else if (response && response.data && response.data.nama) {
        console.log('📋 Using direct response data (fallback)');
        setProfil(response.data);
        setEditProfil(response.data);
      } else {
        console.error('❌ Invalid profile response structure:', response);
        // Try to get user from storage as fallback
        const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            console.log('💾 Using stored user data as fallback:', userData);
            setProfil({
              nama: userData.nama || "",
              email: userData.email || "",
              telepon: userData.telepon || "",
              alamat: userData.alamat || "",
              jabatan: userData.jabatan || "",
              departemen: userData.departemen || ""
            });
          } catch (e) {
            console.error('❌ Error parsing stored user data:', e);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error fetching mentor profile:', error);
      console.error('📋 Error response:', error.response?.data);
      console.error('🔢 Error status:', error.response?.status);
      
      if (error.response?.status === 401) {
        console.log('🚪 Unauthorized, clearing tokens and redirecting');
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = '/login';
      } else {
        // Try stored user data as fallback
        const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            console.log('💾 Using stored user data after error:', userData);
            setProfil({
              nama: userData.nama || "",
              email: userData.email || "",
              telepon: userData.telepon || "",
              alamat: userData.alamat || "",
              jabatan: userData.jabatan || "",
              departemen: userData.departemen || ""
            });
          } catch (e) {
            console.error('❌ Error parsing stored user data:', e);
            setProfil({ nama: "", email: "", telepon: "", alamat: "", jabatan: "", departemen: "" });
          }
        } else {
          setProfil({ nama: "", email: "", telepon: "", alamat: "", jabatan: "", departemen: "" });
        }
      }
    } finally {
      setLoading(false);
      console.log('🏁 Profile fetch completed');
    }
  };

  const fetchAktivitas = async () => {
    try {
      const response = await api.get('/tugas');
      if (response.data.status) {
        // Ambil tugas yang sudah disubmit (pengumpulan project)
        const submittedTasks = response.data.data.filter(task => 
          ['Submitted', 'Under Review', 'Revision Submitted', 'Completed'].includes(task.workflow_status)
        );
        
        // Ambil data pengumpulan project dari setiap tugas
        const submissions = submittedTasks.map(task => ({
          judul_tugas: task.judul_tugas,
          catatan: task.catatan_karyawan,
          project_file: task.project_file,
          submitted_at: task.submitted_at,
          workflow_status: task.workflow_status,
          progres: task.progres,
          karyawan: task.karyawan?.nama || 'Karyawan'
        }));
        
        // Urutkan berdasarkan tanggal submit terbaru
        setAktivitas(
          submissions
            .filter(s => s.submitted_at)
            .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
            .slice(0, 5)
        );
      }
    } catch (error) {
      console.error('Error fetching aktivitas:', error);
    }
  };

  const handleInputChange = (e) => setEditProfil({ ...editProfil, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPasswordData({ ...passwordData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!editProfil.email.includes("@")) { showError("Email tidak valid!"); return; }
    if (editProfil.telepon && editProfil.telepon.length < 10) { showError("Nomor telepon terlalu pendek!"); return; }
    try {
      showLoading("Menyimpan perubahan profil...");
      const response = await profileService.update(editProfil);
      setProfil(response.data.data);
      setEditMode(false);
      showSuccess("Profil berhasil diperbarui!");
    } catch (error) {
      showError(error.response?.data?.message || "Gagal memperbarui profil");
    }
  };

  const handleCancel = () => { setEditProfil({ ...profil }); setEditMode(false); };

  const handleSavePassword = async () => {
    if (passwordData.new_password !== passwordData.new_password_confirmation) { showError("Konfirmasi password tidak cocok!"); return; }
    if (passwordData.new_password.length < 5) { showError("Password minimal 5 karakter!"); return; }
    try {
      showLoading("Mengubah password...");
      await profileService.updatePassword(passwordData);
      setShowPasswordModal(false);
      setPasswordData({ old_password: "", new_password: "", new_password_confirmation: "" });
      
      // Show cooldown modal and start countdown
      setCooldownCount(5);
      setShowCooldownModal(true);
      
      const countdownInterval = setInterval(() => {
        setCooldownCount((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            authService.logout();
            navigate("/login");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      showSuccess("Password berhasil diubah!");
    } catch (error) {
      showError(error.response?.data?.message || "Gagal mengubah password");
    }
  };

  const inputClass = (disabled) =>
    `w-full rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
      disabled
        ? "bg-slate-50 border border-slate-100 text-slate-400 cursor-default"
        : "bg-white border border-slate-200 text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50"
    }`;

  const fields = [
    { label: "Nama Lengkap", name: "nama", icon: User, type: "text" },
    { label: "Email", name: "email", icon: Mail, type: "email" },
    { label: "Nomor Telepon", name: "telepon", icon: Phone, type: "text" },
    { label: "Alamat", name: "alamat", icon: MapPin, type: "text" },
    { label: "Jabatan", name: "jabatan", icon: Briefcase, type: "text", alwaysDisabled: true },
    { label: "Departemen", name: "departemen", icon: Building, type: "text", alwaysDisabled: true },
  ];

  const initial = profil?.nama?.charAt(0)?.toUpperCase() || "M";

  return (
    <>
      <div className="flex min-h-screen bg-[#F0F4F8]" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
        <style>
          {`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`}
        </style>

        <MentorSidebar />

        <main className="flex-1 py-8 px-6 lg:px-10 overflow-auto">
          <div className="mb-7">
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.18em] font-bold mb-0.5">Akun</p>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Profil Saya</h1>
          </div>
          {loading ? (
            <div className="flex items-center gap-3 py-16 justify-center">
              <Loader2 className="animate-spin text-[#4F80FF]" size={22} />
              <span className="text-sm text-slate-500 font-medium">Memuat profil...</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start w-full">
                <div className="bg-white rounded-2xl px-5 py-6 shadow-sm border border-slate-100 flex flex-col items-center text-center gap-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                    <span className="text-3xl font-extrabold text-white">{initial}</span>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-800">{profil?.nama || 'Nama tidak tersedia'}</p>
                    <p className="text-xs text-[#4F80FF] font-semibold mt-0.5">{profil?.jabatan || 'Jabatan tidak tersedia'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{profil?.departemen || 'Departemen tidak tersedia'}</p>
                  </div>
                  <div className="h-px w-full bg-slate-100" />

                  {!editMode ? (
                    <button onClick={() => setEditMode(true)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 transition-all duration-200">
                      <Edit size={14} /> Edit Profil
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2 w-full">
                      <button onClick={handleSave} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-md shadow-emerald-200 hover:-translate-y-0.5 transition-all duration-200">
                        Simpan
                      </button>
                      <button onClick={handleCancel} className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 text-sm font-semibold transition-all duration-200">
                        Batal
                      </button>
                    </div>
                  )}

                  <button onClick={() => setShowPasswordModal(true)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                    <Lock size={14} /> Ubah Password
                  </button>
                </div>

                <div className="lg:col-span-3 space-y-4">
                  <div className="bg-white rounded-2xl px-5 py-5 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
                      <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]">
                        <User size={14} className="text-white" />
                      </div>
                      <div>
                        <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Detail</p>
                        <p className="text-sm font-bold text-slate-800 leading-none">Informasi Profil</p>
                      </div>
                      {editMode && (
                        <span className="ml-auto text-[10px] text-[#4F80FF] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full font-semibold">Mode Edit Aktif</span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {fields.map(({ label, name, icon: Icon, type, alwaysDisabled }) => (
                        <div key={name}>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">
                            {label}
                          </label>
                          <div className="relative">
                            {Icon && (
                              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                <Icon size={13} className={editMode && !alwaysDisabled ? "text-[#4F80FF]" : "text-slate-300"} />
                              </div>
                            )}
                            <input type={type || "text"} name={name} value={editMode && !alwaysDisabled ? editProfil[name] : profil?.[name] || ''} onChange={handleInputChange} disabled={!editMode || alwaysDisabled} className={`${inputClass(!editMode || alwaysDisabled)} ${Icon ? "pl-8" : ""}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Aktivitas Terakhir */}
              <div className="mt-5 bg-white rounded-2xl px-5 py-5 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
                  <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                    <Activity size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase tracking-[0.15em] font-bold">Log</p>
                    <p className="text-sm font-bold text-slate-800 leading-none">Aktivitas Terakhir</p>
                  </div>
                  <span className="ml-auto text-[10px] text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full font-semibold">
                    {aktivitas.length} aktivitas
                  </span>
                </div>

                {aktivitas.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-2">
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100">
                      <Activity size={18} className="text-slate-300" />
                    </div>
                    <p className="text-sm text-slate-400 font-medium">Belum ada pengumpulan project</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {aktivitas.map((item, index) => (
                      <div key={index} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-blue-50/40 hover:border-blue-100 transition-all duration-200">
                        <div className="w-10 h-10 flex-shrink-0 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-sm shadow-emerald-200">
                          <span className="text-[11px] font-extrabold text-white">{item.progres}%</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate leading-snug">{item.judul_tugas}</p>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{item.karyawan}</p>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{item.catatan || 'Pengumpulan project'}</p>
                          {item.project_file && (
                            <p className="text-[10px] text-[#4F80FF] mt-0.5 truncate">📎 {item.project_file}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-slate-400">
                              {item.submitted_at ? new Date(item.submitted_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                              item.workflow_status === 'Completed' ? 'bg-emerald-100 text-emerald-600' :
                              item.workflow_status === 'Revision Submitted' ? 'bg-violet-100 text-violet-600' :
                              'bg-orange-100 text-orange-600'
                            }`}>
                              {item.workflow_status === 'Submitted' ? 'Menunggu Review' :
                               item.workflow_status === 'Under Review' ? 'Sedang Direview' :
                               item.workflow_status === 'Revision Submitted' ? 'Revisi Direview' :
                               item.workflow_status === 'Completed' ? 'Selesai' : item.workflow_status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>

        {/* Password Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100">
              <div className="px-6 pt-6 pb-4 border-b border-slate-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold mb-1">Keamanan</p>
                    <h2 className="text-base font-bold text-slate-800">Ubah Password</h2>
                  </div>
                  <button onClick={() => setShowPasswordModal(false)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors duration-200">
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="px-6 py-5 space-y-4">
                {[
                  { label: "Password Lama", name: "old_password", show: showOldPassword, toggle: () => setShowOldPassword(!showOldPassword) },
                  { label: "Password Baru", name: "new_password", show: showNewPassword, toggle: () => setShowNewPassword(!showNewPassword) },
                  { label: "Konfirmasi Password Baru", name: "new_password_confirmation", show: showConfirmPassword, toggle: () => setShowConfirmPassword(!showConfirmPassword) },
                ].map(({ label, name, show, toggle }) => (
                  <div key={name}>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-[0.12em] font-bold mb-1.5">{label}</label>
                    <div className="relative">
                      <input type={show ? "text" : "password"} name={name} value={passwordData[name]} onChange={handlePasswordChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 pr-10 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:border-[#4F80FF] focus:ring-4 focus:ring-blue-50 transition-all duration-200" />
                      <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                        {show ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 pb-6 flex gap-3">
                <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200">
                  Batal
                </button>
                <button onClick={handleSavePassword} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 hover:shadow-blue-300 transition-all duration-200">
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        <NotificationModal isOpen={notification.isOpen} type={notification.type} message={notification.message} onClose={hideNotification} />
      </div>

      {showCooldownModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 pt-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-200">
                  <CheckCircle size={18} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Berhasil</p>
                  <h2 className="text-base font-bold text-slate-800">Password Berubah</h2>
                </div>
              </div>
            </div>

            <div className="px-6 py-5 text-center">
              <p className="text-sm text-slate-600 mb-4">
                Password Anda berhasil diubah. Anda akan keluar dari aplikasi dalam:
              </p>
              <div className="flex items-center justify-center gap-2">
                <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-lg shadow-blue-200">
                  <span className="text-2xl font-extrabold text-white">{cooldownCount}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4">
                Silakan masuk kembali dengan password baru
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Profil;