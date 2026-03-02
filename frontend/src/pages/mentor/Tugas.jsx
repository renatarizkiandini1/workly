// Tugas.jsx (Halaman Beri Tugas - dengan perbaikan popup dan redirect)
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MentorSidebar from "../../components/sidebar/MentorSidebar";
import { Calendar, FileText, Clipboard } from "lucide-react";

const Tugas = () => {
  const navigate = useNavigate();

  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [instruksi, setInstruksi] = useState([""]);
  const [karyawanSelected, setKaryawanSelected] = useState("");
  const [prioritas, setPrioritas] = useState("Normal");
  const [deadline, setDeadline] = useState("");
  const [, setFile] = useState(null); // Perbaikan: Hapus koma di depan setFile

  const karyawanList = [
    "Budi Santoso",
    "Siti Aminah",
    "Agus Wijaya",
    "Rina Lestari"
  ];

  const handleInstruksiChange = (index, value) => {
    const newInstruksi = [...instruksi];
    newInstruksi[index] = value;
    setInstruksi(newInstruksi);
  };

  const addInstruksi = () => setInstruksi([...instruksi, ""]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulasi pengiriman tugas (di sini Anda bisa menambahkan logika API ke Laravel)
    alert("Tugas berhasil dikirim ke karyawan!");
    // Reset form setelah submit
    setJudul("");
    setDeskripsi("");
    setInstruksi([""]);
    setKaryawanSelected("");
    setPrioritas("Normal");
    setDeadline("");
    setFile(null);
    // Redirect ke halaman tugas karyawan
    navigate("/mentor/tugas-karyawan");
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <MentorSidebar />

      {/* Konten */}
      <main className="flex-1 bg-[#F5FAFC] py-10 px-6 lg:px-16">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Beri Tugas</h1>

        <div className="bg-white rounded-3xl p-10 shadow-lg mx-auto w-full max-w-6xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Judul */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Judul Tugas</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm">
                <Clipboard size={20} className="text-[#4F80FF]" />
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Masukkan judul tugas"
                  className="w-full outline-none text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Tugas</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Masukkan deskripsi tugas"
                className="w-full border rounded-xl p-3 text-slate-800 shadow-sm"
                rows={4}
                required
              ></textarea>
            </div>

            {/* Instruksi Kerja */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Instruksi Kerja</label>
              {instruksi.map((step, index) => (
                <input
                  key={index}
                  type="text"
                  value={step}
                  onChange={(e) => handleInstruksiChange(index, e.target.value)}
                  placeholder={`Langkah ${index + 1}`}
                  className="w-full border rounded-xl px-3 py-2 mb-2 shadow-sm text-slate-800"
                  required
                />
              ))}
              <button
                type="button"
                onClick={addInstruksi}
                className="text-sm text-[#4F80FF] hover:underline"
              >
                + Tambah Instruksi
              </button>
            </div>

            {/* Pilih Karyawan */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Karyawan</label>
              <select
                value={karyawanSelected}
                onChange={(e) => setKaryawanSelected(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
                required
              >
                <option value="" disabled>Pilih karyawan</option>
                {karyawanList.map((k, i) => (
                  <option key={i} value={k}>{k}</option>
                ))}
              </select>
            </div>

            {/* Prioritas */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prioritas</label>
              <select
                value={prioritas}
                onChange={(e) => setPrioritas(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 shadow-sm text-slate-800"
              >
                <option value="Normal">Normal</option>
                <option value="Tinggi">Tinggi</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm">
                <Calendar size={20} className="text-[#4F80FF]" />
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full outline-none text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Lampiran */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Lampiran (Opsional)</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 shadow-sm">
                <FileText size={20} className="text-[#4F80FF]" />
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full outline-none text-slate-800"
                />
              </div>
            </div>

            {/* Button */}
            <button
              type="submit"
              className="w-full py-3 bg-[#4F80FF] text-white font-semibold rounded-xl hover:bg-blue-600 transition"
            >
              Simpan & Berikan Tugas
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Tugas;