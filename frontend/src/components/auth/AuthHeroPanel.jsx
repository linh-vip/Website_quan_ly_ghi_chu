import { NotebookPen, ReceiptText, ChartColumn, ShieldCheck } from 'lucide-react';

const ICONS = {
  note: NotebookPen,
  receipt: ReceiptText,
  chart: ChartColumn,
  shield: ShieldCheck,
};

const DEFAULT_FEATURES = [
  {
    icon: 'note',
    title: 'Ghi chép nhanh',
    text: 'Ghi lại khoản thu chi chỉ với vài thao tác.',
  },
  {
    icon: 'receipt',
    title: 'Đính kèm hóa đơn',
    text: 'Lưu ảnh hóa đơn cùng từng giao dịch để tra cứu về sau.',
  },
  {
    icon: 'chart',
    title: 'Báo cáo thu chi',
    text: 'Phân loại giao dịch và xem tổng quan theo khoảng thời gian bạn chọn.',
  },
];

export default function AuthHeroPanel({
  className = '',
  title = 'Ghi chép thu chi dễ dàng, kiểm soát dòng tiền chủ động.',
  description = 'Lưu các khoản thu chi, đính kèm hóa đơn và theo dõi báo cáo trực quan trong một không gian riêng tư.',
  features = DEFAULT_FEATURES,
}) {
  return (
    <aside
      className={`relative flex-col justify-between overflow-hidden bg-brand p-10 text-white ${className}`}
    >
      {/* Họa tiết nền: vòng tròn mờ, không cần ảnh ngoài */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-brand-soft/60" />

      <div className="relative">
        <h2 className="text-3xl font-bold leading-tight tracking-tight text-balance">{title}</h2>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-200/90">{description}</p>
      </div>

      <ul className="relative mt-10 space-y-3">
        {features.map(({ icon, title: featureTitle, text }) => {
          const Icon = ICONS[icon] ?? NotebookPen;
          return (
            <li
              key={featureTitle}
              className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">{featureTitle}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-200/80">{text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
