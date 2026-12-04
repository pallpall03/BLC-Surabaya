<?php

namespace App\Modules\Participant\Pendaftaran\Application;

use App\Modules\Instruktur\Support\RekanSatuBlc;
use App\Models\User;
use App\Modules\Instruktur\DaftarHadir\Infrastructure\KelasModel;
use App\Modules\Instruktur\DaftarHadir\Infrastructure\KelasPesertaModel;
use App\Modules\Instruktur\DaftarHadir\Infrastructure\SesiModel;
use App\Modules\Instruktur\DaftarPeserta\Infrastructure\PesertaModel;
use App\Modules\Participant\Pendaftaran\Infrastructure\PendaftaranKelasModel;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Pendaftaran peserta ke kelas dari landing page.
 *
 * Alur: peserta mendaftar -> baris pendaftaran_kelas berstatus "menunggu" ->
 * instruktur memvalidasi peserta (atau menerima pendaftaran) -> peserta masuk
 * ke kelas_peserta, tabel yang sama dengan yang dipakai daftar hadir instruktur.
 */
final class PendaftaranKelasService
{
    private const ZONA = 'Asia/Jakarta';

    // ------------------------------------------------------------------
    // Publik: kelas yang terbuka untuk didaftari
    // ------------------------------------------------------------------

    /**
     * @param  array{lokasi_blc_id?: mixed, materi_id?: mixed, tanggal?: mixed}  $filter
     * @return array{data: list<array<string, mixed>>, opsi: array{lokasi: list<array<string, mixed>>, materi: list<array<string, mixed>>}}
     */
    public function kelasTerbuka(array $filter = []): array
    {
        $semua = $this->ambilKelasTerbuka();

        $opsi = [
            'lokasi' => $semua
                ->unique('lokasi_blc_id')
                ->map(fn (array $k): array => ['id' => $k['lokasi_blc_id'], 'nama' => $k['lokasi']])
                ->sortBy('nama')->values()->all(),
            'materi' => $semua
                ->unique('materi_id')
                ->map(fn (array $k): array => ['id' => $k['materi_id'], 'nama' => $k['materi']])
                ->sortBy('nama')->values()->all(),
        ];

        $lokasi = (int) ($filter['lokasi_blc_id'] ?? 0);
        $materi = (string) ($filter['materi_id'] ?? '');
        $tanggal = (string) ($filter['tanggal'] ?? '');

        $data = $semua
            ->when($lokasi > 0, fn (Collection $c) => $c->where('lokasi_blc_id', $lokasi))
            ->when($materi !== '', fn (Collection $c) => $c->where('materi_id', $materi))
            ->when($tanggal !== '', fn (Collection $c) => $c->filter(
                fn (array $k): bool => collect($k['jadwal'])->contains(fn (array $j): bool => $j['tanggal'] === $tanggal),
            ))
            ->values()
            ->all();

        return ['data' => $data, 'opsi' => $opsi];
    }

    /** @return Collection<int, array<string, mixed>> */
    private function ambilKelasTerbuka(): Collection
    {
        $sesi = $this->sesi();

        $kelas = KelasModel::query()
            ->aktif()
            ->with(['lokasiBlc', 'materi', 'instruktur', 'sesi'])
            ->withCount(['kelasPeserta as terisi' => fn ($q) => $q->where('is_delete', false)])
            ->whereHas('lokasiBlc', fn ($q) => $q->where('is_delete', false)->where('aktif', true))
            ->orderBy('nama_kelas')
            ->orderBy('id')
            ->get();

        $menunggu = PendaftaranKelasModel::query()
            ->whereIn('kelas_id', $kelas->pluck('id')->all())
            ->where('status', PendaftaranKelasModel::MENUNGGU)
            ->selectRaw('kelas_id, count(*) as total')
            ->groupBy('kelas_id')
            ->pluck('total', 'kelas_id');

        return $kelas
            ->filter(fn (KelasModel $k): bool => $this->masihTerbuka($this->jadwalKelas($k, $sesi)))
            ->map(function (KelasModel $k) use ($sesi, $menunggu): array {
                $kapasitas = (int) ($k->kapasitas ?? 15);
                $terisi = (int) $k->terisi;

                return $this->kelasRingkas($k, $sesi) + [
                    'kapasitas' => $kapasitas,
                    'terisi' => $terisi,
                    'menunggu' => (int) ($menunggu[$k->id] ?? 0),
                    'sisa' => max(0, $kapasitas - $terisi),
                    'status' => $terisi >= $kapasitas ? 'penuh' : 'tersedia',
                ];
            })
            ->values();
    }

