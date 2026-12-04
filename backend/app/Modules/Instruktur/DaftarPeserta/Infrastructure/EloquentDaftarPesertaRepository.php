<?php

namespace App\Modules\Instruktur\DaftarPeserta\Infrastructure;

use App\Modules\Admin\Data\LokasiBlc\Infrastructure\LokasiBlcModel;
use App\Modules\Instruktur\DaftarPeserta\Contracts\DaftarPesertaRepository;
use App\Modules\Participant\Pendaftaran\Application\PendaftaranKelasService;
use App\Modules\Instruktur\Support\RekanSatuBlc;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Implementasi Eloquent untuk Daftar Peserta (Instruktur).
 * Data peserta dibatasi per lokasi BLC: instruktur hanya melihat dan mengelola peserta
 * yang terdaftar di BLC tempatnya ditempatkan (lihat lingkup()).
 */
final class EloquentDaftarPesertaRepository implements DaftarPesertaRepository
{
    private const RELASI = ['lokasiBlc', 'kategoriPeserta'];

    public function all(): array
    {
        return $this->lingkup(PesertaModel::with(self::RELASI))
            ->orderBy('nama_lengkap')
            ->orderBy('id')
            ->get()
            ->map(fn (PesertaModel $p) => $this->toArray($p))
            ->all();
    }

    public function paginate(array $filter, int $perPage, int $page): array
    {
        $hasil = $this->query($filter, denganStatus: true)
            ->with(self::RELASI)
            ->orderBy('nama_lengkap')
            ->orderBy('id')
            ->paginate($perPage, ['*'], 'page', $page);

        return [
            'data' => collect($hasil->items())->map(fn (PesertaModel $p) => $this->toArray($p))->all(),
            'meta' => [
                'page' => $hasil->currentPage(),
                'per_page' => $hasil->perPage(),
                'total' => $hasil->total(),
                'last_page' => $hasil->lastPage(),
            ],
        ];
    }

    public function statistik(array $filter): array
    {
        $dasar = $this->query($filter, denganStatus: false);

        $semua = (clone $dasar)->count();
        $valid = (clone $dasar)->where('is_validated', true)->count();
        $belum = (clone $dasar)->where('is_validated', false)->count();
        $menunggu = (clone $dasar)->where('status_validasi', 'menunggu')->count();
        $ditolak = (clone $dasar)->where('status_validasi', 'ditolak')->count();

        return [
            'semua' => $semua,
            'tervalidasi' => $valid,
            'belum' => $belum,
            'menunggu' => $menunggu,
            'ditolak' => $ditolak,
        ];
    }

    public function find(int $id): mixed
    {
        $peserta = $this->lingkup(PesertaModel::with(self::RELASI))->find($id);

        return $peserta ? $this->toArray($peserta) : null;
    }

    public function create(array $data): mixed
    {
        $lokasiId = RekanSatuBlc::lokasiDariUser(auth('api')->id());
        if ($lokasiId !== null) {
            // Peserta yang dicatat instruktur selalu masuk ke BLC instruktur itu.
            $data['lokasi_blc_id'] = $lokasiId;
        }

        $peserta = new PesertaModel($this->toDatabase($data));
        $peserta->forceFill([
            'is_delete' => false,
            'is_validated' => false,
            'status_validasi' => 'menunggu',
        ])->save();

        return $this->toArray($peserta->load(self::RELASI));
    }

    public function update(int $id, array $data): mixed
    {
        $peserta = $this->lingkup(PesertaModel::query())->findOrFail($id);
        $attributes = $this->toDatabase($data);

        if ($attributes !== []) {
            $peserta->update($attributes);
        }

        return $this->toArray($peserta->load(self::RELASI));
    }

    public function delete(int $id): void
    {
        $this->lingkup(PesertaModel::query())->findOrFail($id)->forceFill(['is_delete' => true])->save();
    }

    public function setValidasi(int $id, bool $valid, ?int $oleh): mixed
    {
        // Skema aktif tidak menyimpan waktu atau pelaku validasi; $oleh dipertahankan
        // agar signature kontrak dan pemanggil yang sudah ada tetap kompatibel.
        $peserta = $this->lingkup(PesertaModel::query())->findOrFail($id);
        $peserta->forceFill([
            'is_validated' => $valid,
            'status_validasi' => $valid ? 'valid' : 'menunggu',
        ])->save();

        // Pendaftaran kelas dari landing page ikut diproses (masuk kelas bila valid).
        app(PendaftaranKelasService::class)->sinkronValidasi($id);

        return $this->toArray($peserta->load(self::RELASI));
    }

    public function setStatus(int $id, string $status, ?int $oleh): mixed
    {
        // status: valid | menunggu | ditolak. is_validated hanya true untuk 'valid'.
        $peserta = $this->lingkup(PesertaModel::query())->findOrFail($id);
        $peserta->forceFill([
            'is_validated' => $status === 'valid',
            'status_validasi' => $status,
        ])->save();

        // Pendaftaran kelas dari landing page ikut diproses (masuk kelas bila valid, ditolak bila ditolak).
        app(PendaftaranKelasService::class)->sinkronValidasi($id);

        return $this->toArray($peserta->load(self::RELASI));
    }

