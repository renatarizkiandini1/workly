import React, { useEffect, useState } from "react";
import HeroImg from "../../assets/hero.png";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../../api/services";
import Modal from "../../components/Modal";

const LoginPage = () => {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, type: "", message: "" });
  const navigate = useNavigate();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true); // animasi langsung jalan
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await authService.login(email, password);
      setModal({ show: true, type: "success", message: data.message || "Login berhasil!" });
      
      setTimeout(() => {
        if (data.user.role === "Mentor") {
          navigate("/dashboardmentor");
        } else {
          navigate("/dashboardkaryawan");
        }
      }, 1500);
    } catch (err) {
      setModal({ 
        show: true, 
        type: "error", 
        message: err.response?.data?.message || "Login gagal!" 
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden relative">
      
      <Modal 
        show={modal.show} 
        onClose={() => setModal({ ...modal, show: false })} 
        type={modal.type} 
        message={modal.message} 
      />
      
      {/* Panah kembali */}
      <Link
        to="/"
        className="absolute top-6 left-6 text-black text-2xl lg:text-3xl font-bold hover:text-gray-700 transition z-50"
      >
        &larr;
      </Link>

      <div className="grid lg:grid-cols-2 min-h-screen">

        {/* LEFT SIDE - Ilustrasi */}
        <div
          className={`bg-[#D9E4E8] flex flex-col justify-center items-center p-16 lg:p-28 transition-all duration-700 ${
            visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
          }`}
        >
          <h2 className="text-3xl lg:text-4xl font-semibold mb-6 text-slate-800 text-center max-w-xl">
            Pantau progres tugas karyawan <br /> secara real-time dan visual
          </h2>

          <p className="text-slate-700 text-lg lg:text-xl text-center mb-10 max-w-lg">
            Workly memudahkan manajemen dalam mengawasi aktivitas kerja secara terstruktur, 
            meningkatkan transparansi, dan mendukung pengambilan keputusan berbasis data.
          </p>

          <img
            src={HeroImg}
            alt="Ilustrasi Monitoring"
            className="w-full max-w-xl lg:max-w-2xl object-contain"
          />
        </div>

        {/* RIGHT SIDE - Form Login */}
        <div
          className={`flex flex-col justify-center items-center bg-white p-16 lg:p-28 transition-all duration-700 ${
            visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"
          }`}
        >
          <div className="w-full max-w-sm">
            {/* Judul Workly */}
            <h2 className="text-3xl lg:text-4xl font-semibold mb-8 text-center text-slate-800">
              Workly
            </h2>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-5 py-4 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F80FF] text-slate-700"
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-5 py-4 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F80FF] text-slate-700"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#4F80FF] text-white rounded-lg font-semibold hover:bg-blue-600 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? "Loading..." : "Log In"}
              </button>
            </form>

            <p className="mt-4 text-sm text-gray-600 text-center">
              Demo Mentor: mentor@test.com / Ren1234<br/>
              Demo Karyawan: budi@test.com / Bud1234
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