    // ------------------------------------------------------------------
    // Peserta: daftar, lihat status, batalkan
    // ------------------------------------------------------------------

    /**
     * @param  array<string, mixed>  $data  hasil DaftarKelasRequest::validated()
     * @return array<string, mixed>
     */
    public function daftar(User $user, array $data): array
    {
        return DB::transaction(function () use ($user, $data): array {
            $kelas = KelasModel::query()->aktif()->lockForUpdate()->find((int) $data['kelas_id']);
            if ($kelas === null) {
                throw ValidationException::withMessages(['kelas_id' => 'Kelas tidak ditemukan.']);
            }

            $sesi = $this->sesi();
            if (! $this->masihTerbuka($this->jadwalKelas($kelas, $sesi))) {
                throw ValidationException::withMessages(['kelas_id' => 'Pendaftaran untuk kelas ini sudah ditutup.']);
            }

            $peserta = $this->pesertaUntukAkun($user, $data, $kelas);

            $sudahMasuk = KelasPesertaModel::query()->aktif()
                ->where('kelas_id', $kelas->id)->where('peserta_id', $peserta->id)->exists();
            if ($sudahMasuk) {
                throw ValidationException::withMessages(['kelas_id' => 'Anda sudah terdaftar di kelas ini.']);
            }

            $pendaftaran = PendaftaranKelasModel::query()
                ->where('kelas_id', $kelas->id)->where('peserta_id', $peserta->id)
                ->lockForUpdate()->first();
            if ($pendaftaran !== null && in_array($pendaftaran->status, [PendaftaranKelasModel::MENUNGGU, PendaftaranKelasModel::DITERIMA], true)) {
                throw ValidationException::withMessages(['kelas_id' => 'Anda sudah mendaftar di kelas ini.']);
            }

            $terisi = KelasPesertaModel::query()->aktif()->where('kelas_id', $kelas->id)->count();
            if ($terisi >= (int) ($kelas->kapasitas ?? 15)) {
                throw ValidationException::withMessages(['kelas_id' => 'Kelas sudah penuh. Silakan pilih kelas atau jadwal lain.']);
            }

            $pendaftaran ??= new PendaftaranKelasModel(['kelas_id' => $kelas->id, 'peserta_id' => $peserta->id]);
            $pendaftaran->fill([
                'status' => PendaftaranKelasModel::MENUNGGU,
                'catatan' => null,
                'diproses_at' => null,
            ])->save();

            // Peserta yang datanya sudah divalidasi instruktur langsung masuk kelas.
            if ($peserta->status_validasi === 'valid') {
                $this->terimaKeKelas($pendaftaran, $kelas);
            }

            return $this->ringkasan($pendaftaran->fresh(['kelas.lokasiBlc', 'kelas.materi', 'kelas.instruktur', 'kelas.sesi']), $sesi);
        });
    }

