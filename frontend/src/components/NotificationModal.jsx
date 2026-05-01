import React from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

const NotificationModal = ({ isOpen, type, message, onClose }) => {
  if (!isOpen) return null;

  const renderContent = () => {
    switch (type) {
      case 'loading':
        return (
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/20 flex-shrink-0">
              <Loader2 className="animate-spin text-white" size={20} />
            </div>
            <div>
              <p className="text-[10px] text-white/50 uppercase tracking-[0.15em] font-semibold mb-0.5">Memproses</p>
              <p className="text-sm font-medium text-white">{message || 'Mohon tunggu...'}</p>
            </div>
          </div>
        );

      case 'success':
        return (
          <>
            <div className="h-1 w-full rounded-full bg-green-400/70 mb-5" />
            <div className="flex items-center gap-4 mb-5">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-green-400/25 flex-shrink-0">
                <CheckCircle size={20} className="text-green-300" />
              </div>
              <div>
                <p className="text-[10px] text-white/50 uppercase tracking-[0.15em] font-semibold mb-0.5">Berhasil</p>
                <p className="text-sm font-medium text-white">{message}</p>
              </div>
            </div>
            <button onClick={onClose} className="w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-all duration-200">
              OK
            </button>
          </>
        );

      case 'error':
        return (
          <>
            <div className="h-1 w-full rounded-full bg-red-400/70 mb-5" />
            <div className="flex items-center gap-4 mb-5">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-400/25 flex-shrink-0">
                <XCircle size={20} className="text-red-300" />
              </div>
              <div>
                <p className="text-[10px] text-white/50 uppercase tracking-[0.15em] font-semibold mb-0.5">Gagal</p>
                <p className="text-sm font-medium text-white">{message}</p>
              </div>
            </div>
            <button onClick={onClose} className="w-full py-2.5 rounded-xl bg-white/15 hover:bg-red-400/25 text-white text-sm font-medium transition-all duration-200">
              Tutup
            </button>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] rounded-2xl px-5 py-5 max-w-sm w-full mx-4 shadow-2xl animate-fadeIn">
        {renderContent()}
      </div>
    </div>
  );
};

export default NotificationModal;