import React, { useEffect, useRef, useState } from "react";
import Navbar from "../../components/Navbar";
import { Target, Eye, History, CheckCircle2 } from "lucide-react";

/* ── Hook ── */
const useInView = (threshold = 0.15) => {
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

/* ── VMCard (Visi / Misi) ── */
const VMCard = ({ icon, title, desc, accent = "blue", delay = 0 }) => {
  const [ref, inView] = useInView();
  const accents = {
    blue: {
      wrap: "from-[#4F80FF] to-[#7B5EA7]",
      bg: "bg-blue-50",
      border: "border-blue-100",
      label: "text-[#4F80FF]",
    },
    violet: {
      wrap: "from-[#7B5EA7] to-[#A855F7]",
      bg: "bg-violet-50",
      border: "border-violet-100",
      label: "text-violet-600",
    },
  };
  const a = accents[accent];
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`group relative bg-white rounded-3xl p-8 lg:p-10 border border-slate-100
        shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_40px_rgba(79,128,255,0.18)]
        hover:-translate-y-2 transition-all duration-500 overflow-hidden
        ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
    >
      <div className="absolute -top-8 -right-8 w-28 h-28 bg-blue-50 rounded-full
        group-hover:bg-blue-100 transition-colors duration-500" />
      <div className="relative z-10">
        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl
          bg-gradient-to-br ${a.wrap} text-white mb-6 shadow-lg
          group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <h3 className="font-bold text-xl text-slate-800 mb-3 tracking-tight">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
};

/* ── Timeline Item ── */
const TimelineItem = ({ year, text, delay = 0 }) => {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`flex gap-5 items-start transition-all duration-600
        ${inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"}`}
    >
      <div className="shrink-0 flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7]
          flex items-center justify-center shadow-md">
          <CheckCircle2 size={18} className="text-white" />
        </div>
        <div className="w-px flex-1 bg-gradient-to-b from-blue-300 to-transparent mt-2 min-h-[40px]" />
      </div>
      <div className="pb-8">
        {year && (
          <span className="inline-block text-[#4F80FF] text-xs font-bold tracking-widest
            uppercase mb-2 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            {year}
          </span>
        )}
        <p className="text-slate-600 text-base lg:text-lg leading-relaxed">{text}</p>
      </div>
    </div>
  );
};

/* ── Main ── */
const AboutPage = () => {
  const [heroRef] = useInView(0.05);
  const [vmRef, vmInView] = useInView(0.1);
  const [histRef, histInView] = useInView(0.1);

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
          .hero-tag { animation: fadeSlideUp 0.55s ease both; animation-delay: 0.1s; }
          .hero-h1  { animation: fadeSlideUp 0.65s ease both; animation-delay: 0.25s; }
          .hero-p   { animation: fadeSlideUp 0.65s ease both; animation-delay: 0.4s; }
        `}
      </style>

      <Navbar />

      <section ref={heroRef} className="relative min-h-screen pt-36 lg:pt-44 pb-16 px-6 lg:px-24 bg-gradient-to-br from-[#EEF3FF] via-[#F0EEFF] to-[#F8FAFF] overflow-hidden">
        <div className="absolute top-[-100px] right-[-80px] w-[440px] h-[440px] bg-blue-300 rounded-full opacity-30 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[-60px] left-[-60px] w-[320px] h-[320px] bg-purple-300 rounded-full opacity-25 blur-[70px] pointer-events-none" />

        <div className="relative z-10 max-w-[1320px] mx-auto">
          <div className="hero-tag inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-blue-100 rounded-full px-4 py-2 mb-7 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#4F80FF] animate-pulse" />
            <span className="text-[#4F80FF] text-xs font-semibold tracking-wide uppercase">
              Tentang Workly
            </span>
          </div>

          <h1 className="hero-h1 text-[38px] lg:text-[60px] font-extrabold leading-[1.08] text-slate-900 tracking-tight mb-6 max-w-3xl">
            Membangun Budaya Kerja{" "}
            <span className="gradient-text">Transparan & Produktif</span>
          </h1>

          <p className="hero-p text-base lg:text-xl text-slate-600 leading-relaxed max-w-xl">
            Workly hadir sebagai sistem monitoring aktivitas karyawan berbasis web yang membantu
            manajemen memantau progres tugas secara{" "}
            <strong className="text-slate-800 font-semibold">real-time</strong>, meningkatkan
            transparansi kerja, dan mendukung keputusan berbasis data.
          </p>
        </div>
      </section>

      <section ref={vmRef} className="py-24 lg:py-36 px-6 lg:px-24 bg-[#F8FAFF]">
        <div className="max-w-[1320px] mx-auto">
          <div className={`mb-14 lg:mb-20 transition-all duration-700 ${vmInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <span className="inline-block text-[#4F80FF] text-xs font-bold tracking-[0.15em] uppercase mb-4 bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
              Nilai Kami
            </span>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Visi & Misi
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            <VMCard delay={0} accent="blue" icon={<Eye size={22} />} title="Visi Kami" desc="Menjadi platform monitoring produktivitas terpercaya yang membantu perusahaan memantau aktivitas karyawan secara transparan, efisien, dan berbasis data."/>
            <VMCard delay={120} accent="violet" icon={<Target size={22} />} title="Misi Kami" desc="Menyediakan sistem monitoring objektif yang memudahkan manajemen dan karyawan bekerja lebih produktif tanpa tekanan berlebih, didukung data yang akurat dan real-time."/>
          </div>
        </div>
      </section>

      <section ref={histRef} className="py-24 lg:py-36 px-6 lg:px-24 relative overflow-hidden bg-gradient-to-br from-[#F0FDF8] via-[#ECFDF5] to-[#F0FDFA]">
        <div className="absolute top-[-100px] right-[-80px] w-[380px] h-[380px] bg-emerald-100 rounded-full opacity-60 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1320px] mx-auto">
          <div className={`flex items-center gap-4 mb-14 lg:mb-20 transition-all duration-700 ${histInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md">
              <History size={20} />
            </div>
            <div>
              <span className="block text-emerald-600 text-xs font-bold tracking-[0.15em]uppercase mb-1">
                Perjalanan
              </span>
              <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                Perjalanan Workly
              </h2>
            </div>
          </div>

          <div className="max-w-2xl">
            <TimelineItem delay={0} year="Awal Mula" text="Workly lahir dari kebutuhan perusahaan modern akan transparansi data kerja, terutama seiring meningkatnya tren remote dan hybrid working yang membutuhkan sistem monitoring yang andal."/>
            <TimelineItem delay={120} year="Berkembang" text="Platform ini memungkinkan monitoring aktivitas tim dilakukan secara objektif, sehingga data menjadi dasar evaluasi kinerja — bukan asumsi semata."/>
            <TimelineItem delay={240} year="Kini" text="Workly terus berkembang dengan fokus pada kemudahan penggunaan, keamanan data, dan insight produktivitas yang relevan dengan dunia kerja modern."/>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 px-6 lg:px-24 text-center
        text-slate-400 text-sm">
        © {new Date().getFullYear()} Workly. All rights reserved.
      </footer>
    </div>
  );
};

export default AboutPage;