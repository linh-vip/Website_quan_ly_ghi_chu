import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const formatTienNgan = (giaTri) => {
  if (giaTri >= 1_000_000) return `${(giaTri / 1_000_000).toFixed(1)}tr`;
  if (giaTri >= 1_000) return `${(giaTri / 1_000).toFixed(0)}k`;
  return `${giaTri}`;
};

const formatTienDayDu = (giaTri) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(giaTri) || 0);

export default function BieuDoCotThuChi({ duLieu = [] }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <div className="mb-3 sm:mb-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">Biểu đồ Thu - Chi</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">So sánh tổng thu nhập và chi tiêu theo ngày</p>
      </div>

      {duLieu.length === 0 ? (
        <div className="flex h-52 items-center justify-center text-center text-xs text-slate-400 dark:text-slate-500 sm:h-72 sm:text-sm">
          Chưa có dữ liệu giao dịch trong khoảng thời gian này.
        </div>
      ) : (
        <div className="h-56 w-full min-w-0 touch-pan-y sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={duLieu} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
              <XAxis
                dataKey="nhan"
                tick={{ fontSize: 11, fill: '#64748B' }}
                minTickGap={16}
                tickLine={false}
              />
              <YAxis
                width={42}
                tickFormatter={formatTienNgan}
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => formatTienDayDu(value)}
                contentStyle={{
                  borderRadius: '12px',
                  fontSize: '12px',
                  border: '1px solid #CBD5E1',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
                }}
                wrapperStyle={{ zIndex: 20, outline: 'none', maxWidth: '85vw' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="thu" name="Thu nhập" fill="#10B981" radius={[5, 5, 0, 0]} />
              <Bar dataKey="chi" name="Chi tiêu" fill="#F43F5E" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
