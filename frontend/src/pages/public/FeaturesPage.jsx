import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import { Clock, BarChart3, Shield, TrendingUp, Zap } from "lucide-react";

const FeaturesPage = () => {
  const [visibleSections, setVisibleSections] = useState({});

  // scroll animation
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
    <div className="bg-white min-h-screen overflow-x-hidden">
      <Navbar />

      {/* HERO FEATURE - Hanya teks */}
      <section
        className={`bg-[#D9E4E8] pt-36 lg:pt-44 pb-36 lg:pb-40 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[0] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto text-left">
          <h1 className="text-[46px] lg:text-[56px] font-extrabold leading-tight lg:leading-[1.05] text-slate-900 mb-4 lg:mb-6">
            Fitur Powerful untuk <br />
            <span className="text-[#4F80FF]">Monitoring Produktivitas Tim</span>
          </h1>
          <p className="text-slate-700 text-lg lg:text-xl leading-relaxed max-w-2xl">
            Dengan sistem monitoring Workly, manajemen dapat memantau progres tugas karyawan secara real-time, 
            memperoleh data aktivitas yang terstruktur, dan membantu pengambilan keputusan yang lebih objektif.
          </p>
        </div>
      </section>

      {/* FEATURE BOX */}
      <section
        className={`bg-[#F2ECE5] py-32 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[1] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-14 lg:mb-20 tracking-tight">
            Pantau Lebih Mudah, Kelola Lebih Teratur
          </h2>

          <div className="grid md:grid-cols-3 gap-10 lg:gap-16">
            <FeatureCard
              icon={<Clock size={36} />}
              title="Pelacakan Real-Time"
              desc="Pantau progres tugas secara langsung tanpa delay, sehingga manajemen bisa bertindak lebih cepat."
            />

            <FeatureCard
              icon={<BarChart3 size={36} />}
              title="Visualisasi Data"
              desc="Dashboard intuitif menampilkan grafik performa tim, memudahkan evaluasi dan perencanaan."
            />

            <FeatureCard
              icon={<Shield size={36} />}
              title="Keamanan Data"
              desc="Semua data aktivitas tim tersimpan aman dengan sistem perlindungan modern."
            />
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section
        className={`bg-[#C5D6DC] py-32 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[2] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-14 lg:mb-20 tracking-tight text-center">
            Dampak Nyata untuk Tim Anda
          </h2>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
            <BenefitCard
              icon={<TrendingUp size={28} />}
              title="Produktivitas Meningkat"
              desc="Distribusi tugas lebih adil berdasarkan data performa aktual, membantu tim bekerja lebih fokus."
            />

            <BenefitCard
              icon={<Zap size={28} />}
              title="Keputusan Lebih Cepat"
              desc="Insight real-time membantu leader mengambil keputusan yang lebih tepat."
            />

            <BenefitCard
              icon={<Shield size={28} />}
              title="Transparansi Kerja"
              desc="Semua aktivitas tim tercatat jelas untuk meningkatkan akuntabilitas."
            />

            <BenefitCard
              icon={<BarChart3 size={28} />}
              title="Efisiensi Operasional"
              desc="Kurangi reporting manual dan meeting tidak perlu karena semua data tersedia."
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        className={`bg-[#F2ECE5] py-32 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[3] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-14 lg:mb-20 tracking-tight">
            Pertanyaan Umum
          </h2>

          <div className="space-y-6">
            <FAQ
              q="Apakah platform bisa digunakan remote team?"
              a="Ya, platform dirancang fleksibel untuk tim remote, hybrid, maupun onsite."
            />
            <FAQ
              q="Apakah data aktivitas aman?"
              a="Data terenkripsi dan dilindungi dengan standar keamanan modern."
            />
            <FAQ
              q="Bisa integrasi tools lain?"
              a="Mendukung integrasi workflow tools populer untuk meningkatkan produktivitas."
            />
            <FAQ
              q="Cocok untuk startup kecil?"
              a="Sangat cocok, karena membantu tim kecil tetap efisien sejak awal."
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
    <div className="text-slate-800 p-4 lg:p-5 bg-white rounded-xl shadow-md">{icon}</div>
    <div>
      <h3 className="font-semibold text-lg lg:text-xl text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-600 text-sm lg:text-base leading-relaxed">{desc}</p>
    </div>
  </div>
);

const FAQ = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left text-lg font-semibold flex justify-between text-slate-800"
      >
        {q} <span>{open ? "-" : "+"}</span>
      </button>
      <div
        className={`transition-all duration-400 overflow-hidden ${
          open ? "max-h-40 mt-3 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-slate-600 text-sm">{a}</p>
      </div>
    </div>
  );
};

export default FeaturesPage;
