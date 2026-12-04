<?php

namespace App\Modules\Instruktur\DaftarHadir\Http\Requests;

use App\Modules\Instruktur\Support\RekanSatuBlc;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class SimpanKelasRequest extends FormRequest
{
    private const HARI = [
        'Senin',
        'Selasa',
        'Rabu',
        'Kamis',
        'Jumat',
        'Sabtu',
        'Minggu',
    ];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('nama_kelas'))) {
            $this->merge(['nama_kelas' => trim($this->input('nama_kelas'))]);
        }

        $jadwal = $this->input('jadwal');
        $materiId = $this->input('materi_id');
        if (is_array($jadwal)) {
            $jadwalValid = [];
            foreach ($jadwal as $item) {
                if (! is_array($item) || ! is_string($item['tanggal'] ?? null)) {
                    continue;
                }
                try {
                    $item['tanggal'] = Carbon::parse($item['tanggal'])->toDateString();
                } catch (\InvalidArgumentException) {
                    continue;
                }
                $item['materi_id'] = $item['materi_id'] ?? $materiId;
                $item['mode_sesi'] = $item['mode_sesi'] ?? 'otomatis';
                $item['sesi_id'] = ($item['mode_sesi'] === 'manual' || $item['sesi_id'] === null) ? null : (int) $item['sesi_id'];
                foreach (['jam_mulai', 'jam_selesai'] as $field) {
                    if (is_string($item[$field] ?? null) && strlen($item[$field]) === 8) {
                        $item[$field] = substr($item[$field], 0, 5);
                    }
                }
                $jadwalValid[] = $item;
            }
            usort($jadwalValid, fn (array $a, array $b) => strcmp($a['tanggal'], $b['tanggal']));
            $this->merge(['jadwal' => $jadwalValid]);
            $tanggal = array_values(array_unique(array_column($jadwalValid, 'tanggal')));
        } else {
            $tanggal = $this->input('tanggal');
            if (is_string($tanggal)) {
                $tanggal = [$tanggal];
            }
            if (is_array($tanggal)) {
                $tanggalValid = [];
                foreach ($tanggal as $item) {
                    if (! is_string($item) || trim($item) === '') {
                        continue;
                    }
                    try {
                        $tanggalValid[] = Carbon::parse(trim($item))->toDateString();
                    } catch (\InvalidArgumentException) {
                    }
                }
                $tanggal = array_values(array_unique($tanggalValid));
                sort($tanggal);
            }
        }

        if (is_array($tanggal)) {
            $hari = [];
            foreach ($tanggal as $item) {
                if (! is_string($item)) {
                    continue;
                }
                try {
                    $hari[] = match (Carbon::parse($item)->dayOfWeekIso) {
                        1 => 'Senin',
                        2 => 'Selasa',
                        3 => 'Rabu',
                        4 => 'Kamis',
                        5 => 'Jumat',
                        6 => 'Sabtu',
                        7 => 'Minggu',
                    };
                } catch (\InvalidArgumentException) {
                }
            }
            $this->merge([
                'tanggal' => array_values(array_unique($tanggal)),
                'hari' => array_values(array_intersect(self::HARI, array_unique($hari))),
            ]);
        }
    }

    public function rules(): array
    {
        $wajib = $this->isMethod('POST') ? 'required' : 'sometimes';

        // Kelas hanya boleh dibuka di BLC tempat instruktur ditempatkan, supaya pendaftar
        // kelas masuk ke instruktur di BLC yang sama.
        $lokasiRule = Rule::exists('lokasi_blc', 'id')
            ->where('is_delete', false)
            ->where('aktif', true);
        $lokasiInstruktur = RekanSatuBlc::lokasiDariUser($this->user()?->getAuthIdentifier());
        if ($lokasiInstruktur !== null) {
            $lokasiRule->where('id', $lokasiInstruktur);
        }
        $materiWajib = $this->isMethod('POST') ? 'required_without:jadwal' : 'sometimes';

        return [
            'nama_kelas' => [$wajib, 'string', 'max:255'],
            'materi_id' => [
                $materiWajib,
                'string',
                'max:50',
                Rule::exists('materi', 'id')
                    ->where('is_delete', false)
                    ->where('is_aktif', true)
                    ->where(function ($query): void {
                        $query->whereNull('kategori_materi_id')
                            ->orWhereExists(function ($kategori): void {
                                $kategori->selectRaw('1')
                                    ->from('kategori_materi')
                                    ->whereColumn('kategori_materi.id', 'materi.kategori_materi_id')
                                    ->where('is_delete', false)
                                    ->where('is_aktif', true);
                            });
                    }),
            ],
            'jadwal' => [$wajib, 'array', 'min:1'],
            'jadwal.*.tanggal' => ['required', 'date_format:Y-m-d', 'distinct'],
            'jadwal.*.materi_id' => [
                'required',
                'string',
                'max:50',
                Rule::exists('materi', 'id')
                    ->where('is_delete', false)
                    ->where('is_aktif', true)
                    ->where(function ($query): void {
                        $query->whereNull('kategori_materi_id')
                            ->orWhereExists(function ($kategori): void {
                                $kategori->selectRaw('1')
                                    ->from('kategori_materi')
                                    ->whereColumn('kategori_materi.id', 'materi.kategori_materi_id')
                                    ->where('is_delete', false)
                                    ->where('is_aktif', true);
                            });
                    }),
            ],
            'jadwal.*.mode_sesi' => ['required', 'in:otomatis,manual'],
            'jadwal.*.sesi_id' => [
                'required_if:jadwal.*.mode_sesi,otomatis',
                'nullable',
                'integer',
                Rule::exists('sesi', 'id')->where('is_delete', false),
            ],
            'jadwal.*.jam_mulai' => ['required_if:jadwal.*.mode_sesi,manual', 'nullable', 'date_format:H:i'],
            'jadwal.*.jam_selesai' => ['required_if:jadwal.*.mode_sesi,manual', 'nullable', 'date_format:H:i', 'after:jadwal.*.jam_mulai'],
            'mode_sesi' => ['sometimes', 'in:otomatis,manual'],
            'sesi_id' => ['sometimes', 'nullable', 'integer', Rule::exists('sesi', 'id')->where('is_delete', false)],
            'jam_mulai' => ['sometimes', 'nullable', 'date_format:H:i'],
            'jam_selesai' => ['sometimes', 'nullable', 'date_format:H:i', 'after:jam_mulai'],
            'hari' => [$wajib, 'array', 'min:1', 'distinct'],
            'hari.*' => ['required', 'string', Rule::in(self::HARI)],
            'tanggal' => [$wajib, 'array', 'min:1', 'distinct'],
            'tanggal.*' => ['required', 'date_format:Y-m-d'],
            'lokasi_blc_id' => [
                $wajib,
                'integer',
                $lokasiRule,
            ],
            'kapasitas' => [$wajib, 'integer', 'min:1', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_kelas.required' => 'Nama kelas wajib diisi.',
            'materi_id.required' => 'Materi wajib dipilih.',
            'materi_id.exists' => 'Materi tidak ditemukan atau sudah tidak aktif.',
            'jadwal.required' => 'Jadwal kelas wajib diisi.',
            'jadwal.min' => 'Pilih minimal satu tanggal.',
            'jadwal.*.tanggal.required' => 'Tanggal pada jadwal wajib diisi.',
            'jadwal.*.tanggal.date_format' => 'Format tanggal pada jadwal tidak valid.',
            'jadwal.*.tanggal.distinct' => 'Tanggal pada jadwal tidak boleh duplikat.',
            'jadwal.*.materi_id.required' => 'Materi wajib dipilih untuk setiap tanggal.',
            'jadwal.*.materi_id.exists' => 'Materi tidak ditemukan atau sudah tidak aktif.',
            'jadwal.*.mode_sesi.required' => 'Mode sesi wajib dipilih.',
            'jadwal.*.mode_sesi.in' => 'Mode sesi harus otomatis atau manual.',
            'jadwal.*.sesi_id.required_if' => 'Pilih sesi untuk setiap tanggal.',
            'jadwal.*.sesi_id.exists' => 'Sesi tidak ditemukan atau sudah tidak aktif.',
            'jadwal.*.jam_mulai.required_if' => 'Jam mulai wajib diisi untuk sesi manual.',
            'jadwal.*.jam_mulai.date_format' => 'Format jam mulai tidak valid.',
            'jadwal.*.jam_selesai.required_if' => 'Jam selesai wajib diisi untuk sesi manual.',
            'jadwal.*.jam_selesai.date_format' => 'Format jam selesai tidak valid.',
            'jadwal.*.jam_selesai.after' => 'Jam selesai harus setelah jam mulai.',
            'hari.required' => 'Hari wajib dipilih.',
            'hari.min' => 'Pilih minimal satu hari.',
            'tanggal.required' => 'Tanggal kelas wajib dipilih.',
            'tanggal.min' => 'Pilih minimal satu tanggal.',
            'tanggal.*.date_format' => 'Format tanggal kelas tidak valid.',
            'lokasi_blc_id.required' => 'BLC wajib dipilih.',
            'lokasi_blc_id.exists' => 'BLC tidak ditemukan, sudah tidak aktif, atau bukan BLC tempat Anda ditempatkan.',
            'kapasitas.required' => 'Kapasitas kelas wajib diisi.',
            'kapasitas.min' => 'Kapasitas kelas minimal 1.',
            'kapasitas.max' => 'Kapasitas kelas maksimal 500.',
        ];
    }

    public function kelasData(): array
    {
        $data = $this->validated();

        if (array_key_exists('hari', $data)) {
            $data['hari'] = implode(' ', $data['hari']);
        }

        if (array_key_exists('jadwal', $data)) {
            $jadwal = array_values($data['jadwal']);
            $pertama = $jadwal[0];
            $data['jadwal_tanggal'] = $jadwal;
            $data['tanggal_jadwal'] = array_values(array_unique(array_column($jadwal, 'tanggal')));
            $data['tanggal'] = $data['tanggal_jadwal'][0];
            $data['mode_sesi'] = $pertama['mode_sesi'];
            $data['sesi_id'] = $pertama['sesi_id'] ?? null;
            $data['jam_mulai'] = $pertama['jam_mulai'] ?? null;
            $data['jam_selesai'] = $pertama['jam_selesai'] ?? null;
            unset($data['jadwal']);
        } elseif (array_key_exists('tanggal', $data)) {
            $data['tanggal_jadwal'] = array_values($data['tanggal']);
            $data['tanggal'] = $data['tanggal'][0];
        }

        return $data;
    }
}
