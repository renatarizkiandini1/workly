import React, { useState } from "react";
import Logo from "../../assets/logo.png";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  History,
  User,
  LogOut,
  ChevronRight,
  X,
  Menu,
  LogOut as LogOutIcon,
  ClipboardCheck
} from "lucide-react";
import { authService } from "../../api/services";

const KaryawanSidebar = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
      setShowLogoutModal(false);
    }
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const menuItems = [
    { name: "Dashboard",     path: "/dashboardkaryawan", icon: LayoutDashboard },
    { name: "Tugas Saya",    path: "/tugassaya",          icon: ClipboardList },
    { name: "Riwayat Tugas", path: "/riwayattugas",       icon: History },
    { name: "Profil Saya",   path: "/profilesaya",        icon: User },
    { name: "Jurnal", path:"/", icon: ClipboardCheck}
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white shadow-lg border border-slate-200 hover:bg-slate-50 transition-all duration-200"
      >
        <Menu size={24} className="text-slate-700" />
      </button>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/40 z-30"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:sticky top-0 left-0 z-40 h-screen flex flex-col px-4 py-6 
          bg-white border-r border-slate-100 shadow-[2px_0_24px_rgba(0,0,0,0.04)]
          transition-transform duration-300 ease-in-out
          w-64
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif" }}
      >
        <style>
          {`
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
          `}
        </style>

        {/* Mobile Close Button */}
        <button
          onClick={closeSidebar}
          className="lg:hidden absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X size={18} className="text-slate-500" />
        </button>

        <div className="mb-8 px-2 mt-8 lg:mt-0">
          <div className="flex items-center gap-2.5 mb-1">
            <img src={Logo} alt="Workly Logo" className="w-8 h-8 object-contain"/>
            <h1 className="font-extrabold text-xl tracking-tight text-slate-800">Workly</h1>
          </div>
          <p className="text-[9px] text-slate-400 tracking-[0.2em] uppercase pl-[42px] font-bold">
            Karyawan Dashboard
          </p>
        </div>
        <div className="h-px bg-slate-100 mb-5 mx-1" />
        <p className="text-[9px] text-slate-400 tracking-[0.18em] uppercase font-bold px-2 mb-2">
          Menu
        </p>

        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink 
                key={item.name} 
                to={item.path} 
                end
                onClick={closeSidebar}
                className={({ isActive }) => `group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${isActive ? "bg-blue-50 shadow-sm" : "hover:bg-slate-50"}`}
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-200 ${isActive ? "bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-md shadow-blue-200" : "bg-slate-100 group-hover:bg-slate-200"}`}>
                        <Icon size={15} className={isActive ? "text-white" : "text-slate-500 group-hover:text-slate-700"} />
                      </div>
                      <span className={`text-sm font-semibold transition-all duration-200 ${isActive ? "text-[#4F80FF]" : "text-slate-500 group-hover:text-slate-700"}`}>
                        {item.name}
                      </span>
                    </div>
                    {isActive && (
                      <ChevronRight size={14} className="text-[#4F80FF]" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-auto" />
        <div className="pt-4 border-t border-slate-100 mx-1">
          <button onClick={handleLogoutClick} className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all duration-200">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 group-hover:bg-rose-100 transition-all duration-200">
              <LogOut size={15} className="group-hover:text-rose-500 transition-colors duration-200" />
            </div>
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] shadow-lg shadow-blue-200">
                    <LogOutIcon size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-bold">Konfirmasi</p>
                    <h2 className="text-base font-bold text-slate-800">Keluar</h2>
                  </div>
                </div>
                <button onClick={handleCancelLogout} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors duration-200">
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                Apakah Anda yakin ingin keluar dari aplikasi? Anda perlu masuk kembali untuk mengakses dashboard.
              </p>
            </div>

            {/* Footer */}
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleCancelLogout} disabled={isLoggingOut} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold transition-all duration-200 disabled:opacity-50">
                Batal
              </button>
              <button onClick={handleConfirmLogout} disabled={isLoggingOut} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4F80FF] to-[#7B5EA7] text-white text-sm font-semibold shadow-md shadow-blue-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-200 transition-all duration-200 disabled:opacity-50 disabled:hover:translate-y-0">
                {isLoggingOut ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Keluar...
                  </span>
                ) : (
                  "Ya, Keluar"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KaryawanSidebar;