    /**
     * @return array{peserta: array<string, mixed>|null, pendaftaran: list<array<string, mixed>>}
     */
    public function saya(User $user): array
    {
        $peserta = PesertaModel::query()->where('user_id', $user->id)->first();
        if ($peserta === null) {
            return ['peserta' => null, 'pendaftaran' => []];
        }

        $sesi = $this->sesi();
        $relasi = ['kelas.lokasiBlc', 'kelas.materi', 'kelas.instruktur', 'kelas.sesi'];

        $pendaftaran = PendaftaranKelasModel::query()
            ->with($relasi)
            ->where('peserta_id', $peserta->id)
            ->where('status', '!=', PendaftaranKelasModel::BATAL)
            ->orderByDesc('id')
            ->get();

        $items = $pendaftaran->map(fn (PendaftaranKelasModel $p): array => $this->ringkasan($p, $sesi))->all();

        // Kelas yang dimasukkan instruktur secara manual juga ditampilkan.
        $langsung = KelasPesertaModel::query()
            ->aktif()
            ->with($relasi)
            ->where('peserta_id', $peserta->id)
            ->whereNotIn('kelas_id', $pendaftaran->pluck('kelas_id')->all())
            ->orderByDesc('id')
            ->get();

        foreach ($langsung as $kp) {
            if ($kp->kelas === null || $kp->kelas->is_delete) {
                continue;
            }
            $items[] = [
                'id' => null,
                'status' => PendaftaranKelasModel::DITERIMA,
                'catatan' => null,
                'sumber' => 'instruktur',
                'didaftarkan_pada' => $kp->created_at?->toIso8601String(),
                'kelas' => $this->kelasRingkas($kp->kelas, $sesi),
            ];
        }

        return ['peserta' => $this->pesertaRingkas($peserta), 'pendaftaran' => $items];
    }

    /** @return array<string, mixed> */
    public function batal(User $user, int $pendaftaranId): array
    {
        $peserta = PesertaModel::query()->where('user_id', $user->id)->first();
        $pendaftaran = $peserta === null ? null : PendaftaranKelasModel::query()
            ->where('peserta_id', $peserta->id)->find($pendaftaranId);

        if ($pendaftaran === null) {
            throw ValidationException::withMessages(['pendaftaran' => 'Pendaftaran tidak ditemukan.']);
        }
        if ($pendaftaran->status !== PendaftaranKelasModel::MENUNGGU) {
            throw ValidationException::withMessages(['pendaftaran' => 'Hanya pendaftaran yang masih menunggu yang bisa dibatalkan.']);
        }

        $pendaftaran->update(['status' => PendaftaranKelasModel::BATAL, 'diproses_at' => now()]);

        return $this->ringkasan($pendaftaran->load(['kelas.lokasiBlc', 'kelas.materi', 'kelas.instruktur', 'kelas.sesi']), $this->sesi());
    }

    // ------------------------------------------------------------------
    // Instruktur: lihat pendaftar kelas, terima / tolak
    // ------------------------------------------------------------------

    /** @return list<array<string, mixed>>|null null bila kelas bukan milik instruktur */
    public function pendaftarKelas(int $instrukturId, int $kelasId): ?array
    {
        if (! $this->kelasMilik($instrukturId, $kelasId)) {
            return null;
        }

        return PendaftaranKelasModel::query()
            ->with('peserta')
            ->where('kelas_id', $kelasId)
            ->where('status', '!=', PendaftaranKelasModel::BATAL)
            ->orderByRaw("case status when 'menunggu' then 0 when 'diterima' then 1 else 2 end")
            ->orderBy('id')
            ->get()
            ->filter(fn (PendaftaranKelasModel $p): bool => $p->peserta !== null)
            ->map(fn (PendaftaranKelasModel $p): array => [
                'id' => (int) $p->id,
                'status' => $p->status,
                'catatan' => $p->catatan,
                'didaftarkan_pada' => $p->created_at?->toIso8601String(),
                'peserta' => $this->pesertaRingkas($p->peserta) + [
                    'gender' => $p->peserta->gender,
                    'phone' => $p->peserta->phone,
                    'email' => $p->peserta->email,
                    'alamat' => $p->peserta->alamat,
                    'kecamatan' => $p->peserta->kecamatan ?? $p->peserta->kecamatan_lain,
                    'kelurahan' => $p->peserta->kelurahan ?? $p->peserta->kelurahan_lain,
                ],
            ])
            ->values()
            ->all();
    }

