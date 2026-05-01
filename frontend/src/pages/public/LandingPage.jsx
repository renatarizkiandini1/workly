import React, { useEffect, useState, useRef } from "react";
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
  CheckCircle2,
} from "lucide-react";

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

const FeatureCard = ({ icon, title, desc, delay = 0 }) => {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms`, fontFamily: "inherit",}} className={`group relative bg-white rounded-3xl p-8 lg:p-10 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_40px_rgba(79,128,255,0.18)] hover:-translate-y-2 transition-all duration-500 overflow-hidden ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
      <div className="absolute -top-8 -right-8 w-28 h-28 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors duration-500" />
      <div className="relative z-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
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
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`group flex gap-5 items-start bg-white/70 backdrop-blur-sm border border-white rounded-2xl p-7 lg:p-8 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-400 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
      <div className="shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 text-base lg:text-lg mb-1.5">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
};

const LandingPage = () => {
  const [heroRef] = useInView(0.05);
  const [featRef, featInView] = useInView(0.1);
  const [benRef, benInView] = useInView(0.1);

  return (
    <div className="min-h-screen bg-[#f8faff] overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap');

          .gradient-text {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 60%, #1d4ed8 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          .hero-blob {
            position: absolute;
            border-radius: 50%;
            filter: blur(80px);
            opacity: 0.35;
            pointer-events: none;
          }

          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-18px) rotate(2deg); }
          }

          .float-anim {
            animation: float 6s ease-in-out infinite;
          }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(32px); }
            to   { opacity: 1; transform: translateY(0); }
          }

          .hero-tag    { animation: fadeSlideUp 0.6s ease both; animation-delay: 0.1s; }
          .hero-h1     { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.25s; }
          .hero-p      { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.4s; }
          .hero-stats  { animation: fadeSlideUp 0.7s ease both; animation-delay: 0.7s; }
          .hero-img    { animation: fadeSlideUp 0.9s ease both; animation-delay: 0.3s; }
        `}
      </style>

      <Navbar />

      <section ref={heroRef} className="relative min-h-screen flex flex-col justify-center pt-24 lg:pt-28 pb-16 lg:pb-20 px-6 lg:px-24">
        <div className="hero-blob w-[520px] h-[520px] bg-blue-200/60 top-[-120px] right-[-100px]" style={{position:'absolute'}} />
        <div className="hero-blob w-[400px] h-[400px] bg-blue-100/50 bottom-[-80px] left-[-80px]" style={{position:'absolute'}} />

        <div className="relative z-10 max-w-[1320px] mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          <div className="flex-1 max-w-2xl">
            <div className="hero-tag inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-blue-100 rounded-full px-4 py-2 mb-7 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse" />
              <span className="text-[#3b82f6] text-xs font-semibold tracking-wide uppercase">
                Sistem Monitoring Real-Time
              </span>
            </div>

            <h1 className="hero-h1 text-[42px] lg:text-[62px] font-extrabold leading-[1.08] text-slate-900 tracking-tight mb-6">
              Monitoring Tim Lebih{" "}
              <span className="gradient-text">Cerdas & Efisien</span>
            </h1>

            <p className="hero-p text-slate-600 text-base lg:text-lg leading-relaxed mb-8 max-w-lg">
              Workly memudahkan manajemen memantau progres tugas karyawan secara{" "}
              <strong className="text-slate-800 font-semibold">real-time</strong>, meningkatkan
              transparansi, dan memvisualisasikan data kinerja tim dengan mudah.
            </p>

            <div className="hero-stats flex flex-wrap gap-4 text-xs text-slate-500 font-medium">
              {["Gratis 14 Hari", "Tanpa Kartu Kredit", "Setup 5 Menit"].map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 flex justify-center lg:justify-end">
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-3xl scale-110" />
              <img src={HeroImg} alt="Dashboard Monitoring Workly" className="hero-img relative z-10 w-full max-w-md lg:max-w-2xl drop-shadow-2xl float-anim rounded-2xl"/>
            </div>
          </div>
        </div>
      </section>

      <section ref={featRef} className="py-24 lg:py-36 px-6 lg:px-24 bg-[#F8FAFF]">
        <div className="max-w-[1320px] mx-auto">
          <div className={`text-center mb-14 lg:mb-20 transition-all duration-700 ${featInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <span className="inline-block text-[#4F80FF] text-xs font-bold tracking-[0.15em] uppercase mb-4 bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
              Fitur Utama
            </span>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Semua yang Anda Butuhkan
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-base lg:text-lg leading-relaxed">
              Dirancang khusus untuk tim modern yang ingin bergerak cepat berdasarkan data.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <FeatureCard delay={0} icon={<Clock size={22} />} title="Real-Time Tracking" desc="Pantau progres tugas tim secara langsung tanpa delay, sehingga manajemen dapat mengambil tindakan cepat sebelum masalah membesar."/>
            <FeatureCard delay={100} icon={<BarChart3 size={22} />} title="Visualisasi Data" desc="Dashboard interaktif menyajikan grafik dan ringkasan performa tim secara otomatis — tidak perlu spreadsheet manual."/>
            <FeatureCard delay={200} icon={<Shield size={22} />} title="Keamanan Data" desc="Data aktivitas tim tersimpan aman dengan enkripsi end-to-end dan kontrol akses berbasis peran."/>
          </div>
        </div>
      </section>

      <section ref={benRef} className="py-24 lg:py-36 px-6 lg:px-24 relative overflow-hidden bg-gradient-to-br from-[#F0FDF8] via-[#ECFDF5] to-[#F0FDFA]">
        <div className="absolute top-[-120px] right-[-100px] w-[480px] h-[480px] bg-emerald-100 rounded-full opacity-60 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-[1320px] mx-auto">
          <div className={`text-center mb-14 lg:mb-20 transition-all duration-700 ${benInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <span className="inline-block text-emerald-600 text-xs font-bold tracking-[0.15em] uppercase mb-4 bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100">
              Manfaat
            </span>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
              Dampak Nyata Untuk Tim Anda
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-base lg:text-lg leading-relaxed">
              Ratusan tim telah merasakan peningkatan produktivitas sejak hari pertama.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5 lg:gap-6">
            <BenefitCard delay={0} icon={<TrendingUp size={20} />} title="Produktivitas Meningkat" desc="Distribusi tugas lebih adil berdasarkan data performa aktual — memaksimalkan output tanpa menambah beban tim."/>
            <BenefitCard delay={100} icon={<PieChart size={20} />} title="Keputusan Lebih Cepat" desc="Insight real-time membantu leader mengambil keputusan secara objektif dan tepat waktu tanpa harus menunggu laporan."/>
            <BenefitCard delay={200} icon={<Database size={20} />} title="Transparansi Kerja" desc="Semua aktivitas tim tercatat jelas, meningkatkan akuntabilitas dan memperlancar komunikasi internal."/>
            <BenefitCard delay={300} icon={<Zap size={20} />} title="Efisiensi Operasional" desc="Kurangi meeting dan reporting manual — semua data sudah tersedia, terstruktur, dan mudah diakses kapan saja."/>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 px-6 lg:px-24 text-center text-slate-400 text-sm">
        © {new Date().getFullYear()} Workly. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;