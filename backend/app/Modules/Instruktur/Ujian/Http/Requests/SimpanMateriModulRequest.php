<?php

namespace App\Modules\Instruktur\Ujian\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class SimpanMateriModulRequest extends FormRequest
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
            'nama' => [$wajib, 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:65535'],
            'urutan' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
            'is_aktif' => ['sometimes', 'boolean'],
            'repository_ids' => ['sometimes', 'array'],
            'repository_ids.*' => ['integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama modul wajib diisi.',
            'urutan.min' => 'Urutan tidak boleh negatif.',
            'is_aktif.boolean' => 'Status modul harus berupa boolean.',
            'repository_ids.array' => 'Daftar file repository tidak valid.',
            'repository_ids.*.integer' => 'File repository tidak valid.',
        ];
    }
}
