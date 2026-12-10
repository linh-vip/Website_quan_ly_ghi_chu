# Backend API - Quản Lý Ghi Chú Chi Tiêu (Laravel)

API RESTful xây dựng bằng Laravel 12 + Sanctum phục vụ hệ thống quản lý ghi chú thu chi, danh mục, thống kê, trợ giúp và quản trị tài khoản.

## Khởi chạy nhanh với Docker

Tại thư mục gốc dự án:

```powershell
docker compose up --build -d
docker compose exec backend php artisan migrate --seed
```

- API Backend: `http://localhost:8000/api`
- phpMyAdmin: `http://localhost:8080`
- MySQL: `localhost:3307` (`du_an_db` / `root` / `root`)

## Chạy kiểm thử tự động

Cấu hình test sử dụng SQLite `:memory:` trong `phpunit.xml` (tách biệt hoàn toàn với dữ liệu chính):

```powershell
docker compose exec backend php artisan test
```

Hoặc chạy trực tiếp trong `backend/` nếu máy host đã cài PHP 8.2+:

```powershell
php artisan test
```

## Bảo mật & Ràng buộc dữ liệu

- Xác thực qua **Laravel Sanctum** (`auth:sanctum`) kết hợp middleware `hoat_dong` (`KiemTraTaiKhoanHoatDong`) và `admin` (`KiemTraQuyenAdmin`).
- Các endpoint nhạy cảm (`/auth/dang-ky`, `/auth/dang-nhap`, `/auth/quen-mat-khau`, `/auth/dat-lai-mat-khau`, `/tro-giup/*`) được áp dụng `throttle`.
- Toàn bộ truy vấn ghi chú và danh mục kiểm tra quyền sở hữu theo `nguoi_dung_id`.
- Tệp đính kèm hỗ trợ ảnh (`jpg`, `jpeg`, `png`, `webp`, `gif`), tài liệu (`pdf`) và video (`mp4`, `mov`, `webm`), tối đa `20MB`.
