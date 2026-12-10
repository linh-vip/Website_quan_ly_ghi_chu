import { Check } from 'lucide-react';
import { DANH_SACH_ICON_DANH_MUC } from '../common/IconDanhMuc';

const BANG_MAU_GOI_Y = [
  '#043947',
  '#10B981',
  '#E11D48',
  '#F59E0B',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#6366F1',
  '#84CC16',
  '#64748B',
];

export default function ChonBieuTuongDanhMuc({
  bieuTuong,
  mauSac,
  onChonBieuTuong,
  onChonMauSac,
}) {
  return (
    <>
      {/* Chọn biểu tượng */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Biểu tượng danh mục
        </label>
        <div className="grid grid-cols-8 gap-1.5">
          {DANH_SACH_ICON_DANH_MUC.map(({ key, label, Icon }) => {
            const dangChon = bieuTuong === key;
            return (
              <button
                key={key}
                type="button"
                title={label}
                onClick={() => onChonBieuTuong(key)}
                className={`flex h-9 w-full items-center justify-center rounded-xl border transition ${
                  dangChon
                    ? 'border-[#043947] bg-[#043947] text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Chọn màu nhận diện */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">Màu sắc nhận diện</label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#043947]">
            <span>Tùy chỉnh:</span>
            <input
              type="color"
              value={mauSac}
              onChange={(e) => onChonMauSac(e.target.value.toUpperCase())}
              className="h-6 w-7 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
            />
          </label>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {BANG_MAU_GOI_Y.map((maMau) => {
            const dangChon = mauSac.toUpperCase() === maMau;
            return (
              <button
                key={maMau}
                type="button"
                onClick={() => onChonMauSac(maMau)}
                style={{ backgroundColor: maMau }}
                className={`flex h-9 w-full items-center justify-center rounded-xl text-white transition ${
                  dangChon ? 'scale-105 ring-2 ring-slate-900 ring-offset-2' : 'opacity-90 hover:opacity-100'
                }`}
              >
                {dangChon && <Check className="h-4 w-4 stroke-[3]" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
