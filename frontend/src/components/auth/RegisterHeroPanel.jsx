export default function RegisterHeroPanel({ className = '' }) {
  return (
    <div
      className={`flex flex-col justify-between bg-[#043947] p-5 text-white sm:p-8 lg:p-10 ${className}`}
    >
      {/* Tiêu đề & Đoạn văn bản mô tả */}
      <div>
        <h2 className="text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl">
          Bắt đầu không gian ghi chú
          <br />
          thông minh trong 30 giây.
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-200/90 sm:mt-3 sm:text-sm">
          Tạo tài khoản miễn phí để lưu giữ ý tưởng, sắp xếp công việc và kiểm soát
          chi tiêu hằng ngày tại một nơi duy nhất.
        </p>
      </div>

      {/* Khung ảnh minh họa ở giữa */}
      <div className="my-4 overflow-hidden rounded-2xl bg-[#0a4b5c] shadow-inner sm:my-6">
        <img
          src="/images/notebook-cover.jpg"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80';
          }}
          alt="Không gian bàn làm việc tối giản với sổ tay và bút"
          className="h-36 w-full object-cover sm:h-48 lg:h-52"
        />
      </div>

      {/* 2 Thẻ thông tin phía dưới */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
        <div className="rounded-2xl bg-white p-4 text-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900">Miễn phí trọn đời</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Cơ bản</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Tạo không giới hạn ghi chú cá nhân, danh sách việc cần làm và gắn thẻ phân loại.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 text-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900">Mã hóa riêng tư</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">100%</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Dữ liệu được bảo vệ an toàn và đồng bộ tức thì trên mọi thiết bị của bạn.
          </p>
        </div>
      </div>
    </div>
  );
}