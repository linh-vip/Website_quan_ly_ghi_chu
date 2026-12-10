# Frontend - Quản Lý Ghi Chú Chi Tiêu (React + Vite + Tailwind CSS)

Giao diện web responsive (Desktop & Mobile Bottom Navigation) hỗ trợ chế độ Sáng/Tối, đồng bộ bộ lọc qua URL, cache thống kê và xuất báo cáo CSV chuẩn Excel.

## Khởi chạy dự án

### Qua Docker (tại thư mục gốc)
```powershell
docker compose up --build -d
```
Truy cập: `http://localhost:5173`

### Chạy cục bộ trong `frontend/`
```powershell
npm install
npm run dev
```

## Kiểm tra chất lượng & Đóng gói

```powershell
npm run lint
npm run build
```

## Tính năng nổi bật & Phím tắt tiện ích

- **Tạo nhanh danh mục:** Nút `+ Tạo nhanh` ngay trong modal thêm/sửa ghi chú.
- **Xuất CSV chuẩn Excel:** Xuất danh sách giao dịch hoặc thống kê danh mục kèm UTF-8 BOM (`\uFEFF`) không lỗi font tiếng Việt.
- **Phím tắt trên trang Ghi chú:**
  - `/`: Focus nhanh vào ô tìm kiếm từ khóa.
  - `Alt + N`: Mở nhanh form thêm ghi chú mới.
  - `Escape`: Đóng nhanh modal đang mở (hoặc đóng form tạo nhanh danh mục trước nếu đang mở chồng lớp).
