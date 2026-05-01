import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle size={20} className="text-green-400" />,
    error: <XCircle size={20} className="text-red-400" />,
    warning: <AlertCircle size={20} className="text-yellow-400" />,
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] animate-slide-in">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border bg-gradient-to-br from-[#4F80FF] to-[#7B5EA7] border-white/20 min-w-[300px] max-w-md">
        <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 flex-shrink-0">
          {icons[type]}
        </div>
        <p className="flex-1 text-sm font-medium text-white">{message}</p>
        <button onClick={onClose} className="text-white/60 hover:text-white transition">
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default Toast;

