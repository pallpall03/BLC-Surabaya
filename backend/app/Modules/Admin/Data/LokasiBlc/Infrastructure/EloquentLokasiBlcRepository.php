<?php

namespace App\Modules\Admin\Data\LokasiBlc\Infrastructure;

use App\Modules\Admin\Data\LokasiBlc\Contracts\LokasiBlcRepository;
use App\Modules\Admin\Data\LokasiBlc\Domain\LokasiBlc;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class EloquentLokasiBlcRepository implements LokasiBlcRepository
{
    use HasFactory;

    protected $table = 'lokasi_blc';
    protected $fillable = [
        'nama_blc',
        'alamat',
        'foto_blc',
        'foto2_blc',
        'is_delete',
        'latitude',
        'longitude',
        'area',
        'aktif',
        'jumlah_slot_computer',
        'jadwal_blc',
        'wilayah_surabaya',
    ];

    public function all(): array
    {
        return TimBlcModel::withoutGlobalScopes()->get()->toArray();
    }

    public function find(int $id): ?LokasiBlc
    {
        $model = LokasiBlcModel::find($id);
        if (!$model) return null;
        // Return domain object
        return new LokasiBlc(
            $model->id,
            $model->nama_blc,
            $model->alamat,
            $model->foto_blc,
            $model->foto2_blc,
            $model->latitude,
            $model->longitude,
            $model->area,
            $model->aktif,
            $model->jumlah_slot_computer,
            $model->jadwal_blc,
            $model->wilayah_surabaya
        );
    }

    public function getAktif(): array
    {
        return LokasiBlcModel::where('is_delete', false)->where('aktif', true)->get()->toArray();
    }

    public function getByArea(string $area): array
    {
        return LokasiBlcModel::where('wilayah_surabaya', $area)->where('is_delete', false)->get()->toArray();
    }

    public function findById(int $id): ?LokasiBlc
    {
        $model = LokasiBlcModel::find($id);
        if (!$model) return null;
        return new LokasiBlc(
            $model->id,
            $model->nama_blc,
            $model->alamat,
            $model->foto_blc,
            $model->foto2_blc,
            $model->latitude,
            $model->longitude,
            $model->area,
            $model->aktif,
            $model->jumlah_slot_computer,
            $model->jadwal_blc,
            $model->wilayah_surabaya
        );
    }

    public function create(array $data): LokasiBlc
    {
        $model = LokasiBlcModel::create($data);
        return new LokasiBlc(
            $model->id,
            $model->nama_blc,
            $model->alamat,
            $model->foto_blc,
            $model->foto2_blc,
            $model->latitude,
            $model->longitude,
            $model->area,
            $model->aktif,
            $model->jumlah_slot_computer,
            $model->jadwal_blc,
            $model->wilayah_surabaya
        );
    }

    public function update(int $id, array $data): LokasiBlc
    {
        $model = LokasiBlcModel::findOrFail($id);
        $model->update($data);
        return new LokasiBlc(
            $model->id,
            $model->nama_blc,
            $model->alamat,
            $model->foto_blc,
            $model->foto2_blc,
            $model->latitude,
            $model->longitude,
            $model->area,
            $model->aktif,
            $model->jumlah_slot_computer,
            $model->jadwal_blc,
            $model->wilayah_surabaya
        );
    }
}