    /**
     * @param  'terima'|'tolak'  $aksi
     * @return array<string, mixed>|null null bila kelas/pendaftaran tidak ditemukan
     */
    public function prosesPendaftaran(int $instrukturId, int $kelasId, int $pendaftaranId, string $aksi, ?string $catatan): ?array
    {
        return DB::transaction(function () use ($instrukturId, $kelasId, $pendaftaranId, $aksi, $catatan): ?array {
            $kelas = KelasModel::query()->aktif()
                ->whereIn('instruktur_id', RekanSatuBlc::ids($instrukturId))->lockForUpdate()->find($kelasId);
            $pendaftaran = $kelas === null ? null : PendaftaranKelasModel::query()
                ->where('kelas_id', $kelasId)->lockForUpdate()->find($pendaftaranId);

            if ($kelas === null || $pendaftaran === null) {
                return null;
            }

            if ($aksi === 'terima') {
                // Diterima = peserta divalidasi lalu masuk kelas (gagal bila kelas penuh).
                PesertaModel::query()->whereKey($pendaftaran->peserta_id)->update([
                    'is_validated' => true,
                    'status_validasi' => 'valid',
                    'updated_at' => now(),
                ]);

                if (! $this->terimaKeKelas($pendaftaran, $kelas)) {
                    throw ValidationException::withMessages(['pendaftaran' => 'Kapasitas kelas sudah penuh.']);
                }
            } else {
                $pendaftaran->update([
                    'status' => PendaftaranKelasModel::DITOLAK,
                    'catatan' => $catatan !== null && trim($catatan) !== '' ? trim($catatan) : 'Pendaftaran ditolak instruktur.',
                    'diproses_at' => now(),
                ]);
            }

            return ['id' => (int) $pendaftaran->id, 'status' => $pendaftaran->fresh()->status];
        });
    }

    /**
     * Dipanggil setelah instruktur mengubah status validasi peserta (halaman Daftar Peserta).
     * valid   -> semua pendaftaran "menunggu" masuk kelasnya (selama kapasitas cukup)
     * ditolak -> pendaftaran "menunggu" ikut ditolak
     */
    public function sinkronValidasi(int $pesertaId): void
    {
        $peserta = PesertaModel::query()->find($pesertaId);
        if ($peserta === null) {
            return;
        }

        $status = $peserta->status_validasi ?? ($peserta->is_validated ? 'valid' : 'menunggu');

        $menunggu = PendaftaranKelasModel::query()->with('kelas')
            ->where('peserta_id', $pesertaId)
            ->where('status', PendaftaranKelasModel::MENUNGGU)
            ->orderBy('id')->get();

        foreach ($menunggu as $pendaftaran) {
            if ($status === 'valid' && $pendaftaran->kelas !== null) {
                if (! $this->terimaKeKelas($pendaftaran, $pendaftaran->kelas)) {
                    $pendaftaran->update(['catatan' => 'Data sudah valid, tetapi kelas penuh. Menunggu slot kosong.']);
                }
            } elseif ($status === 'ditolak') {
                $pendaftaran->update([
                    'status' => PendaftaranKelasModel::DITOLAK,
                    'catatan' => 'Data peserta ditolak saat validasi.',
                    'diproses_at' => now(),
                ]);
            }
        }
    }

    // ------------------------------------------------------------------
    // Internal
    // ------------------------------------------------------------------

    private function kelasMilik(int $instrukturId, int $kelasId): bool
    {
        return KelasModel::query()->aktif()->whereIn('instruktur_id', RekanSatuBlc::ids($instrukturId))->whereKey($kelasId)->exists();
    }

