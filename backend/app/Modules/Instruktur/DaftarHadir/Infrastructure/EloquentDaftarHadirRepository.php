<?php

namespace App\Modules\Instruktur\DaftarHadir\Infrastructure;

use App\Modules\Admin\Data\LokasiBlc\Infrastructure\LokasiBlcModel;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Instruktur\DaftarHadir\Contracts\DaftarHadirRepository;
use App\Modules\Instruktur\InstrukturProfile\Application\ResolveTimBlcInstruktur;
use App\Modules\Instruktur\Support\RekanSatuBlc;
use App\Modules\Instruktur\Ujian\Infrastructure\KategoriMateriModel;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Implementasi Eloquent untuk operasi kelas, peserta kelas, dan absensi Instruktur.
 */
final class EloquentDaftarHadirRepository implements DaftarHadirRepository
{
    private const RELASI = ['instruktur', 'materi', 'sesi', 'lokasiBlc'];

    public function resolveInstrukturId(string $userId): ?int
    {
        $tim = app(ResolveTimBlcInstruktur::class)->handle($userId);

        return $tim === null ? null : (int) $tim->id;
    }

    public function listKelas(int $instrukturId, string $search = ''): array
    {
        $query = $this->kelasQuery($instrukturId)
            ->with(self::RELASI)
            ->withCount($this->relasiPesertaAktif())
            ->orderBy('nama_kelas')
            ->orderBy('id');

        $search = trim($search);
        if ($search !== '') {
            $pola = '%'.$search.'%';
            $query->where(function (EloquentBuilder $inner) use ($pola): void {
                $inner->where('nama_kelas', 'like', $pola)
                    ->orWhereHas('materi', fn ($materi) => $materi->where('nama_materi', 'like', $pola));
            });
        }

        return $query->get()
            ->map(fn (KelasModel $kelas) => $this->kelasToArray($kelas))
            ->all();
    }

    public function findKelas(int $instrukturId, int $kelasId): ?array
    {
        $kelas = $this->kelasQuery($instrukturId)
            ->with(self::RELASI)
            ->withCount($this->relasiPesertaAktif())
            ->find($kelasId);

        return $kelas === null ? null : $this->kelasToArray($kelas);
    }

    public function createKelas(int $instrukturId, array $data): array
    {
        return DB::transaction(function () use ($instrukturId, $data): array {
            $this->validasiJadwal($instrukturId, $data);
            $kelasDibuat = [];
            $groupId = null;

            foreach ($this->kelompokJadwal($data) as $materiId => $jadwal) {
                $dataKelas = $this->dataKelasPerMateri($data, $materiId, $jadwal);
                $dataKelas['instruktur_id'] = $instrukturId;
                $dataKelas['status'] = $this->statusKelasBaru($dataKelas);
                $dataKelas['kapasitas'] = $dataKelas['kapasitas'] ?? 15;
                $dataKelas['is_delete'] = false;

                $kelas = KelasModel::create($dataKelas);
                $kelasDibuat[] = $kelas;
                $groupId ??= (int) $kelas->id;
            }

            if ($kelasDibuat !== []) {
                KelasModel::query()
                    ->whereIn('id', array_map(fn (KelasModel $item): int => (int) $item->id, $kelasDibuat))
                    ->update(['kelas_group_id' => $groupId]);
                foreach ($kelasDibuat as $kelas) {
                    $kelas->kelas_group_id = $groupId;
                }
            }

            return array_map(fn (KelasModel $kelas): array => $this->kelasSerialized($kelas), $kelasDibuat);
        });
    }

