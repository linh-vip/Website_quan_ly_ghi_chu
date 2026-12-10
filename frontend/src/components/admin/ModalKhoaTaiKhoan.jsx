import { useState, useEffect, useRef } from 'react';
import { Lock, X } from 'lucide-react';
import { useModalBehavior } from '../../hooks/useModalBehavior';

const MAU_LY_DO_KHOA = [
  {
    nhan: 'Truy cập bất thường',
    noiDung: 'Phát hiện lượt truy cập bất thường, tạm khóa để bảo vệ tài khoản. Vui lòng bấm trợ giúp để giải khiếu nại hoặc đã khiếu nại vui lòng kiểm tra Email ( kể cả trong spam) nhé!',
  },
  {
    nhan: 'Vi phạm quy định',
    noiDung: 'Tài khoản vi phạm quy định sử dụng hệ thống. Vui lòng bấm trợ giúp để giải khiếu nại hoặc đã khiếu nại vui lòng kiểm tra Email ( kể cả trong spam) nhé!',
  },
  {
    nhan: 'Nghi ngờ lộ thông tin',
    noiDung: 'Nghi ngờ tài khoản bị lộ thông tin đăng nhập. Vui lòng bấm trợ giúp để giải khiếu nại hoặc đã khiếu nại vui lòng kiểm tra Email ( kể cả trong spam) nhé!',
  },
  {
    nhan: 'Theo yêu cầu người dùng',
    noiDung: 'Tạm khóa tài khoản theo yêu cầu của chủ tài khoản. Vui lòng bấm trợ giúp để giải khiếu nại hoặc đã khiếu nại vui lòng kiểm tra Email ( kể cả trong spam) nhé!',
  },
];

export default function ModalKhoaTaiKhoan({ taiKhoan, onClose, onSubmit }) {
  const [lyDo, setLyDo] = useState('');
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: Boolean(taiKhoan),
    onClose,
    containerRef: modalRef,
  });

  useEffect(() => {
    if (taiKhoan) {
      setLyDo('');
    }
  }, [taiKhoan]);

  if (!taiKhoan) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lyDo.trim()) return;
    onSubmit(taiKhoan.id, lyDo.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div ref={modalRef} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <Lock className="h-5 w-5" />
            <h3 className="font-semibold">Khóa tài khoản người dùng</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tài khoản <span className="font-semibold text-slate-800 dark:text-slate-100">{taiKhoan.email}</span> sẽ bị đăng xuất ngay lập tức và không thể truy cập hệ thống.
          </p>

          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Chọn nhanh mẫu lý do:</p>
            <div className="flex flex-wrap gap-1.5">
              {MAU_LY_DO_KHOA.map((mau) => {
                const dangChon = lyDo === mau.noiDung;
                return (
                  <button
                    key={mau.nhan}
                    type="button"
                    onClick={() => setLyDo(mau.noiDung)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      dangChon
                        ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mau.nhan}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Lý do khóa tài khoản *</label>
            <textarea
              rows={3}
              required
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
              placeholder="Ví dụ: Phát hiện đăng nhập bất thường hoặc vi phạm quy định..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
              Hủy
            </button>
            <button type="submit" className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">
              Xác nhận khóa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}