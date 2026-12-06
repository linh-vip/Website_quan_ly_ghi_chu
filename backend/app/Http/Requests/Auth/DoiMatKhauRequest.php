<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class DoiMatKhauRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'mat_khau_cu' => ['required', 'string'],
            'mat_khau_moi' => ['required', 'string', 'min:6', 'confirmed', 'different:mat_khau_cu'],
        ];
    }

    public function messages(): array
    {
        return [
            'mat_khau_moi.different' => 'Mật khẩu mới phải khác mật khẩu hiện tại.',
            'mat_khau_moi.confirmed' => 'Xác nhận mật khẩu mới không khớp.',
        ];
    }
}