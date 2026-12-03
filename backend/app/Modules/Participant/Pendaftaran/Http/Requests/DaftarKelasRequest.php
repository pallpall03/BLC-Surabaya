<?php

namespace App\Modules\Participant\Pendaftaran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class DaftarKelasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('phone'))) {
            $this->merge(['phone' => preg_replace('/[^0-9+]/', '', $this->input('phone'))]);
        }

        $gender = $this->input('gender');
        if ($gender === 'Laki-laki') {
            $this->merge(['gender' => 'L']);
        } elseif ($gender === 'Perempuan') {
            $this->merge(['gender' => 'P']);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'kelas_id' => ['required', 'integer', Rule::exists('kelas', 'id')->where('is_delete', false)],
            'gender' => ['required', Rule::in(['L', 'P'])],
            'phone' => ['required', 'string', 'regex:/^\\+?[0-9]{10,15}$/'],
            'tanggal_lahir' => ['required', 'date', 'before:today'],
            'alamat' => ['required', 'string', 'max:500'],
            'is_surabaya' => ['nullable', 'boolean'],
            'kecamatan' => ['nullable', 'string', 'max:255'],
            'kelurahan' => ['nullable', 'string', 'max:255'],
            'kecamatan_lain' => ['nullable', 'string', 'max:255'],
            'kelurahan_lain' => ['nullable', 'string', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'kelas_id.required' => 'Pilih kelas terlebih dahulu.',
            'kelas_id.exists' => 'Kelas tidak ditemukan.',
            'gender.required' => 'Jenis kelamin wajib dipilih.',
            'gender.in' => 'Jenis kelamin tidak valid.',
            'phone.required' => 'Nomor HP/WhatsApp wajib diisi.',
            'phone.regex' => 'Nomor HP/WhatsApp harus 10-15 angka.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.date' => 'Tanggal lahir tidak valid.',
            'tanggal_lahir.before' => 'Tanggal lahir harus sebelum hari ini.',
            'alamat.required' => 'Alamat wajib diisi.',
        ];
    }
}
