<?php

namespace App\Http\Requests\GhiChuVanBan;

use Illuminate\Foundation\Http\FormRequest;

class LuuGhiChuVanBanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('ghim')) {
            $this->merge([
                'ghim' => filter_var(
                    $this->input('ghim'),
                    FILTER_VALIDATE_BOOLEAN,
                    FILTER_NULL_ON_FAILURE
                ) ?? false,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'tieu_de'  => ['nullable', 'string', 'max:255'],
            'noi_dung' => ['required', 'string'],
            'mau_sac'  => ['nullable', 'string', 'in:mac-dinh,vang,xanh-ngoc,xanh-duong,hong,tim'],
            'ghim'     => ['nullable', 'boolean'],
            'nhan'     => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'tieu_de.max'       => 'Tiêu đề không được vượt quá 255 ký tự.',
            'noi_dung.required' => 'Vui lòng nhập nội dung ghi chú.',
            'mau_sac.in'        => 'Mã màu thẻ không hợp lệ.',
            'ghim.boolean'      => 'Trạng thái ghim không hợp lệ.',
            'nhan.max'          => 'Nhãn không được vượt quá 100 ký tự.',
        ];
    }
}
