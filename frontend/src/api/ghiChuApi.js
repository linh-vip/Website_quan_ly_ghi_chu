import axiosClient from './axiosClient';

function taoFormData(payload) {
  const formData = new FormData();
  formData.append('danh_muc_id', payload.danh_muc_id);
  formData.append('loai_giao_dich', payload.loai_giao_dich);
  formData.append('so_tien', payload.so_tien);
  formData.append('ngay_giao_dich', payload.ngay_giao_dich);
  formData.append('noi_dung', payload.noi_dung || '');

  if (payload.xoa_tep_cu) {
    formData.append('xoa_tep_cu', '1');
  }

  if (payload.tep_dinh_kem instanceof File) {
    formData.append('tep_dinh_kem', payload.tep_dinh_kem);
  }

  return formData;
}

export const ghiChuApi = {
  layDanhSach: (params = {}) => axiosClient.get('/ghi-chu', { params }),
  layDanhMucTuyChon: () => axiosClient.get('/ghi-chu/danh-muc'),
  taoMoi: (formData) =>
    axiosClient.post('/ghi-chu', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  capNhat: (id, formData) => {
    formData.append('_method', 'PUT');
    return axiosClient.post(`/ghi-chu/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  xoa: (id) => axiosClient.delete(`/ghi-chu/${id}`),
  khoiPhuc: (id) => axiosClient.patch(`/ghi-chu/${id}/khoi-phuc`),
  xoaVinhVien: (id) => axiosClient.delete(`/ghi-chu/${id}/xoa-vinh-vien`),
};