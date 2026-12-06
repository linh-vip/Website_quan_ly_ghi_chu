import { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';

const STYLES = {
  success: {
    icon: CheckCircle2,
    ring: 'border-emerald-200 bg-emerald-50/95 text-emerald-900',
    iconColor: 'text-emerald-600',
    defaultTitle: 'Thành công',
  },
  error: {
    icon: XCircle,
    ring: 'border-rose-200 bg-rose-50/95 text-rose-900',
    iconColor: 'text-rose-600',
    defaultTitle: 'Đã xảy ra lỗi',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-amber-200 bg-amber-50/95 text-amber-900',
    iconColor: 'text-amber-600',
    defaultTitle: 'Cảnh báo',
  },
};

export default function FloatingAlert({ alert, onClose }) {
  const cfg = STYLES[alert.type] || STYLES.success;
  const Icon = cfg.icon;

  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [alert.id, onClose]);

  return (
    <div className="fixed top-5 left-1/2 z-50 -translate-x-1/2 w-[92%] max-w-md animate-fade-in">
      <div className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-sm ${cfg.ring}`}>
        <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
        <div className="flex-1 text-sm">
          <p className="font-semibold">{alert.title || cfg.defaultTitle}</p>
          <p className="mt-0.5 opacity-90">{alert.message}</p>
        </div>
        <button onClick={onClose} className="rounded-lg p-1 opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}   