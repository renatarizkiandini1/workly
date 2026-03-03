// Modal Step-by-Step untuk update di TugasSaya.jsx

{/* Modal Detail Tugas dengan Step-by-Step */}
{showModal && selectedTugas && (
  <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-3xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto shadow-2xl">
      {/* Header */}
      <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-3xl z-10">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold">{selectedTugas.judul_tugas}</h3>
            <p className="text-sm opacity-90 mt-1">Ikuti langkah-langkah pengerjaan tugas</p>
          </div>
          <button 
            onClick={closeModal} 
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Step Progress */}
        <div className="mb-8">
          <h4 className="font-semibold text-lg text-slate-800 mb-4">Tahapan Pengerjaan</h4>
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-5 left-0 w-full h-1 bg-gray-200 rounded-full">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500"
                style={{ width: `${(progresInput / 100) * 100}%` }}
              />
            </div>
            
            {/* Steps */}
            <div className="relative flex justify-between">
              {steps.map((step, index) => {
                const isCompleted = progresInput >= step.progress;
                const isCurrent = progresInput >= steps[index].progress && (index === steps.length - 1 || progresInput < steps[index + 1].progress);
                
                return (
                  <div key={step.id} className="flex flex-col items-center" style={{ width: '25%' }}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                      isCompleted 
                        ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white shadow-lg' 
                        : isCurrent
                        ? 'bg-blue-100 text-blue-600 border-2 border-blue-500'
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </div>
                    <p className={`text-xs font-medium text-center ${
                      isCompleted || isCurrent ? 'text-slate-800' : 'text-gray-400'
                    }`}>
                      {step.name}
                    </p>
                    <p className="text-xs text-gray-500 text-center mt-1">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Informasi Tugas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100">
              <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                <FileText className="text-blue-500" size={20} />
                Deskripsi Tugas
              </h4>
              <p className="text-slate-700">{selectedTugas.deskripsi_tugas}</p>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-100">
              <h4 className="font-semibold text-lg text-slate-800 mb-3 flex items-center gap-2">
                <Target className="text-purple-500" size={20} />
                Instruksi Kerja
              </h4>
              <ol className="space-y-2">
                {selectedTugas.instruksi && selectedTugas.instruksi.length > 0 ? (
                  selectedTugas.instruksi.map((step, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {index + 1}
                      </span>
                      <span className="text-slate-700 flex-1">{step}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-600 italic">Tidak ada instruksi khusus</li>
                )}
              </ol>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-200">
              <h4 className="font-semibold text-lg text-slate-800 mb-4">Detail Tugas</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <User size={16} className="text-blue-500" />
                    Mentor
                  </span>
                  <span className="font-medium text-slate-800">{selectedTugas.mentor?.nama}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 flex items-center gap-2">
                    <Calendar size={16} className="text-green-500" />
                    Deadline
                  </span>
                  <span className="font-medium text-slate-800">
                    {new Date(selectedTugas.deadline).toLocaleDateString('id-ID', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Prioritas</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPrioritasColor(selectedTugas.prioritas)}`}>
                    {selectedTugas.prioritas}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Status</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(selectedTugas.status)}`}>
                    {selectedTugas.status}
                  </span>
                </div>
                {selectedTugas.skor && (
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-sm text-slate-600 flex items-center gap-2">
                      <Award size={16} className="text-yellow-500" />
                      Skor
                    </span>
                    <span className="text-2xl font-bold text-slate-800">{selectedTugas.skor}/100</span>
                  </div>
                )}
              </div>
            </div>

            {selectedTugas.catatan_mentor && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-5 border border-yellow-200">
                <h4 className="font-semibold text-lg text-slate-800 mb-2 flex items-center gap-2">
                  <AlertCircle className="text-orange-500" size={20} />
                  Catatan Mentor
                </h4>
                <p className="text-slate-700 italic">"{selectedTugas.catatan_mentor}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Form Update Progress */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
          <h4 className="font-semibold text-lg text-slate-800 mb-4 flex items-center gap-2">
            <Target className="text-green-500" size={20} />
            Update Progress Pengerjaan
          </h4>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Progress Penyelesaian
              </label>
              <div className="space-y-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={progresInput}
                  onChange={(e) => setProgresInput(parseInt(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">0%</span>
                  <div className="text-center">
                    <span className="text-3xl font-bold text-blue-600">{progresInput}%</span>
                    <p className="text-xs text-slate-600 mt-1">
                      {progresInput === 0 ? "Belum dimulai" :
                       progresInput < 25 ? "Baru dimulai" :
                       progresInput < 50 ? "Dalam pengerjaan" :
                       progresInput < 75 ? "Setengah jalan" :
                       progresInput < 100 ? "Hampir selesai" :
                       "Selesai"}
                    </p>
                  </div>
                  <span className="text-sm text-slate-600">100%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 h-full transition-all duration-300"
                    style={{ width: `${progresInput}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Catatan Progress
              </label>
              <textarea
                value={catatanInput}
                onChange={(e) => setCatatanInput(e.target.value)}
                placeholder="Jelaskan progress yang sudah dicapai, kendala yang dihadapi, atau hal penting lainnya..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                rows="4"
              />
              <p className="text-xs text-slate-500 mt-1">
                Catatan ini akan dilihat oleh mentor untuk evaluasi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-gray-50 p-6 rounded-b-3xl border-t border-gray-200">
        <div className="flex gap-3">
          <button
            onClick={closeModal}
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 font-medium transition-all disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleUpdateProgres}
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <CheckCircle2 size={20} />
                Simpan Progress
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  </div>
)}