    public function updateKelas(int $instrukturId, int $kelasId, array $data): ?array
    {
        return DB::transaction(function () use ($instrukturId, $kelasId, $data): ?array {
            $kelas = $this->kelasQuery($instrukturId)->lockForUpdate()->find($kelasId);
            if ($kelas === null) {
                return null;
            }

            if (! array_key_exists('jadwal_tanggal', $data)) {
                $this->validasiJadwal($instrukturId, $data, $kelasId, [$kelasId]);
                $this->validasiKapasitas($kelas, $data);
                $kelas->update($data);
                $kelas->status = $this->statusKelas($kelas);
                $kelas->save();

                return [$this->kelasSerialized($kelas)];
            }

            $groupId = $kelas->kelas_group_id === null ? (int) $kelas->id : (int) $kelas->kelas_group_id;
            $kelasKelompok = $this->kelasQuery($instrukturId)
                ->where('kelas_group_id', $groupId)
                ->lockForUpdate()
                ->get();
            if ($kelasKelompok->isEmpty()) {
                $kelasKelompok = collect([$kelas]);
            }

            $this->validasiJadwal($instrukturId, $data, $kelasId, $kelasKelompok->pluck('id')->all());
            foreach ($kelasKelompok as $item) {
                $this->validasiKapasitas($item, $data);
            }

            $kelasDipertahankan = [];
            foreach ($this->kelompokJadwal($data) as $materiId => $jadwal) {
                $dataKelas = $this->dataKelasPerMateri($data, $materiId, $jadwal);
                $item = $kelasKelompok->first(fn (KelasModel $calon): bool => (string) $calon->materi_id === $materiId);
                if ($item === null) {
                    $dataKelas['instruktur_id'] = $kelas->instruktur_id;
                    $dataKelas['kelas_group_id'] = $groupId;
                    $dataKelas['status'] = $this->statusKelasBaru($dataKelas);
                    $dataKelas['kapasitas'] = $dataKelas['kapasitas'] ?? 15;
                    $dataKelas['is_delete'] = false;
                    $item = KelasModel::create($dataKelas);
                } else {
                    $item->update($dataKelas);
                    $item->status = $this->statusKelas($item);
                    $item->save();
                }
                $kelasDipertahankan[] = $item;
            }

            foreach ($kelasKelompok as $item) {
                if (in_array((int) $item->id, array_map(fn (KelasModel $nilai): int => (int) $nilai->id, $kelasDipertahankan), true)) {
                    continue;
                }
                $jumlahPeserta = $this->jumlahPesertaAktif((int) $item->id);
                if ($jumlahPeserta > 0) {
                    throw ValidationException::withMessages([
                        'jadwal' => 'Kelas '.$item->nama_kelas.' memiliki '.$jumlahPeserta.' peserta aktif dan tidak dapat dihapus dari jadwal.',
                    ]);
                }
                $item->forceFill(['is_delete' => true])->save();
            }

            if ($kelasDipertahankan !== []) {
                KelasModel::query()
                    ->whereIn('id', array_map(fn (KelasModel $item): int => (int) $item->id, $kelasDipertahankan))
                    ->update(['kelas_group_id' => $groupId]);
                foreach ($kelasDipertahankan as $item) {
                    $item->kelas_group_id = $groupId;
                }
            }

            return array_map(fn (KelasModel $item): array => $this->kelasSerialized($item), $kelasDipertahankan);
        });
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    private function kelompokJadwal(array $data): array
    {
        $kelompok = [];
        foreach ($data['jadwal_tanggal'] ?? [] as $item) {
            $materiId = (string) ($item['materi_id'] ?? $data['materi_id'] ?? '');
            if ($materiId !== '') {
                $kelompok[$materiId][] = $item;
            }
        }

        if ($kelompok === [] && isset($data['materi_id'])) {
            $kelompok[(string) $data['materi_id']] = [];
        }

        return $kelompok;
    }

    private function dataKelasPerMateri(array $data, string $materiId, array $jadwal): array
    {
        $data['materi_id'] = $materiId;
        $data['jadwal_tanggal'] = array_values($jadwal);
        $tanggal = array_values(array_unique(array_column($jadwal, 'tanggal')));

        if ($tanggal !== []) {
            $data['tanggal_jadwal'] = $tanggal;
            $data['tanggal'] = $tanggal[0];
            $data['hari'] = implode(' ', $this->hariDariTanggal($tanggal));
            $pertama = $jadwal[0];
            $data['mode_sesi'] = $pertama['mode_sesi'];
            $data['sesi_id'] = $pertama['sesi_id'] ?? null;
            $data['jam_mulai'] = $pertama['jam_mulai'] ?? null;
            $data['jam_selesai'] = $pertama['jam_selesai'] ?? null;
        }

        return $data;
    }

    private function statusKelasBaru(array $data): int
    {
        return array_key_exists('jadwal_tanggal', $data)
            ? $this->statusJadwal($this->normalisasiJadwal($data['jadwal_tanggal']))
            : $this->statusOtomatis(
                $data['tanggal_jadwal'] ?? [],
                ($data['mode_sesi'] ?? 'otomatis') === 'manual'
                    ? ($data['jam_mulai'] ?? '').'-'.($data['jam_selesai'] ?? '')
                    : SesiModel::query()->whereKey($data['sesi_id'] ?? null)->value('jam'),
            );
    }

    private function validasiKapasitas(KelasModel $kelas, array $data): void
    {
        if (! array_key_exists('kapasitas', $data)) {
            return;
        }
        $jumlahPeserta = $this->jumlahPesertaAktif((int) $kelas->id);
        if ((int) $data['kapasitas'] < $jumlahPeserta) {
            throw ValidationException::withMessages([
                'kapasitas' => 'Kapasitas tidak dapat kurang dari jumlah peserta aktif saat ini ('.$jumlahPeserta.' peserta).',
            ]);
        }
    }

    private function kelasSerialized(KelasModel $kelas): array
    {
        $kelas->load(self::RELASI);
        $kelas->loadCount($this->relasiPesertaAktif());

        return $this->kelasToArray($kelas);
    }

    /**
     * @param  list<string>  $tanggal
     * @return list<string>
     */
    private function hariDariTanggal(array $tanggal): array
    {
        $hari = [];
        foreach ($tanggal as $item) {
            $hari[] = match (Carbon::parse($item)->dayOfWeekIso) {
                1 => 'Senin',
                2 => 'Selasa',
                3 => 'Rabu',
                4 => 'Kamis',
                5 => 'Jumat',
                6 => 'Sabtu',
                7 => 'Minggu',
            };
        }

        return array_values(array_unique($hari));
    }

    public function deleteKelas(int $instrukturId, int $kelasId): bool
    {
        $kelas = $this->kelasQuery($instrukturId)->find($kelasId);
        if ($kelas === null) {
            return false;
        }

        $kelas->forceFill(['is_delete' => true])->save();

        return true;
    }

    public function opsiKelas(): array
    {
        return [
            'sesi' => $this->opsiSesi(),
            'materi' => $this->opsiMateri(),
            'kategori' => KategoriMateriModel::query()
                ->where('is_delete', false)
                ->where('is_aktif', true)
                ->orderBy('urutan')
                ->orderBy('nama')
                ->orderBy('id')
                ->get(['id', 'nama'])
                ->map(fn (KategoriMateriModel $kategori): array => [
                    'id' => (int) $kategori->id,
                    'nama' => $kategori->nama,
                ])
                ->all(),
            'blc' => LokasiBlcModel::query()
                ->where('is_delete', false)
                ->where('aktif', true)
                ->orderBy('nama_blc')
                ->get(['id', 'nama_blc'])
                ->map(fn (LokasiBlcModel $blc) => [
                    'id' => (int) $blc->id,
                    'nama_blc' => $blc->nama_blc,
                ])
                ->all(),
        ];
    }

    public function opsiSesi(): array
    {
        return SesiModel::query()
            ->where('is_delete', false)
            ->orderBy('sesi')
            ->orderBy('id')
            ->get(['id', 'sesi', 'jam'])
            ->map(fn (SesiModel $sesi) => [
                'id' => (int) $sesi->id,
                'sesi' => $sesi->sesi,
                'jam' => $sesi->jam,
            ])
            ->all();
    }

    public function opsiMateri(): array
    {
        return MateriModel::query()
            ->leftJoin('kategori_materi', 'kategori_materi.id', '=', 'materi.kategori_materi_id')
            ->where('materi.is_delete', false)
            ->where('materi.is_aktif', true)
            ->where(function (EloquentBuilder $query): void {
                $query->whereNull('materi.kategori_materi_id')
                    ->orWhere(function (EloquentBuilder $kategori): void {
                        $kategori->where('kategori_materi.is_delete', false)
                            ->where('kategori_materi.is_aktif', true);
                    });
            })
            ->orderBy('materi.id_index')
            ->orderBy('materi.id')
            ->get(['materi.id', 'materi.nama_materi', 'materi.kategori_materi_id'])
            ->map(fn (MateriModel $materi) => [
                'id' => $materi->id,
                'nama_materi' => $materi->nama_materi,
                'kategori_materi_id' => $materi->kategori_materi_id === null ? null : (int) $materi->kategori_materi_id,
            ])
            ->all();
    }

    public function calonPeserta(int $instrukturId, int $kelasId): ?array
    {
        if (! $this->kelasQuery($instrukturId)->whereKey($kelasId)->exists()) {
            return null;
        }

        return $this->pesertaQuery()
            ->whereNotExists(function (QueryBuilder $query) use ($kelasId): void {
                $query->selectRaw('1')
                    ->from('kelas_peserta')
                    ->whereColumn('kelas_peserta.peserta_id', 'p.id')
                    ->where('kelas_peserta.kelas_id', $kelasId)
                    ->where('kelas_peserta.is_delete', false);
            })
            ->orderBy('nama')
            ->orderBy('id')
            ->get()
            ->map(fn ($peserta) => $this->pesertaToArray($peserta))
            ->all();
    }

    public function pesertaKelas(int $instrukturId, int $kelasId): ?array
    {
        if (! $this->kelasQuery($instrukturId)->whereKey($kelasId)->exists()) {
            return null;
        }

        return $this->pesertaQuery()
            ->join('kelas_peserta', 'kelas_peserta.peserta_id', '=', 'p.id')
            ->where('kelas_peserta.kelas_id', $kelasId)
            ->where('kelas_peserta.is_delete', false)
            ->distinct()
            ->orderBy('nama')
            ->orderBy('id')
            ->get()
            ->map(fn ($peserta) => $this->pesertaToArray($peserta))
            ->all();
    }

    public function tambahPeserta(int $instrukturId, int $kelasId, array $pesertaIds): ?array
    {
        $pesertaIds = array_values(array_unique(array_map('intval', $pesertaIds)));

        return DB::transaction(function () use ($instrukturId, $kelasId, $pesertaIds): ?array {
            // Mengunci baris kelas membuat penambahan untuk kelas yang sama
            // terserialisasi walau database belum memiliki unique constraint.
            $kelas = $this->kelasQuery($instrukturId)->lockForUpdate()->find($kelasId);
            if ($kelas === null) {
                return null;
            }

            $pesertaTerdaftar = $this->pesertaAktifIds($kelasId);
            $pesertaBaru = array_values(array_diff($pesertaIds, $pesertaTerdaftar));
            $kapasitas = (int) ($kelas->kapasitas ?? 15);
            if (count($pesertaTerdaftar) + count($pesertaBaru) > $kapasitas) {
                throw ValidationException::withMessages([
                    'peserta_ids' => 'Kapasitas kelas tidak mencukupi. Peserta aktif saat ini '.count($pesertaTerdaftar).' dari kapasitas '.$kapasitas.', dengan '.count($pesertaBaru).' peserta baru.',
                ]);
            }

            $pesertaAktif = DB::table('peserta')
                ->whereIn('id', $pesertaIds)
                ->where('is_delete', false)
                ->lockForUpdate()
                ->pluck('id')
                ->all();

            if (count($pesertaAktif) !== count($pesertaIds)) {
                throw ValidationException::withMessages([
                    'peserta_ids' => 'Salah satu peserta tidak ditemukan atau sudah tidak aktif.',
                ]);
            }

            foreach ($pesertaIds as $pesertaId) {
                $rows = KelasPesertaModel::query()
                    ->where('kelas_id', $kelasId)
                    ->where('peserta_id', $pesertaId)
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                if ($rows->isEmpty()) {
                    KelasPesertaModel::create([
                        'kelas_id' => $kelasId,
                        'peserta_id' => $pesertaId,
                        'instruktur_id' => $instrukturId,
                        'is_delete' => false,
                    ]);

                    continue;
                }

                // Gunakan kembali baris yang dihapus dan nonaktifkan duplikat lama.
                $rows->first()->update([
                    'instruktur_id' => $instrukturId,
                    'is_delete' => false,
                ]);

                foreach ($rows->skip(1) as $duplikat) {
                    $duplikat->update(['is_delete' => true]);
                }
            }

            // Peserta yang sudah mendaftar online ke kelas ini otomatis berstatus diterima.
            DB::table('pendaftaran_kelas')
                ->where('kelas_id', $kelasId)
                ->whereIn('peserta_id', $pesertaIds)
                ->where('status', 'menunggu')
                ->update([
                    'status' => 'diterima',
                    'catatan' => null,
                    'diproses_at' => now(),
                    'updated_at' => now(),
                ]);

            return $this->pesertaKelas($instrukturId, $kelasId);
        });
    }

    public function keluarkanPeserta(int $instrukturId, int $kelasId, int $pesertaId): ?bool
    {
        return DB::transaction(function () use ($instrukturId, $kelasId, $pesertaId): ?bool {
            $kelas = $this->kelasQuery($instrukturId)->lockForUpdate()->find($kelasId);
            if ($kelas === null) {
                return null;
            }

            KelasPesertaModel::query()
                ->where('kelas_id', $kelasId)
                ->where('peserta_id', $pesertaId)
                ->where('is_delete', false)
                ->update(['is_delete' => true]);

            // Pendaftaran online yang sudah diterima ikut ditandai agar status peserta tidak keliru.
            DB::table('pendaftaran_kelas')
                ->where('kelas_id', $kelasId)
                ->where('peserta_id', $pesertaId)
                ->where('status', 'diterima')
                ->update([
                    'status' => 'ditolak',
                    'catatan' => 'Dikeluarkan dari kelas oleh instruktur.',
                    'diproses_at' => now(),
                    'updated_at' => now(),
                ]);

            return true;
        });
    }

    public function rekapPeserta(int $instrukturId, string $search = ''): array
    {
        $query = DB::table('peserta as p')
            ->join('kelas_peserta as kp', 'kp.peserta_id', '=', 'p.id')
            ->join('kelas as k', 'k.id', '=', 'kp.kelas_id')
            ->leftJoin('materi as m', 'm.id', '=', 'k.materi_id')
            ->leftJoin('sesi as s', 's.id', '=', 'k.sesi_id')
            ->leftJoin('lokasi_blc as blc', 'blc.id', '=', 'k.lokasi_blc_id')
            ->leftJoin('kategori_artikel as kategori', 'kategori.id', '=', 'p.kategori_id')
            ->where('p.is_delete', false)
            ->where('kp.is_delete', false)
            ->where('k.is_delete', false)
            ->whereIn('k.instruktur_id', RekanSatuBlc::ids($instrukturId));

        $search = trim($search);
        if ($search !== '') {
            $pola = '%'.$search.'%';
            $query->where(function (QueryBuilder $inner) use ($pola): void {
                $inner->where('p.nama_lengkap', 'like', $pola)
                    ->orWhere('p.nik', 'like', $pola)
                    ->orWhere('k.nama_kelas', 'like', $pola);
            });
        }

        $rows = $query
            ->orderBy('p.nama_lengkap')
            ->orderBy('p.id')
            ->orderBy('k.nama_kelas')
            ->get([
                'p.id as peserta_id',
                'p.nik',
                'p.nama_lengkap as nama',
                'p.gender as jk',
                'p.phone',
                'p.alamat',
                'p.is_validated',
                'blc.nama_blc',
                'kategori.nama_kelompok',
                'kp.id as kelas_peserta_id',
                'k.id as kelas_id',
                'k.nama_kelas',
                'k.hari',
                'm.nama_materi',
                's.sesi',
                's.jam',
                'k.lokasi_blc_id',
            ]);

        $peserta = [];
        foreach ($rows as $row) {
            $key = (int) $row->peserta_id;
            if (! isset($peserta[$key])) {
                $peserta[$key] = [
                    'id' => $key,
                    'nik' => $row->nik,
                    'nama' => $row->nama,
                    'jk' => $row->jk,
                    'phone' => $row->phone,
                    'telepon' => $row->phone,
                    'alamat' => $row->alamat,
                    'blc' => $row->nama_blc ?? '-',
                    'kategori' => $row->nama_kelompok ?? '-',
                    'tervalidasi' => filter_var($row->is_validated, FILTER_VALIDATE_BOOLEAN),
                    'kelas' => [],
                ];
            }

            $peserta[$key]['kelas'][] = [
                'id' => (int) $row->kelas_id,
                'nama_kelas' => $row->nama_kelas,
                'materi' => $row->nama_materi ?? '-',
                'sesi' => $row->sesi === null ? null : (int) $row->sesi,
                'waktu_sesi' => $row->jam,
                'lokasi' => $row->nama_blc ?? '-',
                'lokasi_blc_id' => $row->lokasi_blc_id === null ? null : (int) $row->lokasi_blc_id,
                'hari' => preg_split('/\s+/', trim((string) $row->hari), -1, PREG_SPLIT_NO_EMPTY) ?: [],
            ];
        }

        $kehadiran = DB::table('daftar_hadir as dh')
            ->join('kelas_peserta as kp', 'kp.id', '=', 'dh.kelas_peserta_id')
            ->whereIn('kp.peserta_id', array_keys($peserta))
            ->where('kp.is_delete', false)
            ->whereIn('kp.kelas_id', function (QueryBuilder $query) use ($instrukturId): void {
                $query->select('id')
                    ->from('kelas')
                    ->whereIn('instruktur_id', RekanSatuBlc::ids($instrukturId))
                    ->where('is_delete', false);
            })
            ->select('kp.peserta_id', 'kp.kelas_id', DB::raw('COUNT(*) as total_pertemuan'), DB::raw('SUM(CASE WHEN dh.hadir = true THEN 1 ELSE 0 END) as total_hadir'))
            ->groupBy('kp.peserta_id', 'kp.kelas_id')
            ->get();

        $rekap = [];
        foreach ($kehadiran as $item) {
            $rekap[(int) $item->peserta_id.':'.(int) $item->kelas_id] = [
                'total_pertemuan' => (int) $item->total_pertemuan,
                'total_hadir' => (int) $item->total_hadir,
            ];
        }

        return array_values(array_map(function (array $item) use ($rekap): array {
            $totalPertemuan = 0;
            $totalHadir = 0;
            $item['kelas'] = array_map(function (array $kelas) use (&$totalPertemuan, &$totalHadir, $rekap): array {
                $key = $item['id'].':'.$kelas['id'];
                $hadir = $rekap[$key] ?? ['total_pertemuan' => 0, 'total_hadir' => 0];
                $totalPertemuan += $hadir['total_pertemuan'];
                $totalHadir += $hadir['total_hadir'];

                return [
                    ...$kelas,
                    'total_pertemuan' => $hadir['total_pertemuan'],
                    'total_hadir' => $hadir['total_hadir'],
                ];
            }, $item['kelas']);
            $item['total_pertemuan'] = $totalPertemuan;
            $item['total_hadir'] = $totalHadir;

            return $item;
        }, $peserta));
    }

    public function absensiKelas(int $instrukturId, int $kelasId, string $tanggal): ?array
    {
        if (! $this->kelasQuery($instrukturId)->whereKey($kelasId)->exists()) {
            return null;
        }

        $peserta = DB::table('peserta as p')
            ->join('kelas_peserta as kp', 'kp.peserta_id', '=', 'p.id')
            ->leftJoin('daftar_hadir as dh', function (QueryBuilder $join) use ($tanggal): void {
                $join->on('dh.kelas_peserta_id', '=', 'kp.id')
                    ->where('dh.tgl_hadir', $tanggal);
            })
            ->leftJoin('lokasi_blc as blc', 'blc.id', '=', 'p.lokasi_blc_id')
            ->leftJoin('kategori_artikel as kategori', 'kategori.id', '=', 'p.kategori_id')
            ->where('kp.kelas_id', $kelasId)
            ->where('kp.is_delete', false)
            ->where('p.is_delete', false)
            ->orderBy('p.nama_lengkap')
            ->orderBy('p.id')
            ->get([
                'p.id',
                'p.nik',
                'p.nama_lengkap as nama',
                'p.gender as jk',
                'p.phone',
                'p.alamat',
                'p.is_validated',
                'blc.nama_blc',
                'kategori.nama_kelompok',
                'kp.id as kelas_peserta_id',
                'dh.hadir',
            ])
            ->map(fn ($peserta) => [
                ...$this->pesertaToArray($peserta),
                'hadir' => $peserta->hadir === null ? null : filter_var($peserta->hadir, FILTER_VALIDATE_BOOLEAN),
            ])
            ->all();

        return [
            'data' => $peserta,
            'meta' => [
                'tanggal' => $tanggal,
                'sudah_dicatat' => collect($peserta)->contains(fn (array $item) => $item['hadir'] !== null),
            ],
        ];
    }

    public function simpanAbsensi(int $instrukturId, int $kelasId, string $tanggal, array $peserta): ?array
    {
        return DB::transaction(function () use ($instrukturId, $kelasId, $tanggal, $peserta): ?array {
            $kelas = $this->kelasQuery($instrukturId)->lockForUpdate()->find($kelasId);
            if ($kelas === null) {
                return null;
            }

            $pesertaIds = array_column($peserta, 'peserta_id');
            $terdaftar = DB::table('kelas_peserta')
                ->where('kelas_id', $kelasId)
                ->where('is_delete', false)
                ->whereIn('peserta_id', $pesertaIds)
                ->lockForUpdate()
                ->get(['id', 'peserta_id']);

            if ($terdaftar->pluck('peserta_id')->map(fn ($id) => (int) $id)->unique()->count() !== count($pesertaIds)) {
                throw ValidationException::withMessages([
                    'peserta' => 'Salah satu peserta tidak terdaftar di kelas ini.',
                ]);
            }

            foreach ($peserta as $item) {
                $kelasPeserta = $terdaftar->firstWhere('peserta_id', $item['peserta_id']);
                DB::table('daftar_hadir')->updateOrInsert(
                    ['kelas_peserta_id' => $kelasPeserta->id, 'tgl_hadir' => $tanggal],
                    ['hadir' => $item['hadir'], 'updated_at' => now()],
                );
            }

            return $this->absensiKelas($instrukturId, $kelasId, $tanggal);
        });
    }

    public function rekapKelas(int $instrukturId, int $kelasId): ?array
    {
        if (! $this->kelasQuery($instrukturId)->whereKey($kelasId)->exists()) {
            return null;
        }

        return DB::table('peserta as p')
            ->join('kelas_peserta as kp', 'kp.peserta_id', '=', 'p.id')
            ->leftJoin('daftar_hadir as dh', 'dh.kelas_peserta_id', '=', 'kp.id')
            ->where('kp.kelas_id', $kelasId)
            ->where('kp.is_delete', false)
            ->where('p.is_delete', false)
            ->groupBy('p.id', 'p.nama_lengkap')
            ->orderBy('p.nama_lengkap')
            ->get([
                'p.id as peserta_id',
                'p.nama_lengkap as nama',
                DB::raw('COUNT(dh.id) as total_pertemuan'),
                DB::raw('SUM(CASE WHEN dh.hadir = true THEN 1 ELSE 0 END) as hadir'),
                DB::raw('SUM(CASE WHEN dh.hadir = false THEN 1 ELSE 0 END) as tidak_hadir'),
            ])
            ->map(fn ($item) => [
                'peserta_id' => (int) $item->peserta_id,
                'nama' => $item->nama,
                'hadir' => (int) $item->hadir,
                'tidak_hadir' => (int) $item->tidak_hadir,
                'total_pertemuan' => (int) $item->total_pertemuan,
            ])
            ->all();
    }

    private function tanggalKelas(KelasModel $kelas): array
    {
        $tanggal = $kelas->tanggal_jadwal ?? [];
        if ($tanggal === [] && $kelas->tanggal !== null) {
            $tanggal = [$kelas->tanggal->toDateString()];
        }

        return array_values(array_unique(array_filter($tanggal)));
    }

    private function rentangMenit(string $jam): ?array
    {
        if (! preg_match('/(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?/', $jam, $cocok)) {
            return null;
        }

        return [
            ((int) $cocok[1] * 60) + (int) $cocok[2],
            ((int) $cocok[4] * 60) + (int) $cocok[5],
        ];
    }

    private function jamKelas(KelasModel $kelas): ?string
    {
        if ($kelas->mode_sesi === 'manual') {
            $mulai = $kelas->jam_mulai?->format('H:i');
            $selesai = $kelas->jam_selesai?->format('H:i');

            return $mulai !== null && $selesai !== null ? $mulai.'-'.$selesai : null;
        }

        return $kelas->sesi?->jam;
    }

    private function normalisasiJadwal(array $jadwal): array
    {
        if ($jadwal === []) {
            return [];
        }
        $sesi = SesiModel::query()->get(['id', 'sesi', 'jam'])->keyBy('id');
        $hasil = [];
        foreach ($jadwal as $item) {
            if (! is_array($item) || ! is_string($item['tanggal'] ?? null)) {
                continue;
            }
            $mode = ($item['mode_sesi'] ?? 'otomatis') === 'manual' ? 'manual' : 'otomatis';
            $sesiId = $mode === 'otomatis' && isset($item['sesi_id']) ? (int) $item['sesi_id'] : null;
            $mulai = substr((string) ($item['jam_mulai'] ?? ''), 0, 5);
            $selesai = substr((string) ($item['jam_selesai'] ?? ''), 0, 5);
            $waktu = $item['waktu_sesi'] ?? ($mode === 'manual'
                ? ($mulai !== '' && $selesai !== '' ? $mulai.'-'.$selesai : null)
                : $sesi->get($sesiId)?->jam);
            $hasil[] = [
                'tanggal' => Carbon::parse($item['tanggal'])->toDateString(),
                'mode_sesi' => $mode,
                'sesi_id' => $sesiId,
                'jam_mulai' => $mode === 'manual' ? $mulai : null,
                'jam_selesai' => $mode === 'manual' ? $selesai : null,
                'nomor_sesi' => $sesiId === null ? 0 : (int) ($sesi->get($sesiId)?->sesi ?? $sesiId),
                'waktu_sesi' => $waktu,
                'status' => $this->statusTanggal($item['tanggal'], $waktu),
            ];
        }
        usort($hasil, fn (array $a, array $b) => strcmp($a['tanggal'], $b['tanggal']));

        return $hasil;
    }

    private function jadwalKelas(KelasModel $kelas): array
    {
        if (is_array($kelas->jadwal_tanggal) && $kelas->jadwal_tanggal !== []) {
            return $this->normalisasiJadwal($kelas->jadwal_tanggal);
        }

        $jadwal = [];
        foreach ($this->tanggalKelas($kelas) as $tanggal) {
            $jadwal[] = [
                'tanggal' => $tanggal,
                'mode_sesi' => $kelas->mode_sesi ?? 'otomatis',
                'sesi_id' => $kelas->sesi_id,
                'jam_mulai' => $kelas->jam_mulai?->format('H:i'),
                'jam_selesai' => $kelas->jam_selesai?->format('H:i'),
                'waktu_sesi' => $this->jamKelas($kelas),
            ];
        }

        return $this->normalisasiJadwal($jadwal);
    }

    private function statusTanggal(string $tanggal, ?string $jam): ?int
    {
        $rentang = $jam === null ? null : $this->rentangMenit($jam);
        if ($rentang === null) {
            return null;
        }
        $sekarang = Carbon::now('Asia/Jakarta');
        $mulai = Carbon::createFromFormat('Y-m-d H:i', $tanggal.' '.sprintf('%02d:%02d', intdiv($rentang[0], 60), $rentang[0] % 60), 'Asia/Jakarta');
        $selesai = Carbon::createFromFormat('Y-m-d H:i', $tanggal.' '.sprintf('%02d:%02d', intdiv($rentang[1], 60), $rentang[1] % 60), 'Asia/Jakarta');
        if ($sekarang->gte($mulai) && $sekarang->lt($selesai)) {
            return 1;
        }

        return $sekarang->lt($mulai) ? 2 : 0;
    }

    private function statusJadwal(array $jadwal, int $statusTersimpan = 0): int
    {
        $akanDatang = false;
        foreach ($jadwal as $item) {
            if ($item['status'] === 1) {
                return 1;
            }
            if ($item['status'] === 2) {
                $akanDatang = true;
            }
        }

        if ($jadwal === []) {
            return $statusTersimpan;
        }

        return $akanDatang ? 2 : 0;
    }

    private function statusKelas(KelasModel $kelas): int
    {
        return $this->statusJadwal($this->jadwalKelas($kelas), (int) $kelas->status);
    }

    private function statusOtomatis(array $tanggal, ?string $jam, int $statusTersimpan = 0): int
    {
        $jadwal = array_map(fn (string $item) => [
            'tanggal' => $item,
            'mode_sesi' => 'manual',
            'jam_mulai' => null,
            'jam_selesai' => null,
            'waktu_sesi' => $jam,
        ], $tanggal);

        return $this->statusJadwal($this->normalisasiJadwal($jadwal), $statusTersimpan);
    }

    private function validasiJadwal(int $instrukturId, array $data, ?int $kelasId = null, array $excludeKelasIds = []): void
    {
        if (! array_key_exists('jadwal_tanggal', $data) && ! array_key_exists('sesi_id', $data) && ! array_key_exists('hari', $data) && ! array_key_exists('tanggal', $data) && ! array_key_exists('jam_mulai', $data)) {
            return;
        }

        TimBlcModel::query()->whereKey($instrukturId)->lockForUpdate()->first();

        $kelas = $kelasId === null ? null : $this->kelasQuery($instrukturId)->whereKey($kelasId)->first();
        if ($kelas !== null) {
            $data['hari'] ??= $kelas->hari;
            $data['tanggal_jadwal'] ??= $this->tanggalKelas($kelas);
        }
        $jadwalBaru = array_key_exists('jadwal_tanggal', $data)
            ? $this->normalisasiJadwal($data['jadwal_tanggal'])
            : ($kelas === null ? [] : $this->jadwalKelas($kelas));
        if ($jadwalBaru === []) {
            return;
        }

        $query = $this->kelasPribadiQuery((int) ($kelas?->instruktur_id ?? $instrukturId))->whereIn('status', [1, 2]);
        if ($excludeKelasIds !== []) {
            $query->whereNotIn('id', $excludeKelasIds);
        } elseif ($kelasId !== null) {
            $query->where('id', '!=', $kelasId);
        }

        $bentrok = [];
        foreach ($query->get()->load('sesi') as $kelasLama) {
            $jadwalLama = $this->jadwalKelas($kelasLama);
            $hariLama = preg_split('/\s+/', trim((string) $kelasLama->hari), -1, PREG_SPLIT_NO_EMPTY) ?: [];
            foreach ($jadwalBaru as $baru) {
                $rentangBaru = $this->rentangMenit($baru['waktu_sesi'] ?? '');
                if ($rentangBaru === null) {
                    continue;
                }
                $calon = $jadwalLama;
                if ($calon === []) {
                    $namaHari = match (Carbon::parse($baru['tanggal'])->dayOfWeekIso) {
                        1 => 'Senin',
                        2 => 'Selasa',
                        3 => 'Rabu',
                        4 => 'Kamis',
                        5 => 'Jumat',
                        6 => 'Sabtu',
                        7 => 'Minggu',
                    };
                    if (in_array($namaHari, $hariLama, true)) {
                        $calon = [[
                            'tanggal' => $baru['tanggal'],
                            'waktu_sesi' => $this->jamKelas($kelasLama),
                            'status' => 1,
                        ]];
                    }
                }
                foreach ($calon as $lama) {
                    if ($lama['status'] === 0 || $lama['tanggal'] !== $baru['tanggal']) {
                        continue;
                    }
                    $rentangLama = $this->rentangMenit($lama['waktu_sesi'] ?? '');
                    if ($rentangLama === null || $rentangBaru[0] >= $rentangLama[1] || $rentangLama[0] >= $rentangBaru[1]) {
                        continue;
                    }
                    $bentrok[] = $kelasLama->nama_kelas.' ('.$baru['tanggal'].')';
                }
            }
        }

        if ($bentrok !== []) {
            throw ValidationException::withMessages([
                'tanggal' => 'Jadwal bentrok dengan kelas aktif atau akan datang: '.implode('; ', array_unique($bentrok)).'.',
            ]);
        }
    }

    private function pesertaAktifIds(int $kelasId): array
    {
        return DB::table('kelas_peserta as kp')
            ->join('peserta as p', 'p.id', '=', 'kp.peserta_id')
            ->where('kp.kelas_id', $kelasId)
            ->where('kp.is_delete', false)
            ->where('p.is_delete', false)
            ->distinct()
            ->pluck('p.id')
            ->map(fn (mixed $id): int => (int) $id)
            ->all();
    }

    private function jumlahPesertaAktif(int $kelasId): int
    {
        return count($this->pesertaAktifIds($kelasId));
    }

    /** Kelas milik semua instruktur yang satu BLC dengan instruktur ini (data dibagi per BLC). */
    private function kelasQuery(int $instrukturId): EloquentBuilder
    {
        return KelasModel::query()
            ->whereIn('instruktur_id', RekanSatuBlc::ids($instrukturId))
            ->where('is_delete', false);
    }

    /** Kelas milik instruktur itu sendiri; dipakai untuk cek bentrok jadwal pribadi. */
    private function kelasPribadiQuery(int $instrukturId): EloquentBuilder
    {
        return KelasModel::query()
            ->where('instruktur_id', $instrukturId)
            ->where('is_delete', false);
    }

    /**
     * @return array<string, \Closure>
     */
    private function relasiPesertaAktif(): array
    {
        return [
            'kelasPeserta' => fn ($query) => $query->where('is_delete', false),
        ];
    }

    private function pesertaQuery(): QueryBuilder
    {
        return DB::table('peserta as p')
            ->leftJoin('lokasi_blc as blc', 'blc.id', '=', 'p.lokasi_blc_id')
            ->leftJoin('kategori_artikel as kategori', 'kategori.id', '=', 'p.kategori_id')
            ->select([
                'p.id',
                'p.nik',
                'p.nama_lengkap as nama',
                'p.gender as jk',
                'p.phone',
                'p.alamat',
                'p.is_validated',
                'blc.nama_blc',
                'kategori.nama_kelompok',
            ])
            ->where('p.is_delete', false);
    }

    /**
     * @return array<string, mixed>
     */
    private function pesertaToArray(object $peserta): array
    {
        return [
            'id' => (int) $peserta->id,
            'nik' => $peserta->nik,
            'nama' => $peserta->nama,
            'jk' => $peserta->jk,
            'blc' => $peserta->nama_blc ?? '-',
            'kategori' => $peserta->nama_kelompok ?? '-',
            'tervalidasi' => filter_var($peserta->is_validated, FILTER_VALIDATE_BOOLEAN),
            'telepon' => $peserta->phone,
            'phone' => $peserta->phone,
            'alamat' => $peserta->alamat,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function kelasToArray(KelasModel $kelas): array
    {
        $hari = preg_split('/\s+/', trim((string) $kelas->hari), -1, PREG_SPLIT_NO_EMPTY);
        $jumlahPeserta = $this->jumlahPesertaAktif((int) $kelas->id);
        $kapasitas = (int) ($kelas->kapasitas ?? 15);
        $tanggal = $this->tanggalKelas($kelas);
        $jam = $this->jamKelas($kelas);
        $jadwal = $this->jadwalKelas($kelas);

        return [
            'id' => (int) $kelas->id,
            'kelas_group_id' => $kelas->kelas_group_id === null ? null : (int) $kelas->kelas_group_id,
            'nama_kelas' => $kelas->nama_kelas,
            'materi' => $kelas->materi?->nama_materi ?? '-',
            'materi_id' => $kelas->materi_id,
            'instruktur' => $kelas->instruktur?->nama_lengkap ?? '-',
            'lokasi' => $kelas->lokasiBlc?->nama_blc ?? '-',
            'lokasi_blc_id' => (int) $kelas->lokasi_blc_id,
            'hari' => $hari ?: [],
            'tanggal' => $tanggal[0] ?? null,
            'tanggal_list' => $tanggal,
            'jadwal' => $jadwal,
            'mode_sesi' => $kelas->mode_sesi ?? 'otomatis',
            'jam_mulai' => $kelas->jam_mulai?->format('H:i'),
            'jam_selesai' => $kelas->jam_selesai?->format('H:i'),
            'jam' => $kelas->sesi_id === null ? 0 : (int) $kelas->sesi_id,
            'sesi_id' => $kelas->sesi_id === null ? null : (int) $kelas->sesi_id,
            'nomor_sesi' => (int) ($kelas->sesi?->sesi ?? $kelas->sesi_id),
            'waktu_sesi' => $jam,
            'jumlah_peserta' => $jumlahPeserta,
            'kapasitas' => $kapasitas,
            'sisa_kapasitas' => max(0, $kapasitas - $jumlahPeserta),
            'status' => $this->statusKelas($kelas),
        ];
    }
}
