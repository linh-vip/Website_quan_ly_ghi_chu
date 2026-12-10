function chuanHoaOCsv(giaTri) {
  if (giaTri === null || giaTri === undefined) return '""';
  const chuoi = String(giaTri).replace(/"/g, '""');
  return `"${chuoi}"`;
}

/**
 * Xuất dữ liệu sang file CSV có UTF-8 BOM (\uFEFF) để Microsoft Excel mở không lỗi font tiếng Việt.
 */
export function xuatFileCsv({ tenTep, tieuDeCot = [], cacDong = [] }) {
  const hangTieuDe = tieuDeCot.map(chuanHoaOCsv).join(',');
  const cacHangDuLieu = cacDong.map((dong) => dong.map(chuanHoaOCsv).join(','));
  const noiDungCsv = [hangTieuDe, ...cacHangDuLieu].join('\r\n');

  const blob = new Blob([`\uFEFF${noiDungCsv}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', tenTep || 'bao-cao.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
