<?php

namespace App\Modules\Instruktur\Ujian\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class SimpanKategoriMateriRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['nama', 'deskripsi'] as $field) {
            if (is_string($this->input($field))) {
                $value = trim($this->input($field));
                $this->merge([$field => $value === '' ? null : $value]);
            }
        }
    }

    public function rules(): array
    {
        $wajib = $this->isMethod('POST') ? 'required' : 'sometimes';

        return [
            'nama' => [
                $wajib,
                'string',
                'max:255',
                Rule::unique('kategori_materi', 'nama')->ignore($this->route('id')),
            ],
            'deskripsi' => ['nullable', 'string', 'max:65535'],
            'urutan' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
            'is_aktif' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama kategori wajib diisi.',
            'nama.unique' => 'Nama kategori sudah digunakan.',
            'urutan.min' => 'Urutan tidak boleh negatif.',
            'is_aktif.boolean' => 'Status kategori harus berupa boolean.',
        ];
    }
}
