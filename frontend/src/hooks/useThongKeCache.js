import { useUi } from '../contexts/UiContext';

export function taoKhoaThongKe(boLoc = {}) {
  const thang = boLoc.thang ?? '';
  const nam = boLoc.nam ?? '';
  const loai = boLoc.loai_giao_dich || 'tat_ca';
  return `${thang}-${nam}-${loai}`;
}

export function useThongKeCache() {
  const { getThongKeCache, setThongKeCache, invalidateThongKeCache } = useUi();

  return {
    getThongKeCache,
    setThongKeCache,
    invalidateThongKeCache,
    taoKhoaThongKe,
  };
}
