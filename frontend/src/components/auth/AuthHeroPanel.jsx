export default function AuthHeroPanel({ className = '' }) {
  return (
    <div
      className={`flex flex-col justify-between bg-[#043947] p-5 text-white sm:p-8 lg:p-10 ${className}`}
    >
      {/* Tiêu đề & Đoạn văn bản mô tả hệ thống */}
      <div>
        <h2 className="text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
          Ghi chép thu chi dễ dàng,
          <br />
          kiểm soát dòng tiền chủ động.
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-200/90 sm:mt-3 sm:text-sm">
         Lưu lại các khoản thu chi, đính kèm hóa đơn và theo dõi báo cáo trực quan trong một không gian riêng tư. Đăng nhập để tiếp tục quản lý tài chính của bạn.
        </p>
      </div>

      {/* Khung ảnh minh họa ở giữa */}
      <div className="my-4 overflow-hidden rounded-2xl bg-slate-200/10 shadow-inner sm:my-6">
        <img
          src="/images/notebook-cover.jpg"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80';
          }}
          alt="Sổ tay quản lý ghi chú và chi tiêu"
          className="h-36 w-full object-cover sm:h-48 lg:h-52"
        />
      </div>

      {/* 2 Thẻ thông tin tóm tắt phía dưới */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
        <div className="rounded-2xl bg-white p-4 text-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900">Ghi chép nhanh</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Gần đây</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Ghi lại khoản thu chi và lưu ảnh hóa đơn chỉ với vài thao tác.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 text-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900">Báo cáo thu chi</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Tổng quan</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
           Phân loại giao dịch và xem tổng quan theo khoảng thời gian bạn chọn.
          </p>
        </div>
      </div>
    </div>
  );
}