<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use App\Modules\Instruktur\Support\RekanSatuBlc;
use App\Modules\Instruktur\Ujian\Contracts\LaporanRepository;
use App\Modules\Koordinator\Monitoring\Infrastructure\HasilUjianModel;
use App\Modules\Koordinator\Monitoring\Infrastructure\MasterUjianModel;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

final class EloquentLaporanRepository implements LaporanRepository
{
    public function ringkasan(int $instrukturId): array
    {
        $kelasRows = DB::table('kelas')
            ->leftJoin('materi', 'materi.id', '=', 'kelas.materi_id')
            ->whereIn('kelas.instruktur_id', RekanSatuBlc::ids($instrukturId))
            ->where('kelas.is_delete', false)
            ->orderBy('materi.nama_materi')
            ->orderBy('kelas.materi_id')
            ->get([
                'kelas.id',
                'kelas.materi_id',
                'kelas.kapasitas',
                'materi.nama_materi',
            ]);

        $kelasIds = $kelasRows->pluck('id')->map(fn (mixed $id): int => (int) $id)->all();
        $pesertaIds = $this->pesertaIds($kelasIds);
        $ujian = $this->ujianQuery($instrukturId)->get();
        $ujianIds = $ujian->pluck('id')->map(fn (mixed $id): int => (int) $id)->all();
        $hasil = $this->hasilQuery($ujianIds, $instrukturId);

        $materi = [];
        foreach ($kelasRows as $kelas) {
            if ($kelas->materi_id === null) {
                continue;
            }

            $materiId = (string) $kelas->materi_id;
            if (! isset($materi[$materiId])) {
                $materi[$materiId] = [
                    'materi_id' => $materiId,
                    'nama_materi' => $kelas->nama_materi,
                    'jumlah_kelas' => 0,
                    'jumlah_peserta' => 0,
                    'kapasitas' => 0,
                    'sisa_kapasitas' => 0,
                    'jumlah_ujian' => 0,
                    'jumlah_hasil' => 0,
                    'rata_rata' => null,
                    '_kelas' => [],
                    '_kapasitas' => [],
                ];
            }

            $materi[$materiId]['jumlah_kelas']++;
            $materi[$materiId]['kapasitas'] += (int) $kelas->kapasitas;
            $materi[$materiId]['_kelas'][] = (int) $kelas->id;
            $materi[$materiId]['_kapasitas'][(int) $kelas->id] = (int) $kelas->kapasitas;
        }

        $materiRows = [];
        foreach ($materi as $item) {
            $materiKelasIds = $item['_kelas'];
            $kapasitasKelas = $item['_kapasitas'];
            unset($item['_kelas'], $item['_kapasitas']);

            $item['jumlah_peserta'] = count($this->pesertaIds($materiKelasIds));
            $item['sisa_kapasitas'] = $this->sisaKapasitas($materiKelasIds, $kapasitasKelas);

            $materiUjianIds = $this->ujianQuery($instrukturId)
                ->where('master_ujian.materi_id', $item['materi_id'])
                ->pluck('master_ujian.id')
                ->map(fn (mixed $id): int => (int) $id)
                ->all();
            $materiHasil = $this->hasilQuery($materiUjianIds, $instrukturId);
            $item['jumlah_ujian'] = count($materiUjianIds);
            $item['jumlah_hasil'] = (int) (clone $materiHasil)->count();
            $item['rata_rata'] = $this->rataRata((clone $materiHasil)->avg('nilai'));

            $materiRows[] = $item;
        }

        return [
            'ringkasan' => [
                'jumlah_materi' => count($materiRows),
                'jumlah_kelas' => count($kelasIds),
                'jumlah_peserta' => count($pesertaIds),
                'jumlah_ujian' => count($ujianIds),
                'jumlah_hasil' => (int) (clone $hasil)->count(),
                'rata_rata' => $this->rataRata((clone $hasil)->avg('nilai')),
            ],
            'materi' => $materiRows,
            'ujian' => $ujian
                ->map(fn (MasterUjianModel $item): array => $this->ujianRingkas($instrukturId, $item))
                ->all(),
        ];
    }

    public function hasilUjian(int $instrukturId, int $ujianId): ?array
    {
        $ujian = $this->ujianQuery($instrukturId)->find($ujianId);
        if ($ujian === null) {
            return null;
        }

        $hasil = DB::table('hasil_ujian as h')
            ->join('peserta as p', 'p.id', '=', 'h.peserta_id')
            ->join('kelas as k', 'k.id', '=', 'h.kelas_id')
            ->where('h.master_ujian_id', $ujian->id)
            ->where('p.is_delete', false)
            ->whereIn('k.instruktur_id', RekanSatuBlc::ids($instrukturId))
            ->where('k.is_delete', false)
            ->whereExists(function ($query): void {
                $query->selectRaw('1')
                    ->from('jadwal_ujian as j')
                    ->whereColumn('j.master_ujian_id', 'h.master_ujian_id')
                    ->whereColumn('j.kelas_id', 'h.kelas_id')
                    ->where('j.is_delete', false);
            })
            ->orderBy('p.nama_lengkap')
            ->orderBy('h.id')
            ->get([
                'h.id',
                'h.peserta_id',
                'p.nama_lengkap as nama_peserta',
                'h.kelas_id',
                'k.nama_kelas',
                'h.nilai',
                'h.lulus',
                'h.waktu_selesai',
            ])
            ->map(fn (object $row): array => [
                'id' => (int) $row->id,
                'peserta_id' => (int) $row->peserta_id,
                'nama_peserta' => $row->nama_peserta,
                'kelas_id' => (int) $row->kelas_id,
                'nama_kelas' => $row->nama_kelas,
                'nilai' => (int) $row->nilai,
                'lulus' => filter_var($row->lulus, FILTER_VALIDATE_BOOLEAN),
                'waktu_selesai' => (int) $row->waktu_selesai,
            ])
            ->all();

        return [
            'ujian' => [
                'id' => (int) $ujian->id,
                'judul' => $ujian->judul,
                'tipe' => $ujian->tipe,
                'materi_id' => $ujian->materi_id,
                'materi' => $ujian->materi?->nama_materi,
            ],
            'hasil' => $hasil,
        ];
    }

