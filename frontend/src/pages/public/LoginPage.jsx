import React, { useState } from "react";
import HeroImg from "../../assets/hero.png";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../../api/services";
import Modal from "../../components/Modal";
import { Eye, EyeOff, ArrowLeft, Check } from "lucide-react";

const LoginPage = () => {
  const [visible] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, type: "", message: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authService.login(email, password, rememberMe);
      setModal({ show: true, type: "success", message: data.message || "Login berhasil!" });
      setTimeout(() => {
        if (data.user && data.user.role === "Mentor") {
          navigate("/dashboardmentor");
        } else {
          navigate("/dashboardkaryawan");
        }
      }, 1500);
    } catch (err) {
      setModal({
        show: true,
        type: "error",
        message: err.response?.data?.message || "Login gagal!",
      });
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

          .gradient-text {
            background: linear-gradient(135deg, #4F80FF 0%, #7B5EA7 60%, #A855F7 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
          }
          
          .float-anim { animation: float 5s ease-in-out infinite; }
        `}
      </style>

      <Modal show={modal.show} onClose={() => setModal({ ...modal, show: false })} type={modal.type} message={modal.message}/>

      <div className="flex flex-1 h-full overflow-hidden">
        <div className={`hidden lg:flex flex-col justify-center items-center w-1/2 h-full bg-gradient-to-br from-[#f0f7ff] via-[#e6f3ff] to-[#dbeafe] px-16 xl:px-24 relative overflow-hidden transition-all duration-700 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"}`}>
          <div className="absolute w-[360px] h-[360px] rounded-full bg-blue-300/40 opacity-30 blur-[80px] -top-20 -right-16 pointer-events-none" />
          <div className="absolute w-[260px] h-[260px] rounded-full bg-blue-200/30 opacity-25 blur-[60px] bottom-0 left-0 pointer-events-none" />

          <div className="relative z-10 text-center max-w-lg">
            <h2 className="text-3xl xl:text-4xl font-extrabold text-slate-900 leading-[1.15] tracking-tight mb-5">
              Pantau Tim Lebih{" "}
              <span className="gradient-text">Cerdas & Efisien</span>
            </h2>

            <p className="text-slate-500 text-sm xl:text-base leading-relaxed mb-10">
              Workly memudahkan manajemen memantau progres tugas karyawan secara real-time,
              meningkatkan transparansi, dan memvisualisasikan data kinerja tim.
            </p>

            <img src={HeroImg} alt="Dashboard Workly" className="float-anim w-full max-w-md drop-shadow-2xl mx-auto"/>
          </div>
        </div>

        <div className={`flex flex-col justify-center items-center w-full lg:w-1/2 h-full bg-white px-6 md:px-12 xl:px-20 relative overflow-y-auto transition-all duration-700 ${visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}>
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <Link to="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#3b82f6] transition-colors text-sm mb-4">
                <ArrowLeft size={16} />
                Kembali
              </Link>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
                Selamat Datang
              </h1>
              <p className="text-slate-500 text-sm">Masuk untuk melanjutkan ke dashboard Anda.</p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 tracking-wide uppercase">
                  Email :
                </label>
                <input type="email" placeholder="Masukkan email anda" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-blue-100 text-slate-700 text-sm placeholder:text-slate-400 transition-all bg-slate-50 focus:bg-white"/>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 tracking-wide uppercase">
                  Password :
                </label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} placeholder="Masukkan password anda" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-3 pr-11 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-blue-100 text-slate-700 text-sm placeholder:text-slate-400 transition-all bg-slate-50 focus:bg-white"/>
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setRememberMe(!rememberMe)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${rememberMe ? "bg-gradient-to-r from-[#3b82f6] to-[#2563eb] border-transparent" : "border-slate-300 hover:border-slate-400"}`}>
                  {rememberMe && <Check size={12} className="text-white" />}
                </button>
                <span className="text-sm text-slate-600">Ingat saya</span>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-200/50 hover:shadow-blue-300/60 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="40" strokeDashoffset="10" />
                    </svg>
                    Memproses...
                  </span>
                ) : "Masuk"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;