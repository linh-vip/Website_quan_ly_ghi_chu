<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class KhoaTaiKhoanRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'ly_do_khoa' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'ly_do_khoa.required' => 'Vui lòng nhập lý do khóa tài khoản.',
        ];
    }
}