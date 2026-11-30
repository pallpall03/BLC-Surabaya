<?php

namespace App\Modules\Instruktur\Ujian\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

final class SimpanMateriRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['id', 'nama_materi', 'deskripsi'] as $field) {
            if (is_string($this->input($field))) {
                $value = trim($this->input($field));
                $this->merge([$field => $value === '' ? null : $value]);
            }
        }
    }

    public function rules(): array
    {
        $wajib = $this->isMethod('POST') ? 'required' : 'sometimes';
        $kategoriRule = Rule::exists('kategori_materi', 'id')->where('is_delete', false);
        $kategoriSaatIni = $this->isMethod('POST')
            ? null
            : DB::table('materi')->where('id', (string) $this->route('id'))->value('kategori_materi_id');

        if ($kategoriSaatIni === null || (int) $this->input('kategori_materi_id') !== (int) $kategoriSaatIni) {
            $kategoriRule->where('is_aktif', true);
        }

        return [
            'id' => $this->isMethod('POST')
                ? ['required', 'string', 'max:50', 'regex:/^[^\x00-\x1F\x7F\/\\\\]+$/', Rule::unique('materi', 'id')->where('is_delete', false)]
                : ['sometimes', 'string', 'max:50', Rule::in([(string) $this->route('id')])],
            'nama_materi' => [$wajib, 'string', 'max:255'],
            'kategori_materi_id' => [
                'sometimes',
                'nullable',
                'integer',
                $kategoriRule,
            ],
            'deskripsi' => ['nullable', 'string', 'max:65535'],
            'id_index' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
            'is_aktif' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'id.required' => 'ID materi wajib diisi.',
            'id.unique' => 'ID materi sudah digunakan.',
            'id.regex' => 'ID materi tidak boleh mengandung garis miring atau karakter kontrol.',
            'id.in' => 'ID materi tidak dapat diubah.',
            'nama_materi.required' => 'Nama materi wajib diisi.',
            'kategori_materi_id.exists' => 'Kategori materi tidak ditemukan, sudah dihapus, atau tidak aktif.',
            'id_index.min' => 'Indeks materi tidak boleh negatif.',
            'is_aktif.boolean' => 'Status materi harus berupa boolean.',
        ];
    }
}
