import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Modal({ show, onClose, type, message }) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  const isSuccess = type === 'success';

  return (
    <div className="fixed inset-0 flex items-start justify-center z-[9999] pt-6 px-4 bg-black/30 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] text-white px-5 py-4 rounded-2xl shadow-2xl w-full max-w-sm animate-slideUp">
        <div className={`h-1 w-full rounded-full mb-4 ${isSuccess ? 'bg-green-400/70' : 'bg-red-400/70'}`} />
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${isSuccess ? 'bg-green-400/25' : 'bg-red-400/25'}`}>
              {isSuccess ? (
                <CheckCircle size={18} className="text-green-300" />
              ) : (
                <XCircle size={18} className="text-red-300" />
              )}
            </div>
            <div>
              <p className="text-[10px] text-white/50 uppercase tracking-[0.15em] font-semibold">
                {isSuccess ? 'Berhasil' : 'Gagal'}
              </p>
              <p className="text-sm font-medium text-white leading-snug">{message}</p>
            </div>
          </div>

          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 flex-shrink-0">
            <X size={14} className="text-white/70" />
          </button>
        </div>
      </div>
    </div>
  );
}