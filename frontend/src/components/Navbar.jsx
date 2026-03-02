import React from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();

  const navItem = (path) =>
    `relative text-[18px] font-medium transition-all duration-300 ${
      location.pathname === path
        ? "text-[#4F80FF]"
        : "text-slate-800 hover:text-[#4F80FF]"
    }`;

  const underline = (path) =>
    location.pathname === path
      ? "absolute left-0 -bottom-1 w-full h-[2px] bg-[#4F80FF]"
      : "absolute left-0 -bottom-1 w-0 h-[2px] bg-[#4F80FF] group-hover:w-full transition-all duration-300";

  return (
    <nav className="fixed top-0 left-0 w-full bg-[#D9E4E8] border-b border-slate-300 z-50 shadow-md">
      {/* Full width container dengan padding kiri-kanan */}
      <div className="flex items-center justify-between px-10 lg:px-20 py-5 w-full">
        {/* Logo Workly di kiri, agak masuk ke kanan */}
        <Link
          to="/"
          className="text-[28px] font-bold tracking-tight text-slate-900 hover:text-[#4F80FF] transition"
        >
          Workly
        </Link>

        {/* Menu di kanan, agak masuk dari tepi */}
        <div className="flex items-center gap-10 lg:gap-12">
          <div className="relative group">
            <Link to="/" className={navItem("/")}>Home</Link>
            <span className={underline("/")}></span>
          </div>

          <div className="relative group">
            <Link to="/features" className={navItem("/features")}>Features</Link>
            <span className={underline("/features")}></span>
          </div>

          <div className="relative group">
            <Link to="/about" className={navItem("/about")}>About</Link>
            <span className={underline("/about")}></span>
          </div>

          <Link
            to="/login"
            className="ml-4 px-6 py-2.5 rounded-xl bg-[#4F80FF] text-white text-[17px] font-semibold hover:bg-blue-600 transition-all duration-300"
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
