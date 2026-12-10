import { Pin, PinOff, Copy, Pencil, Trash2, StickyNote, Tag } from 'lucide-react';
import { layStyleMauThe } from './mauTheVanBan';

function dinhDangThoiGianCapNhat(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function TheGhiChuVanBan({ item, cheDoView, onToggleGhim, onCopy, onSua, onXoa }) {
  const styleMau = layStyleMauThe(item.mau_sac);

  return (
    <article
      onClick={() => onSua(item)}
      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:shadow-md ${styleMau.nen}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {item.tieu_de ? (
              <h3 className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                {item.tieu_de}
              </h3>
            ) : (
              <span className="text-[11px] font-medium italic text-slate-400 dark:text-slate-500">
                Không có tiêu đề
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleGhim(item);
            }}
            title={item.ghim ? 'Bỏ ghim' : 'Ghim ghi chú'}
            aria-label={item.ghim ? 'Bỏ ghim' : 'Ghim ghi chú'}
            className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition sm:min-h-[32px] sm:min-w-[32px] ${
              item.ghim
                ? 'bg-[#043947] text-white shadow-2xs'
                : 'text-slate-500 hover:bg-black/5 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200'
            }`}
          >
            {item.ghim ? <PinOff className="h-4 w-4 sm:h-3.5 sm:w-3.5" /> : <Pin className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
          </button>
        </div>

        <p
          className={`mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm ${
            cheDoView === 'list' ? 'line-clamp-3' : 'line-clamp-6'
          }`}
        >
          {item.noi_dung}
        </p>

        {item.nhan && (
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              <Tag className="h-3 w-3" />
              <span>{item.nhan}</span>
            </span>
          </div>
        )}
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-black/5 pt-2 dark:border-white/10">
        <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
          {dinhDangThoiGianCapNhat(item.updated_at)}
        </span>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCopy(item);
            }}
            title="Sao chép nội dung"
            aria-label="Sao chép nội dung"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100 sm:min-h-[32px] sm:min-w-[32px]"
          >
            <Copy className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSua(item);
            }}
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100 sm:min-h-[32px] sm:min-w-[32px]"
          >
            <Pencil className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onXoa(item);
            }}
            title="Xóa ghi chú"
            aria-label="Xóa ghi chú"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400 sm:min-h-[32px] sm:min-w-[32px]"
          >
            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function DanhSachGhiChuVanBan({
  danhSach = [],
  cheDoView = 'grid',
  onToggleGhim,
  onCopy,
  onSua,
  onXoa,
  onMoTaoMoi,
}) {
  if (danhSach.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-4 py-14 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <StickyNote className="h-6 w-6" />
        </span>
        <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">
          Chưa có ghi chú văn bản nào
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Lưu ý tưởng, danh sách công việc hoặc ghi chép nhanh tách biệt với sổ thu chi.
        </p>
        <button
          type="button"
          onClick={onMoTaoMoi}
          className="mt-4 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
        >
          + Tạo ghi chú văn bản
        </button>
      </div>
    );
  }

  const daGhimList = danhSach.filter((item) => item.ghim);
  const khacList = danhSach.filter((item) => !item.ghim);
  const coGhim = daGhimList.length > 0;

  const containerClass =
    cheDoView === 'list'
      ? 'space-y-3'
      : 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="space-y-6">
      {coGhim && (
        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Pin className="h-3.5 w-3.5 text-[#043947] dark:text-teal-400" />
            <span>Đã ghim ({daGhimList.length})</span>
          </h2>
          <div className={containerClass}>
            {daGhimList.map((item) => (
              <TheGhiChuVanBan
                key={item.id}
                item={item}
                cheDoView={cheDoView}
                onToggleGhim={onToggleGhim}
                onCopy={onCopy}
                onSua={onSua}
                onXoa={onXoa}
              />
            ))}
          </div>
        </section>
      )}

      {khacList.length > 0 && (
        <section className="space-y-2.5">
          {coGhim && (
            <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ghi chú khác ({khacList.length})
            </h2>
          )}
          <div className={containerClass}>
            {khacList.map((item) => (
              <TheGhiChuVanBan
                key={item.id}
                item={item}
                cheDoView={cheDoView}
                onToggleGhim={onToggleGhim}
                onCopy={onCopy}
                onSua={onSua}
                onXoa={onXoa}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
