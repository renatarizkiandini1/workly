import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import HeroImg from "../../assets/hero.png";
import {
  Clock,
  BarChart3,
  Shield,
  TrendingUp,
  PieChart,
  Database,
  Zap,
} from "lucide-react";

const LandingPage = () => {
  const [visibleSections, setVisibleSections] = useState({});

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll(".animate-section");
      const scrollY = window.scrollY + window.innerHeight * 0.8;

      sections.forEach((section, index) => {
        if (section.offsetTop < scrollY) {
          setVisibleSections((prev) => ({ ...prev, [index]: true }));
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* HERO SECTION */}
      <section
        className={`bg-[#D9E4E8] pt-36 lg:pt-44 pb-36 lg:pb-40 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[0] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
          {/* Teks Hero */}
          <div className="flex-1">
            <h1 className="text-[46px] lg:text-[60px] font-extrabold leading-tight lg:leading-[1.05] text-slate-900 tracking-tight mb-4 lg:mb-6">
              Fitur Powerful <br />
              <span className="text-[#4F80FF]">
                Untuk Monitoring Produktivitas Tim
              </span>
            </h1>
            <p className="text-slate-700 text-lg lg:text-xl leading-relaxed max-w-xl -mt-1 lg:-mt-2">
              Workly menyediakan sistem monitoring tugas karyawan berbasis web
              yang memudahkan manajemen memantau progres pekerjaan tim secara real-time,
              meningkatkan transparansi, dan memvisualisasikan data aktivitas agar evaluasi kinerja lebih mudah.
            </p>
          </div>

          {/* Gambar Hero */}
          <div className="flex-1 flex justify-center lg:justify-end">
            <img
              src={HeroImg}
              alt="Ilustrasi Monitoring"
              className="w-full max-w-xl lg:max-w-2xl" // gambar lebih besar
            />
          </div>
        </div>
      </section>

      {/* CORE FEATURES */}
      <section
        className={`bg-[#F2ECE5] py-36 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[1] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-14 lg:mb-20 tracking-tight">
            Fitur Utama Sistem
          </h2>

          <div className="grid md:grid-cols-3 gap-10 lg:gap-16">
            <FeatureCard
              icon={<Clock size={36} />}
              title="Real-Time Tracking"
              desc="Pantau progres tugas tim secara langsung tanpa delay, sehingga manajemen bisa mengambil tindakan cepat."
            />

            <FeatureCard
              icon={<BarChart3 size={36} />}
              title="Visualisasi Data"
              desc="Dashboard interaktif membantu memahami performa tim secara cepat dan objektif."
            />

            <FeatureCard
              icon={<Shield size={36} />}
              title="Keamanan Data"
              desc="Data aktivitas tim tersimpan aman dengan sistem keamanan modern."
            />
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section
        className={`bg-[#C5D6DC] py-36 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[2] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-14 lg:mb-20 tracking-tight text-center">
            Manfaat Nyata Untuk Tim Anda
          </h2>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
            <BenefitCard
              icon={<TrendingUp size={28} />}
              title="Produktivitas Meningkat"
              desc="Distribusi tugas lebih adil berdasarkan data performa aktual, memaksimalkan output tim."
            />

            <BenefitCard
              icon={<PieChart size={28} />}
              title="Keputusan Lebih Cepat"
              desc="Insight real-time membantu leader mengambil keputusan secara objektif dan tepat waktu."
            />

            <BenefitCard
              icon={<Database size={28} />}
              title="Transparansi Kerja"
              desc="Semua aktivitas tim tercatat jelas, meningkatkan akuntabilitas dan komunikasi internal."
            />

            <BenefitCard
              icon={<Zap size={28} />}
              title="Efisiensi Operasional"
              desc="Kurangi meeting dan reporting manual karena semua data sudah tersedia dan terstruktur."
            />
          </div>
        </div>
      </section>
    </div>
  );
};

/* COMPONENTS */
const FeatureCard = ({ icon, title, desc }) => (
  <div className="bg-white p-10 lg:p-14 rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
    <div className="text-[#4F80FF] mb-5 lg:mb-6">{icon}</div>
    <h3 className="font-extrabold text-xl lg:text-2xl text-slate-800 mb-3">{title}</h3>
    <p className="text-slate-600 text-sm lg:text-base leading-relaxed">{desc}</p>
  </div>
);

const BenefitCard = ({ icon, title, desc }) => (
  <div className="bg-white/40 backdrop-blur-md p-8 lg:p-12 rounded-2xl flex gap-5 lg:gap-6 items-center border border-white/50 hover:bg-white/80 hover:-translate-y-1 transition-all duration-300">
    <div className="text-slate-800 p-4 lg:p-5 bg-white rounded-xl shadow-md">
      {icon}
    </div>
    <div>
      <h3 className="font-semibold text-lg lg:text-xl text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-600 text-sm lg:text-base leading-relaxed">{desc}</p>
    </div>
  </div>
);

export default LandingPage;
