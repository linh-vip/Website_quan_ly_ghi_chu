<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LuuTaiKhoanRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $userId = $this->route('id'); // Null nếu là tạo mới, có ID nếu là cập nhật

        return [
            'ho_ten' => ['required', 'string', 'max:100'],
            'email' => [
                'required', 'email', 'max:150',
                Rule::unique('nguoi_dung', 'email')->ignore($userId),
            ],
            'vai_tro' => ['required', Rule::in(['nguoi_dung', 'quan_tri_vien'])],
            'mat_khau' => [$userId ? 'nullable' : 'required', 'string', 'min:6'],
        ];
    }
}