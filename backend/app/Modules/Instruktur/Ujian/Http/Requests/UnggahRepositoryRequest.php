<?php

namespace App\Modules\Instruktur\Ujian\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UnggahRepositoryRequest extends FormRequest
{
    private const EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg', 'txt', 'zip'];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('nama_file'))) {
            $value = trim($this->input('nama_file'));
            $this->merge(['nama_file' => $value === '' ? null : $value]);
        }
    }

    public function rules(): array
    {
        return [
            'materi_id' => [
                'required',
                'string',
                'max:50',
                Rule::exists('materi', 'id')
                    ->where('is_delete', false)
                    ->where('is_aktif', true),
            ],
            'materi_modul_id' => [
                'nullable',
                'integer',
                Rule::exists('materi_modul', 'id')
                    ->where('is_delete', false)
                    ->where('is_aktif', true),
            ],
            'nama_file' => ['nullable', 'string', 'max:255'],
            'file' => [
                'required',
                'file',
                'max:20480',
                'mimes:'.implode(',', self::EXTENSIONS),
                'extensions:'.implode(',', self::EXTENSIONS),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'materi_id.required' => 'Materi wajib dipilih.',
            'materi_id.exists' => 'Materi tidak ditemukan, sudah dihapus, atau tidak aktif.',
            'materi_modul_id.exists' => 'Modul tidak ditemukan, sudah dihapus, atau tidak aktif.',
            'file.required' => 'File wajib diunggah.',
            'file.max' => 'Ukuran file maksimal 20 MB.',
            'file.mimes' => 'Jenis file tidak didukung.',
            'file.extensions' => 'Ekstensi file tidak didukung.',
        ];
    }
}
