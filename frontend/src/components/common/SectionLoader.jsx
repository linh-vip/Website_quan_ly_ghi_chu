import { Loader2 } from 'lucide-react';

export default function SectionLoader({ text = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white py-14 px-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      <Loader2 className="h-7 w-7 animate-spin text-[#043947]" />
      <p className="mt-2.5 text-xs sm:text-sm font-medium text-slate-500">{text}</p>
    </div>
  );
}