    /** Masukkan peserta ke kelas_peserta, lalu tandai pendaftaran diterima. false bila kapasitas penuh. */
    private function terimaKeKelas(PendaftaranKelasModel $pendaftaran, KelasModel $kelas): bool
    {
        return DB::transaction(function () use ($pendaftaran, $kelas): bool {
            $kelasKunci = KelasModel::query()->aktif()->lockForUpdate()->find($kelas->id);
            if ($kelasKunci === null) {
                return false;
            }

            $baris = KelasPesertaModel::query()
                ->where('kelas_id', $kelas->id)->where('peserta_id', $pendaftaran->peserta_id)
                ->orderBy('id')->lockForUpdate()->get();

            if ($baris->first(fn (KelasPesertaModel $r): bool => ! $r->is_delete) === null) {
                $terisi = KelasPesertaModel::query()->aktif()->where('kelas_id', $kelas->id)->count();
                if ($terisi >= (int) ($kelasKunci->kapasitas ?? 15)) {
                    return false;
                }

                if ($baris->isEmpty()) {
                    KelasPesertaModel::create([
                        'kelas_id' => $kelas->id,
                        'peserta_id' => $pendaftaran->peserta_id,
                        'instruktur_id' => $kelasKunci->instruktur_id,
                        'is_delete' => false,
                    ]);
                } else {
                    $baris->first()->update(['instruktur_id' => $kelasKunci->instruktur_id, 'is_delete' => false]);
                }
            }

            $pendaftaran->update([
                'status' => PendaftaranKelasModel::DITERIMA,
                'catatan' => null,
                'diproses_at' => now(),
            ]);

            return true;
        });
    }

    /**
     * Baris peserta milik akun ini. Dibuat bila belum ada, atau dihubungkan ke baris
     * yang sudah dicatat instruktur dengan NIK yang sama. Data diri diperbarui dari formulir.
     *
     * @param  array<string, mixed>  $data
     */
    private function pesertaUntukAkun(User $user, array $data, KelasModel $kelas): PesertaModel
    {
        $peserta = PesertaModel::withoutGlobalScopes()->where('user_id', $user->id)->first();

        if ($peserta === null && $user->nik !== null) {
            $peserta = PesertaModel::query()->where('nik', $user->nik)->whereNull('user_id')->orderBy('id')->first();
        }

        $peserta ??= new PesertaModel();

        $isSurabaya = array_key_exists('is_surabaya', $data) && $data['is_surabaya'] !== null
            ? (bool) $data['is_surabaya']
            : true;

        $peserta->fill([
            'nik' => $user->nik,
            'nama_lengkap' => $user->name,
            'email' => $user->email,
            'gender' => $data['gender'],
            'phone' => $data['phone'],
            'alamat' => $data['alamat'],
            'tanggal_lahir' => $data['tanggal_lahir'],
            'kecamatan' => $data['kecamatan'] ?? null,
            'kelurahan' => $data['kelurahan'] ?? null,
            'kecamatan_lain' => $data['kecamatan_lain'] ?? null,
            'kelurahan_lain' => $data['kelurahan_lain'] ?? null,
            'is_surabaya' => $isSurabaya,
            'lokasi_blc_id' => $kelas->lokasi_blc_id,
        ]);

        $status = $peserta->exists ? ($peserta->status_validasi ?? 'menunggu') : 'menunggu';
        // Peserta yang ditolak boleh mengajukan lagi dengan data yang sudah diperbaiki.
        if ($status === 'ditolak') {
            $status = 'menunggu';
        }

        $peserta->forceFill([
            'user_id' => $user->id,
            'is_delete' => false,
            'status_validasi' => $status,
            'is_validated' => $status === 'valid',
        ])->save();

        return $peserta;
    }

    /** @return Collection<int, SesiModel> */
    private function sesi(): Collection
    {
        return SesiModel::query()->get(['id', 'sesi', 'jam'])->keyBy('id');
    }

    /**
     * @param  Collection<int, SesiModel>  $sesi
     * @return array<string, mixed>
     */
    private function kelasRingkas(KelasModel $kelas, Collection $sesi): array
    {
        return [
            'id' => (int) $kelas->id,
            'nama_kelas' => $kelas->nama_kelas,
            'materi_id' => $kelas->materi_id,
            'materi' => $kelas->materi?->nama_materi ?? '-',
            'instruktur' => $kelas->instruktur?->nama_lengkap ?? '-',
            'lokasi_blc_id' => $kelas->lokasi_blc_id === null ? null : (int) $kelas->lokasi_blc_id,
            'lokasi' => $kelas->lokasiBlc?->nama_blc ?? '-',
            'alamat' => $kelas->lokasiBlc?->alamat,
            'jadwal' => $this->jadwalKelas($kelas, $sesi),
        ];
    }

