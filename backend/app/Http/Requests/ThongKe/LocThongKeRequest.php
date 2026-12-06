<?php

namespace App\Http\Requests\ThongKe;

use Illuminate\Foundation\Http\FormRequest;

class LocThongKeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'thang' => ['nullable', 'integer', 'min:1', 'max:12'],
            'nam'   => ['nullable', 'integer', 'min:2000', 'max:2100'],
            'loai'  => ['nullable', 'string', 'in:tat_ca,thu,chi'],
        ];
    }

    public function messages(): array
    {
        return [
            'thang.integer' => 'Tháng phải là số nguyên.',
            'thang.min'     => 'Tháng không hợp lệ (từ 1 đến 12).',
            'thang.max'     => 'Tháng không hợp lệ (từ 1 đến 12).',
            'nam.integer'   => 'Năm phải là số nguyên.',
            'nam.min'       => 'Năm thống kê phải từ 2000 trở lên.',
            'nam.max'       => 'Năm thống kê không hợp lệ.',
            'loai.in'       => 'Loại giao dịch lọc không hợp lệ.',
        ];
    }
}