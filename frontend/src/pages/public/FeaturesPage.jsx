import React, { useState, useEffect, useRef } from "react";
import Navbar from "../../components/Navbar";
import {
  Clock, BarChart3, Shield, TrendingUp, Zap,
  ChevronDown, CheckCircle2, Users, Globe,
} from "lucide-react";

const useInView = (threshold = 0.12) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

const FeatureCard = ({ icon, title, desc, delay = 0, accent = "blue" }) => {
  const [ref, inView] = useInView();
  const accents = {
    blue:   { from: "from-[#4F80FF]", to: "to-[#7B5EA7]", bg: "bg-blue-50" },
    indigo: { from: "from-[#6B6EFF]", to: "to-[#A78BFA]", bg: "bg-indigo-50" },
    violet: { from: "from-[#8B5CF6]", to: "to-[#EC4899]", bg: "bg-violet-50" },
  };
  const a = accents[accent];
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`group relative bg-white rounded-3xl p-8 lg:p-10 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_48px_rgba(79,128,255,0.14)] hover:-translate-y-2 transition-all duration-500 overflow-hidden ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
      <div className={`absolute -top-10 -right-10 w-32 h-32 ${a.bg} rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative z-10">
        <div className={`inline-flex items-center justify-center w-[52px] h-[52px] rounded-2xl bg-gradient-to-br ${a.from} ${a.to} text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <h3 className="font-bold text-xl text-slate-800 mb-3 tracking-tight">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
};

const BenefitCard = ({ icon, title, desc, delay = 0 }) => {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`group flex gap-5 items-start bg-white/70 backdrop-blur-sm border border-white rounded-2xl p-7 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
      <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 text-base lg:text-lg mb-1.5">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
};

const FAQ = ({ q, a, delay = 0 }) => {
  const [open, setOpen] = useState(false);
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition-all duration-500 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
      <button onClick={() => setOpen(!open)} className={`w-full text-left flex justify-between items-center gap-4 px-7 py-5 rounded-2xl border transition-all duration-300 group ${open ? "bg-[#4F80FF] border-[#4F80FF] shadow-lg shadow-blue-200" : "bg-white border-slate-100 hover:border-blue-200 hover:shadow-md"}`}>
        <span className={`text-sm md:text-base font-semibold ${open ? "text-white" : "text-slate-800"}`}>
          {q}
        </span>
        <ChevronDown size={18} className={`shrink-0 transition-all duration-300 ${open ? "rotate-180 text-white" : "text-slate-400 group-hover:text-[#4F80FF]"}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="px-7 py-4 bg-blue-50/60 rounded-b-2xl border border-t-0 border-blue-100">
          <p className="text-slate-600 text-sm leading-relaxed">{a}</p>
        </div>
      </div>
    </div>
  );
};

const SectionLabel = ({ children, color = "blue" }) => {
  const colors = {
    blue:    "text-[#4F80FF] bg-blue-50 border-blue-100",
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-100",
    rose:    "text-rose-500 bg-rose-50 border-rose-100",
  };
  return (
    <span className={`inline-block text-xs font-bold tracking-[0.15em] uppercase
      mb-4 px-4 py-1.5 rounded-full border ${colors[color]}`}>
      {children}
    </span>
  );
};

const FeaturesPage = () => {
  const [featRef, featInView] = useInView(0.08);
  const [benRef, benInView] = useInView(0.08);

  return (
    <div className="min-h-screen bg-[#F8FAFF] overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

          .gradient-text {
            background: linear-gradient(135deg, #4F80FF 0%, #7B5EA7 60%, #A855F7 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(28px); }
            to   { opacity: 1; transform: translateY(0); }
          }
            
          .h1 { animation: fadeSlideUp 0.6s ease both; animation-delay: 0.1s; }
          .h2 { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.25s; }
          .h3 { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.4s; }
          .h4 { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.55s; }
        `}
      </style>

      <Navbar />

      <section className="relative min-h-screen pt-36 lg:pt-44 pb-16 px-6 lg:px-24 bg-gradient-to-br from-[#EEF3FF] via-[#F0EEFF] to-[#F8FAFF] overflow-hidden">
        <div className="absolute w-[440px] h-[440px] rounded-full bg-blue-200 opacity-25 blur-[80px] -top-24 -right-20 pointer-events-none" />
        <div className="absolute w-[300px] h-[300px] rounded-full bg-purple-200 opacity-20 blur-[70px] bottom-0 left-0 pointer-events-none" />

        <div className="relative z-10 max-w-[1320px] mx-auto">
          <div className="h1 inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-blue-100 rounded-full px-4 py-2 mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#4F80FF] animate-pulse" />
            <span className="text-[#4F80FF] text-xs font-semibold tracking-wide uppercase">
              Fitur Lengkap Workly
            </span>
          </div>

          <h1 className="h2 text-[38px] lg:text-[60px] font-extrabold leading-[1.08] text-slate-900 tracking-tight mb-6 max-w-3xl">
            Fitur Powerful untuk{" "}
            <span className="gradient-text">Monitoring Produktivitas Tim</span>
          </h1>

          <p className="h3 text-slate-600 text-base lg:text-lg leading-relaxed max-w-xl">
            Dengan sistem monitoring Workly, manajemen dapat memantau progres tugas karyawan
            secara <strong className="text-slate-800 font-semibold">real-time</strong>,
            memperoleh data aktivitas terstruktur, dan membuat keputusan yang lebih objektif.
          </p>

          <div className="h4 flex flex-wrap gap-6 mt-10">
            {[
              { icon: <Users size={15} />, label: "500+ Tim Aktif" },
              { icon: <Globe size={15} />, label: "Remote-Ready" },
              { icon: <CheckCircle2 size={15} />, label: "Mudah Digunakan" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <span className="text-[#4F80FF]">{icon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={featRef} className="py-24 lg:py-36 px-6 lg:px-24 bg-[#F8FAFF]">
        <div className="max-w-[1320px] mx-auto">
          <div className={`mb-14 lg:mb-20 transition-all duration-700 ${featInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <SectionLabel color="blue">Fitur Utama</SectionLabel>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Pantau Lebih Mudah,{" "}
              <span className="text-slate-500 font-semibold">Kelola Lebih Teratur</span>
            </h2>
            <p className="text-slate-500 text-base lg:text-lg leading-relaxed max-w-lg">
              Tiga pilar utama yang membuat monitoring tim jadi efisien dan transparan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <FeatureCard delay={0}   accent="blue"   icon={<Clock size={22} />}    title="Pelacakan Real-Time" desc="Pantau progres tugas secara langsung tanpa delay — manajemen bisa bertindak lebih cepat sebelum masalah meluas." />
            <FeatureCard delay={100} accent="indigo" icon={<BarChart3 size={22} />} title="Visualisasi Data"    desc="Dashboard intuitif menampilkan grafik performa tim secara otomatis tanpa perlu spreadsheet manual." />
            <FeatureCard delay={200} accent="violet" icon={<Shield size={22} />}   title="Keamanan Data"       desc="Data aktivitas tim tersimpan aman dengan enkripsi end-to-end dan kontrol akses berbasis peran." />
          </div>
        </div>
      </section>

      <section ref={benRef} className="py-24 lg:py-36 px-6 lg:px-24 relative overflow-hidden bg-gradient-to-br from-[#F0FDF8] via-[#ECFDF5] to-[#F0FDFA]">
        <div className="absolute -top-24 -right-16 w-[400px] h-[400px] bg-emerald-100 rounded-full opacity-50 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-[1320px] mx-auto">
          <div className={`text-center mb-14 lg:mb-20 transition-all duration-700 ${benInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <SectionLabel color="emerald">Manfaat</SectionLabel>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Dampak Nyata untuk Tim Anda
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-base lg:text-lg leading-relaxed">
              Dirasakan ratusan tim sejak hari pertama penggunaan.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
            <BenefitCard delay={0}   icon={<TrendingUp size={18} />} title="Produktivitas Meningkat"  desc="Distribusi tugas lebih adil berdasarkan data performa aktual — membantu tim bekerja lebih fokus." />
            <BenefitCard delay={100} icon={<Zap size={18} />}        title="Keputusan Lebih Cepat"    desc="Insight real-time membantu leader mengambil keputusan tepat tanpa menunggu laporan manual." />
            <BenefitCard delay={200} icon={<Shield size={18} />}     title="Transparansi Kerja"       desc="Semua aktivitas tim tercatat jelas untuk meningkatkan akuntabilitas dan komunikasi internal." />
            <BenefitCard delay={300} icon={<BarChart3 size={18} />}  title="Efisiensi Operasional"    desc="Kurangi meeting dan reporting manual — data tersedia terstruktur kapan pun dibutuhkan." />
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-36 px-6 lg:px-24 bg-[#F8FAFF]">
        <div className="max-w-[1320px] mx-auto">
          <div className="mb-14 lg:mb-20">
            <SectionLabel color="rose">FAQ</SectionLabel>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Pertanyaan Umum
            </h2>
            <p className="text-slate-500 text-base lg:text-lg leading-relaxed max-w-lg">
              Belum yakin? Temukan jawaban atas pertanyaan yang paling sering ditanyakan.
            </p>
          </div>
          <div className="max-w-3xl space-y-3">
            <FAQ delay={0}   q="Apakah platform bisa digunakan remote team?"       a="Ya, platform dirancang fleksibel untuk tim remote, hybrid, maupun onsite. Selama ada koneksi internet, semua fitur bisa diakses penuh." />
            <FAQ delay={75}  q="Apakah data aktivitas karyawan aman?"              a="Data terenkripsi dengan standar industri dan dilindungi akses berbasis peran — hanya pihak berwenang yang dapat melihatnya." />
            <FAQ delay={150} q="Bisakah Workly diintegrasikan dengan tools lain?"  a="Ya, Workly mendukung integrasi dengan berbagai workflow tools populer untuk memaksimalkan produktivitas tim Anda." />
            <FAQ delay={225} q="Apakah Workly cocok untuk startup kecil?"          a="Sangat cocok. Workly dirancang scalable — mulai dari tim 3 orang hingga ratusan karyawan, dengan pricing yang fleksibel." />
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 px-6 text-center text-slate-400 text-sm">
        © {new Date().getFullYear()} Workly. All rights reserved.
      </footer>
    </div>
  );
};

export default FeaturesPage;