    private function ujianQuery(int $instrukturId): Builder
    {
        return MasterUjianModel::query()
            ->where('master_ujian.is_delete', false)
            ->whereHas('jadwal', fn ($query) => $query
                ->where('jadwal_ujian.is_delete', false)
                ->whereHas('kelas', fn ($kelas) => $kelas
                    ->whereIn('kelas.instruktur_id', RekanSatuBlc::ids($instrukturId))
                    ->where('kelas.is_delete', false)))
            ->with('materi:id,nama_materi')
            ->orderBy('master_ujian.judul')
            ->orderBy('master_ujian.id');
    }

    private function ujianRingkas(int $instrukturId, MasterUjianModel $ujian): array
    {
        $kelasIds = DB::table('jadwal_ujian as j')
            ->join('kelas as k', 'k.id', '=', 'j.kelas_id')
            ->where('j.master_ujian_id', $ujian->id)
            ->where('j.is_delete', false)
            ->whereIn('k.instruktur_id', RekanSatuBlc::ids($instrukturId))
            ->where('k.is_delete', false)
            ->distinct()
            ->pluck('k.id')
            ->map(fn (mixed $id): int => (int) $id)
            ->all();

        $hasil = $this->hasilQuery([(int) $ujian->id], $instrukturId);
        $jumlahHasil = (int) (clone $hasil)->count();
        $jumlahLulus = (int) (clone $hasil)->where('lulus', true)->count();

        return [
            'id' => (int) $ujian->id,
            'judul' => $ujian->judul,
            'tipe' => $ujian->tipe,
            'materi_id' => $ujian->materi_id,
            'materi' => $ujian->materi?->nama_materi,
            'jumlah_kelas' => count($kelasIds),
            'jumlah_peserta' => count($this->pesertaIds($kelasIds)),
            'jumlah_hasil' => $jumlahHasil,
            'rata_rata' => $this->rataRata((clone $hasil)->avg('nilai')),
            'jumlah_lulus' => $jumlahLulus,
            'jumlah_tidak_lulus' => $jumlahHasil - $jumlahLulus,
        ];
    }

    private function hasilQuery(array $ujianIds, int $instrukturId): Builder
    {
        return HasilUjianModel::query()
            ->whereIn('master_ujian_id', $ujianIds)
            ->whereExists(function ($query): void {
                $query->selectRaw('1')
                    ->from('jadwal_ujian as j')
                    ->whereColumn('j.master_ujian_id', 'hasil_ujian.master_ujian_id')
                    ->whereColumn('j.kelas_id', 'hasil_ujian.kelas_id')
                    ->where('j.is_delete', false);
            })
            ->whereExists(function ($query) use ($instrukturId): void {
                $query->selectRaw('1')
                    ->from('kelas as k')
                    ->whereColumn('k.id', 'hasil_ujian.kelas_id')
                    ->whereIn('k.instruktur_id', RekanSatuBlc::ids($instrukturId))
                    ->where('k.is_delete', false);
            });
    }

    private function pesertaIds(array $kelasIds): array
    {
        if ($kelasIds === []) {
            return [];
        }

        return DB::table('kelas_peserta as kp')
            ->join('peserta as p', 'p.id', '=', 'kp.peserta_id')
            ->whereIn('kp.kelas_id', $kelasIds)
            ->where('kp.is_delete', false)
            ->where('p.is_delete', false)
            ->distinct()
            ->pluck('p.id')
            ->map(fn (mixed $id): int => (int) $id)
            ->all();
    }

    private function sisaKapasitas(array $kelasIds, array $kapasitas): int
    {
        if ($kelasIds === []) {
            return 0;
        }

        $jumlahPeserta = DB::table('kelas_peserta as kp')
            ->join('peserta as p', 'p.id', '=', 'kp.peserta_id')
            ->whereIn('kp.kelas_id', $kelasIds)
            ->where('kp.is_delete', false)
            ->where('p.is_delete', false)
            ->groupBy('kp.kelas_id')
            ->selectRaw('kp.kelas_id, COUNT(DISTINCT p.id) as jumlah')
            ->pluck('jumlah', 'kelas_id');

        $sisa = 0;
        foreach ($kapasitas as $kelasId => $kapasitasKelas) {
            $sisa += max(0, $kapasitasKelas - (int) ($jumlahPeserta[$kelasId] ?? 0));
        }

        return $sisa;
    }

    private function rataRata(mixed $nilai): ?float
    {
        return $nilai === null ? null : round((float) $nilai, 2);
    }
}
