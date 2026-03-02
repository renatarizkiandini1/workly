import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  UserPlus,
  User,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { authService } from "../../api/services";

const MentorSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };
  const menuItems = [
    { name: "Dashboard", path: "/dashboardmentor", icon: LayoutDashboard },
    { name: "Beri Tugas", path: "/tugas", icon: ClipboardList },
    { name: "Tugas Karyawan", path: "/tugaskaryawan", icon: ClipboardList },
    { name: "Data Karyawan", path: "/tim", icon: Users },
    { name: "Tambah Karyawan", path: "/tambah-karyawan", icon: UserPlus },
    { name: "Profil Saya", path: "/profil", icon: User },
  ];

  return (
    <aside className="w-64 min-h-screen bg-[#8FA3AD] flex flex-col px-5 py-6 shadow-lg">
      
      {/* Logo */}
      <div className="mb-10">
        <h1 className="text-white font-bold text-lg tracking-wide">WORKLY</h1>
        <p className="text-xs text-white/70 tracking-widest">MENTOR DASHBOARD</p>
      </div>

      {/* Menu */}
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-white text-[#4F80FF] shadow-md"
                    : "text-white hover:bg-white/20 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isActive ? "text-[#4F80FF]" : "text-white"} />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>

                  {isActive && (
                    <ChevronRight size={16} className="text-[#4F80FF]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto pt-6 border-t border-white/20">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white hover:bg-red-500/30 transition"
        >
          <LogOut size={18} />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default MentorSidebar;
