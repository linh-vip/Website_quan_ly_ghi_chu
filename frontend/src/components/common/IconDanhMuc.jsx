import {
  Utensils,
  Coffee,
  ShoppingBag,
  Car,
  Home,
  Receipt,
  Wallet,
  Gift,
  PiggyBank,
  HeartPulse,
  GraduationCap,
  Gamepad2,
  Smartphone,
  Briefcase,
  Plane,
  Tag,
} from 'lucide-react';

export const DANH_SACH_ICON_DANH_MUC = [
  { key: 'utensils', label: 'Ăn uống', Icon: Utensils },
  { key: 'coffee', label: 'Đồ uống', Icon: Coffee },
  { key: 'shopping-bag', label: 'Mua sắm', Icon: ShoppingBag },
  { key: 'car', label: 'Di chuyển', Icon: Car },
  { key: 'home', label: 'Nhà cửa', Icon: Home },
  { key: 'receipt', label: 'Hóa đơn', Icon: Receipt },
  { key: 'wallet', label: 'Lương / Ví', Icon: Wallet },
  { key: 'gift', label: 'Thưởng / Quà', Icon: Gift },
  { key: 'piggy-bank', label: 'Tiết kiệm', Icon: PiggyBank },
  { key: 'heart-pulse', label: 'Sức khỏe', Icon: HeartPulse },
  { key: 'graduation-cap', label: 'Học tập', Icon: GraduationCap },
  { key: 'gamepad-2', label: 'Giải trí', Icon: Gamepad2 },
  { key: 'smartphone', label: 'Viễn thông', Icon: Smartphone },
  { key: 'briefcase', label: 'Công việc', Icon: Briefcase },
  { key: 'plane', label: 'Du lịch', Icon: Plane },
  { key: 'tag', label: 'Khác', Icon: Tag },
];

const MAP_ICON = Object.fromEntries(
  DANH_SACH_ICON_DANH_MUC.map((item) => [item.key, item.Icon])
);

export function tuDongChonIconKey(tenDanhMuc = '') {
  const ten = tenDanhMuc.toLowerCase().trim();
  if (!ten) return 'tag';

  if (/(ăn|uống|cơm|phở|bún|trưa|tối|sáng|nhà hàng|quán)/.test(ten)) return 'utensils';
  if (/(cà phê|cafe|trà|nước ngọt|sinh tố)/.test(ten)) return 'coffee';
  if (/(mua|sắm|quần|áo|giày|siêu thị|chợ|mỹ phẩm)/.test(ten)) return 'shopping-bag';
  if (/(xe|xăng|grab|di chuyển|gửi xe|taxi|bus)/.test(ten)) return 'car';
  if (/(nhà|trọ|thuê|nội thất|sửa nhà)/.test(ten)) return 'home';
  if (/(hóa đơn|điện|nước|internet|wifi|rác)/.test(ten)) return 'receipt';
  if (/(lương|thu nhập|tiền công|trợ cấp)/.test(ten)) return 'wallet';
  if (/(thưởng|quà|lì xì|sinh nhật|hiếu hỉ)/.test(ten)) return 'gift';
  if (/(tiết kiệm|đầu tư|lãi|cổ phiếu|vàng)/.test(ten)) return 'piggy-bank';
  if (/(sức khỏe|thuốc|khám|bệnh|y tế|gym|thể thao)/.test(ten)) return 'heart-pulse';
  if (/(học|sách|khóa|trường|học phí)/.test(ten)) return 'graduation-cap';
  if (/(giải trí|phim|game|chơi|nhạc)/.test(ten)) return 'gamepad-2';
  if (/(điện thoại|cước|4g|5g|sim)/.test(ten)) return 'smartphone';
  if (/(công việc|kinh doanh|bán hàng|dự án|freelance)/.test(ten)) return 'briefcase';
  if (/(du lịch|vé|khách sạn|máy bay|nghỉ dưỡng)/.test(ten)) return 'plane';

  return 'tag';
}

export default function IconDanhMuc({
  bieuTuong,
  tenDanhMuc = '',
  className = 'h-5 w-5',
}) {
  const keyHopLe = bieuTuong && MAP_ICON[bieuTuong] ? bieuTuong : tuDongChonIconKey(tenDanhMuc);
  const IconComponent = MAP_ICON[keyHopLe] || Tag;

  return <IconComponent className={className} />;
}