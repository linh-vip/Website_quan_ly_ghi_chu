<?php

namespace App\Http\Requests\GhiChu;

use Illuminate\Foundation\Http\FormRequest;

class LuuGhiChuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('xoa_tep_cu')) {
            $this->merge([
                'xoa_tep_cu' => filter_var(
                    $this->input('xoa_tep_cu'),
                    FILTER_VALIDATE_BOOLEAN,
                    FILTER_NULL_ON_FAILURE
                ) ?? false,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'danh_muc_id'    => ['required', 'integer', 'exists:danh_muc,id'],
            'loai_giao_dich' => ['required', 'string', 'in:thu,chi'],
            'so_tien'        => ['required', 'numeric', 'gt:0', 'max:999999999999'],
            'ngay_giao_dich' => ['required', 'date'],
            'noi_dung'       => ['nullable', 'string', 'max:500'],
            'tep_dinh_kem'   => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,pdf,mp4,mov,webm', 'max:20480'],
            'xoa_tep_cu'     => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'danh_muc_id.required'    => 'Vui lòng chọn danh mục.',
            'danh_muc_id.exists'      => 'Danh mục đã chọn không tồn tại.',
            'loai_giao_dich.required' => 'Vui lòng chọn loại giao dịch.',
            'loai_giao_dich.in'       => 'Loại giao dịch không hợp lệ.',
            'so_tien.required'        => 'Vui lòng nhập số tiền.',
            'so_tien.numeric'         => 'Số tiền phải là định dạng số.',
            'so_tien.gt'              => 'Số tiền phải lớn hơn 0.',
            'ngay_giao_dich.required' => 'Vui lòng chọn ngày giao dịch.',
            'ngay_giao_dich.date'     => 'Ngày giao dịch không đúng định dạng.',
            'noi_dung.max'            => 'Nội dung ghi chú không được vượt quá 500 ký tự.',
            'tep_dinh_kem.mimes'      => 'Tệp đính kèm chỉ hỗ trợ ảnh (JPG, PNG, WEBP, GIF), tài liệu PDF hoặc video (MP4, MOV, WEBM).',
            'tep_dinh_kem.max'        => 'Dung lượng tệp đính kèm tối đa 20MB.',
            'xoa_tep_cu.boolean'      => 'Giá trị xóa tệp cũ không hợp lệ.',
        ];
    }
}