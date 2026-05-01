import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import LogoImg from "../assets/logo.png";

const LINKS = [
  { path: "/", label: "Home" },
  { path: "/features", label: "Features" },
  { path: "/about", label: "About" },
];

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');

          .nav-root {
            font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
          }

          .logo-text {
            background: linear-gradient(135deg, #1e293b 40%, #4F80FF 60%, #7B5EA7 80%);
            background-size: 200% auto;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            transition: background-position 0.5s ease;
          }

          .logo-text:hover { background-position: right center; }

          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          .mobile-drawer { animation: slideDown 0.22s ease both; }
        `}
      </style>

      <nav className={`nav-root fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-white/90 backdrop-blur-md shadow-[0_2px_24px_rgba(0,0,0,0.08)] border-b border-slate-100" : "bg-white/60 backdrop-blur-sm border-b border-slate-100/60"}`}>
        <div className="max-w-[1320px] mx-auto flex items-center justify-between px-5 md:px-10 lg:px-16 py-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src={LogoImg} alt="Workly" className="h-8 w-auto" />
            <span className="logo-text text-2xl font-extrabold tracking-tight">Workly</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {LINKS.map(({ path, label }) => (
              <Link key={path} to={path} onClick={closeMenu} className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 group ${isActive(path) ? "text-[#4F80FF] bg-blue-50" : "text-slate-600 hover:text-[#4F80FF] hover:bg-blue-50/60"}`}>
                {label}
                <span className={`absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] transition-all duration-300 ${isActive(path) ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`}/>
              </Link>
            ))}
          </div>

          <div className="hidden md:block">
            <Link to="/login" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 transition-all duration-200">
              Login
              <ArrowRight size={14} />
            </Link>
          </div>

          <button onClick={() => setIsOpen((v) => !v)} aria-label="Toggle menu" className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl text-slate-700 hover:text-[#4F80FF] hover:bg-blue-50 transition-colors duration-200">
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {isOpen && (
          <div className="mobile-drawer md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md shadow-xl">
            <div className="flex flex-col px-5 pt-3 pb-6 gap-1">
              {LINKS.map(({ path, label }) => (
                <Link key={path} to={path} onClick={closeMenu} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive(path) ? "text-[#4F80FF] bg-blue-50" : "text-slate-700 hover:text-[#4F80FF] hover:bg-blue-50/60"}`}>
                  {isActive(path) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F80FF] shrink-0" />
                  )}
                  {label}
                </Link>
              ))}

              <div className="pt-3 mt-1 border-t border-slate-100">
                <Link to="/login" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:opacity-90 transition-opacity duration-200">
                  Login
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;