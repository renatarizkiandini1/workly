import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { Target, Eye, History } from "lucide-react";

const AboutPage = () => {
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

      {/* HERO ABOUT */}
      <section
        className={`bg-[#D9E4E8] pt-36 lg:pt-44 pb-36 lg:pb-40 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[0] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto text-left">
          <span className="text-[#4F80FF] font-semibold tracking-widest uppercase text-sm lg:text-base">
            Tentang Workly
          </span>

          <h1 className="text-[46px] lg:text-[56px] font-extrabold text-slate-900 leading-tight mt-4 mb-4 lg:mb-6">
            Membangun Budaya Kerja <br />
            Transparan & Produktif
          </h1>

          <p className="text-slate-700 text-lg lg:text-xl leading-relaxed max-w-2xl">
            Workly hadir sebagai sistem monitoring aktivitas karyawan berbasis web yang membantu 
            manajemen memantau progres tugas secara real-time, meningkatkan transparansi kerja, 
            dan mendukung pengambilan keputusan berbasis data.
          </p>
        </div>
      </section>

      {/* VISI MISI */}
      <section
        className={`bg-[#F2ECE5] py-32 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[1] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 gap-10 lg:gap-16">
          <Card
            icon={<Eye size={28} />}
            title="Visi Kami"
            desc="Menjadi platform monitoring produktivitas terpercaya yang membantu perusahaan memantau aktivitas karyawan secara transparan, efisien, dan berbasis data."
          />

          <Card
            icon={<Target size={28} />}
            title="Misi Kami"
            desc="Menyediakan sistem monitoring objektif yang memudahkan manajemen dan karyawan bekerja lebih produktif tanpa tekanan berlebih."
          />
        </div>
      </section>

      {/* STORY / Perjalanan Workly */}
      <section
        className={`bg-[#C5D6DC] py-32 px-6 lg:px-20 animate-section transition-all duration-700 ${
          visibleSections[2] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <History className="text-[#4F80FF]" size={28} />
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800">
              Perjalanan Workly
            </h2>
          </div>

          <div className="space-y-6 text-slate-700 text-lg lg:text-xl leading-relaxed max-w-3xl">
            <p>
              Workly lahir dari kebutuhan perusahaan modern untuk transparansi data kerja, terutama sejak tren remote dan hybrid working semakin meningkat.
            </p>

            <p>
              Platform ini memungkinkan monitoring aktivitas tim dilakukan secara objektif, sehingga data menjadi dasar evaluasi kinerja, bukan asumsi semata.
            </p>

            <p>
              Hingga saat ini, Workly terus berkembang dengan fokus pada kemudahan penggunaan, keamanan data, dan insight produktivitas yang relevan dengan dunia kerja modern.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

/* CARD COMPONENT */
const Card = ({ icon, title, desc }) => (
  <div className="bg-white p-10 lg:p-14 rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
    <div className="w-12 h-12 lg:w-14 lg:h-14 flex items-center justify-center bg-[#E8F1F4] text-[#4F80FF] rounded-xl mb-5 lg:mb-6">
      {icon}
    </div>

    <h3 className="text-xl lg:text-2xl font-extrabold text-slate-800 mb-3">{title}</h3>

    <p className="text-slate-600 text-sm lg:text-base leading-relaxed">{desc}</p>
  </div>
);

export default AboutPage;
