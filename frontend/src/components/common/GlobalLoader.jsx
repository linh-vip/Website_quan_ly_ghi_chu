import { Loader2 } from 'lucide-react';

export default function GlobalLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px]">
      <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-5 py-3.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <Loader2 className="h-6 w-6 animate-spin text-[#043947] dark:text-teal-400" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Đang xử lý dữ liệu...
        </span>
      </div>
    </div>
  );
}