    public function opsi(): array
    {
        return [
            'lokasi_blc' => LokasiBlcModel::aktif()
                ->when(
                    RekanSatuBlc::lokasiDariUser(auth('api')->id()),
                    fn ($query, $lokasiId) => $query->where('id', $lokasiId),
                )
                ->orderBy('nama_blc')
                ->get(['id', 'nama_blc'])
                ->map(fn ($l) => ['id' => $l->id, 'nama' => $l->nama_blc])
                ->all(),
            'kategori_peserta' => KategoriPesertaModel::where('jenis_kategori', 'Peserta')
                ->where('is_delete', false)
                ->orderBy('urutan')
                ->orderBy('nama_kelompok')
                ->get(['id', 'nama_kelompok'])
                ->map(fn ($k) => ['id' => $k->id, 'nama' => $k->nama_kelompok])
                ->all(),
        ];
    }

    /**
     * Batasi ke peserta di BLC instruktur yang login: peserta yang tercatat di BLC itu,
     * atau yang mendaftar / sudah masuk ke kelas di BLC itu. Instruktur tanpa lokasi BLC
     * tidak melihat peserta apa pun (lengkapi lokasi di data Tim BLC).
     */
    private function lingkup(Builder $query): Builder
    {
        $lokasiId = RekanSatuBlc::lokasiDariUser(auth('api')->id());
        if ($lokasiId === null) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where(function (Builder $w) use ($lokasiId): void {
            $w->where('peserta.lokasi_blc_id', $lokasiId)
                ->orWhereExists(function ($q) use ($lokasiId): void {
                    $q->select(DB::raw(1))
                        ->from('pendaftaran_kelas as pk')
                        ->join('kelas as k', 'k.id', '=', 'pk.kelas_id')
                        ->whereColumn('pk.peserta_id', 'peserta.id')
                        ->where('k.lokasi_blc_id', $lokasiId);
                })
                ->orWhereExists(function ($q) use ($lokasiId): void {
                    $q->select(DB::raw(1))
                        ->from('kelas_peserta as kp')
                        ->join('kelas as k', 'k.id', '=', 'kp.kelas_id')
                        ->whereColumn('kp.peserta_id', 'peserta.id')
                        ->where('kp.is_delete', false)
                        ->where('k.lokasi_blc_id', $lokasiId);
                });
        });
    }

    /** @param  array<string, mixed>  $filter */
    private function query(array $filter, bool $denganStatus): Builder
    {
        $query = $this->lingkup(PesertaModel::query());

        $kata = isset($filter['q']) ? trim((string) $filter['q']) : '';
        if ($kata !== '') {
            $pola = '%'.mb_strtolower($kata).'%';
            $query->where(function (Builder $w) use ($pola): void {
                $w->whereRaw('LOWER(nama_lengkap) LIKE ?', [$pola])->orWhere('nik', 'like', $pola);
            });
        }

        if (! empty($filter['lokasi_blc_id'])) {
            $query->where('lokasi_blc_id', (int) $filter['lokasi_blc_id']);
        }

        if (! empty($filter['kategori_peserta_id'])) {
            $query->where('kategori_id', (int) $filter['kategori_peserta_id']);
        }

        $status = $filter['status'] ?? 'semua';
        if ($denganStatus && in_array($status, ['valid', 'non'], true)) {
            $query->where('is_validated', $status === 'valid');
        }
        if ($denganStatus && in_array($status, ['menunggu', 'ditolak'], true)) {
            $query->where('status_validasi', $status);
        }

        return $query;
    }

    /** @return array<string, mixed> */
    private function toArray(PesertaModel $p): array
    {
        return [
            'id' => $p->id,
            'nik' => $p->nik,
            'nama' => $p->nama_lengkap,
            'jk' => $p->gender,
            'tanggal_lahir' => $p->tanggal_lahir?->format('Y-m-d'),
            'telepon' => $p->phone,
            'alamat' => $p->alamat,
            'lokasi_blc_id' => $p->lokasi_blc_id,
            'blc' => $p->lokasiBlc?->nama_blc ?? '-',
            'kategori_peserta_id' => $p->kategori_id,
            'kategori' => $p->kategoriPeserta?->nama_kelompok ?? '-',
            'tervalidasi' => (bool) $p->is_validated,
            'status' => $p->status_validasi ?? ($p->is_validated ? 'valid' : 'menunggu'),
            'daftar_mandiri' => $p->user_id !== null,
            'email' => $p->email,
            'kecamatan' => $p->kecamatan,
            'kelurahan' => $p->kelurahan,
            'kecamatan_lain' => $p->kecamatan_lain,
            'kelurahan_lain' => $p->kelurahan_lain,
            'is_surabaya' => (bool) $p->is_surabaya,
        ];
    }

    /**
     * Memetakan field API lama ke kolom peserta aktif. Field status tidak diterima
     * dari form agar validasi hanya dapat diubah melalui endpoint validasi.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function toDatabase(array $data): array
    {
        $pemetaan = [
            'nik' => 'nik',
            'nama' => 'nama_lengkap',
            'jk' => 'gender',
            'tanggal_lahir' => 'tanggal_lahir',
            'telepon' => 'phone',
            'alamat' => 'alamat',
            'lokasi_blc_id' => 'lokasi_blc_id',
            'kategori_peserta_id' => 'kategori_id',
            'email' => 'email',
            'kecamatan' => 'kecamatan',
            'kelurahan' => 'kelurahan',
            'kecamatan_lain' => 'kecamatan_lain',
            'kelurahan_lain' => 'kelurahan_lain',
            'is_surabaya' => 'is_surabaya',
        ];

        $attributes = [];
        foreach ($pemetaan as $api => $kolom) {
            if (array_key_exists($api, $data)) {
                $attributes[$kolom] = $data[$api];
            }
        }

        return $attributes;
    }
}