    /**
     * @param  Collection<int, SesiModel>  $sesi
     * @return array<string, mixed>
     */
    private function ringkasan(PendaftaranKelasModel $pendaftaran, Collection $sesi): array
    {
        return [
            'id' => (int) $pendaftaran->id,
            'status' => $pendaftaran->status,
            'catatan' => $pendaftaran->catatan,
            'sumber' => 'mandiri',
            'didaftarkan_pada' => $pendaftaran->created_at?->toIso8601String(),
            'kelas' => $pendaftaran->kelas === null ? null : $this->kelasRingkas($pendaftaran->kelas, $sesi),
        ];
    }

    /** @return array<string, mixed> */
    private function pesertaRingkas(PesertaModel $peserta): array
    {
        return [
            'id' => (int) $peserta->id,
            'nama' => $peserta->nama_lengkap,
            'nik' => $peserta->nik,
            'status_validasi' => $peserta->status_validasi ?? ($peserta->is_validated ? 'valid' : 'menunggu'),
        ];
    }

    /**
     * Daftar tanggal + jam tiap pertemuan, urut tanggal.
     *
     * @param  Collection<int, SesiModel>  $sesi
     * @return list<array{tanggal: string, waktu: string|null}>
     */
    private function jadwalKelas(KelasModel $kelas, Collection $sesi): array
    {
        $hasil = [];

        if (is_array($kelas->jadwal_tanggal) && $kelas->jadwal_tanggal !== []) {
            foreach ($kelas->jadwal_tanggal as $item) {
                if (! is_array($item) || ! is_string($item['tanggal'] ?? null)) {
                    continue;
                }
                $manual = ($item['mode_sesi'] ?? 'otomatis') === 'manual';
                $waktu = $manual
                    ? $this->rentang($item['jam_mulai'] ?? null, $item['jam_selesai'] ?? null)
                    : $sesi->get((int) ($item['sesi_id'] ?? 0))?->jam;

                $hasil[] = [
                    'tanggal' => Carbon::parse($item['tanggal'])->toDateString(),
                    'waktu' => $waktu ?? $this->waktuKelas($kelas),
                ];
            }
        } else {
            $tanggal = $kelas->tanggal_jadwal ?? [];
            if ($tanggal === [] && $kelas->tanggal !== null) {
                $tanggal = [$kelas->tanggal->toDateString()];
            }

            foreach (array_unique(array_filter($tanggal)) as $t) {
                $hasil[] = ['tanggal' => Carbon::parse($t)->toDateString(), 'waktu' => $this->waktuKelas($kelas)];
            }
        }

        usort($hasil, fn (array $a, array $b): int => strcmp($a['tanggal'], $b['tanggal']));

        return $hasil;
    }

    private function waktuKelas(KelasModel $kelas): ?string
    {
        if ($kelas->mode_sesi === 'manual') {
            return $this->rentang($kelas->jam_mulai, $kelas->jam_selesai);
        }

        return $kelas->sesi?->jam;
    }

    private function rentang(mixed $mulai, mixed $selesai): ?string
    {
        $a = $this->jam($mulai);
        $b = $this->jam($selesai);

        return $a !== null && $b !== null ? $a.'-'.$b : null;
    }

    private function jam(mixed $nilai): ?string
    {
        if ($nilai instanceof \DateTimeInterface) {
            return $nilai->format('H:i');
        }

        return is_string($nilai) && $nilai !== '' ? substr($nilai, 0, 5) : null;
    }

    /** @param  list<array{tanggal: string, waktu: string|null}>  $jadwal */
    private function masihTerbuka(array $jadwal): bool
    {
        $hariIni = Carbon::now(self::ZONA)->toDateString();

        foreach ($jadwal as $item) {
            if ($item['tanggal'] >= $hariIni) {
                return true;
            }
        }

        return false;
    }
}
