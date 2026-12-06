<?php

namespace App\Http\Requests\DanhMuc;

use Illuminate\Foundation\Http\FormRequest;

class LuuDanhMucRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ten_danh_muc'   => ['required', 'string', 'max:100'],
            'loai_giao_dich' => ['required', 'string', 'in:thu,chi'],
            'bieu_tuong'     => ['nullable', 'string', 'max:50'],
            'mau_sac'        => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'mo_ta'          => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'ten_danh_muc.required'   => 'Vui lòng nhập tên danh mục.',
            'ten_danh_muc.max'        => 'Tên danh mục không được vượt quá 100 ký tự.',
            'loai_giao_dich.required' => 'Vui lòng chọn loại danh mục (Khoản thu hoặc Khoản chi).',
            'loai_giao_dich.in'       => 'Loại danh mục không hợp lệ.',
            'bieu_tuong.max'          => 'Mã biểu tượng không hợp lệ.',
            'mau_sac.required'        => 'Vui lòng chọn màu nhận diện.',
            'mau_sac.regex'           => 'Mã màu không đúng định dạng Hex (ví dụ: #043947).',
            'mo_ta.max'               => 'Mô tả không được vượt quá 255 ký tự.',
        ];
    }
}