<?php

namespace App\Modules\Instruktur\FotoKegiatan\Infrastructure;

use App\Modules\Instruktur\DaftarHadir\Infrastructure\SesiModel;
use App\Modules\Instruktur\FotoKegiatan\Contracts\FotoKegiatanRepository;
use App\Shared\Support\PengunjungSupport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class EloquentFotoKegiatanRepository implements FotoKegiatanRepository
{
    public function opsi(): array
    {
        $opsi = PengunjungSupport::opsi();
        $opsi['sesi'] = array_map(function (array $sesi): array {
            $waktu = $this->parseWaktuSesi($sesi['jam']);

            return $sesi + [
                'waktu_mulai' => $waktu['mulai'] ?? null,
                'waktu_selesai' => $waktu['selesai'] ?? null,
            ];
        }, $opsi['sesi']);

        return [
            'blc' => $opsi['blc'],
            'sesi' => $opsi['sesi'],
        ];
    }

    public function daftar(array $filter): array
    {
        $query = $this->query();

        if (! empty($filter['mulai'])) {
            $query->whereDate('tanggal', '>=', Carbon::parse($filter['mulai'])->toDateString());
        }

        if (! empty($filter['sampai'])) {
            $query->whereDate('tanggal', '<=', Carbon::parse($filter['sampai'])->toDateString());
        }

        if (! empty($filter['lokasi_blc_id'])) {
            $query->where('lokasi_blc_id', $filter['lokasi_blc_id']);
        }

        if (! empty($filter['sesi_id'])) {
            $query->where('sesi_id', $filter['sesi_id']);
        }

        return $query->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->get()
            ->map(fn (FotoKegiatanPengunjungModel $model) => FotoKegiatanPengunjungSerializer::toArray($model))
            ->all();
    }

    public function temukan(int $id): array
    {
        return FotoKegiatanPengunjungSerializer::toArray($this->query()->findOrFail($id));
    }

    public function sudahAda(string $tanggal, int $sesiId, int $lokasiBlcId, ?int $ignoreId = null): bool
    {
        $query = FotoKegiatanPengunjungModel::query()
            ->notDeleted()
            ->where('tanggal', $tanggal)
            ->where('sesi_id', $sesiId)
            ->where('lokasi_blc_id', $lokasiBlcId);

        if ($ignoreId !== null) {
            $query->whereKeyNot($ignoreId);
        }

        return $query->exists();
    }

    public function simpan(?int $id, array $data, int $userId): array
    {
        $sumber = $data['sumber_waktu'] ?? 'tanpa_waktu';
        $data['sumber_waktu'] = $sumber;

        if ($sumber === 'sesi') {
            $sesi = SesiModel::query()->find($data['sesi_id']);
            $waktu = $this->parseWaktuSesi($sesi?->jam);

            if ($waktu === null) {
                throw ValidationException::withMessages([
                    'sesi_id' => 'Jam sesi belum diatur atau formatnya tidak dapat dibaca.',
                ]);
            }

            $data['waktu_mulai'] = $waktu['mulai'];
            $data['waktu_selesai'] = $waktu['selesai'];
        } else {
            $data['waktu_mulai'] = $sumber === 'manual' ? ($data['waktu_mulai'] ?? null) : null;
            $data['waktu_selesai'] = $sumber === 'manual' ? ($data['waktu_selesai'] ?? null) : null;
        }

        $saved = DB::transaction(function () use ($id, $data, $userId): FotoKegiatanPengunjungModel {
            if ($id !== null) {
                $model = $this->query()->findOrFail($id);
                $model->updateOrFail($data);

                return $model;
            }

            $data['created_by'] = $userId;

            return FotoKegiatanPengunjungModel::create($data);
        });

        $saved->load(['blc', 'sesi']);

        return FotoKegiatanPengunjungSerializer::toArray($saved);
    }

    public function hapus(int $id): array
    {
        $model = $this->query()->findOrFail($id);
        $foto = $model->foto ?? [];

        $model->updateOrFail(['is_delete' => true]);

        return is_array($foto) ? array_values($foto) : [];
    }

    private function parseWaktuSesi(?string $jam): ?array
    {
        if ($jam === null || ! preg_match('/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/', trim($jam), $cocok)) {
            return null;
        }

        $jamMulai = (int) $cocok[1];
        $menitMulai = (int) $cocok[2];
        $jamSelesai = (int) $cocok[3];
        $menitSelesai = (int) $cocok[4];

        if ($jamMulai > 23 || $jamSelesai > 23 || $menitMulai > 59 || $menitSelesai > 59) {
            return null;
        }

        $mulai = sprintf('%02d:%02d', $jamMulai, $menitMulai);
        $selesai = sprintf('%02d:%02d', $jamSelesai, $menitSelesai);

        return $selesai > $mulai ? ['mulai' => $mulai, 'selesai' => $selesai] : null;
    }

    private function query(): Builder
    {
        return FotoKegiatanPengunjungModel::query()
            ->notDeleted()
            ->with(['blc', 'sesi']);
    }
}
