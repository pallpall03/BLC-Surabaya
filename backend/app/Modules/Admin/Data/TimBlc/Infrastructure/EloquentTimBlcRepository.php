<?php

namespace App\Modules\Admin\Data\TimBlc\Infrastructure;

use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Eloquent\Relations\BelongsTo;

final class EloquentTimBlcRepository implements TimBlcRepository
{
    use HasFactory;

    public function all(): array
    {
        return TimBlcModel::withoutGlobalScopes()->get()->toArray();
    }

    public function find(int $id): ?TimBlc
    {
        $model = TimBlcModel::find($id);
        if (!$model) return null;
        return new TimBlc(
            $model->id,
            $model->user_id,
            $model->nama_lengkap,
            $model->gender,
            $model->email,
            $model->role,
            $model->avatar,
            $model->phone,
            $model->lokasi_blc_id,
            $model->nama_lokasi,
            $model->username,
            $model->is_delete,
            $model->created_at,
            $model->updated_at,
            $model->can_login ?? false
        );
    }

    public function getByRole(string $role): array
    {
        return TimBlcModel::whereRaw('LOWER(role) = ?', [strtolower($role)])
            ->where('is_delete', false)
            ->get()
            ->toArray();
    }

    public function getInstruktur(): array
    {
        return TimBlcModel::where('role', 'instruktur')
            ->where('is_delete', false)
            ->get()
            ->toArray();
    }

    public function getKoordinator(): array
    {
        return TimBlcModel::where('role', 'koordinator')
            ->where('is_delete', false)
            ->get()
            ->toArray();
    }

    public function getAktif(): array
    {
        return TimBlcModel::where('is_delete', false)
            ->get()
            ->toArray();
    }

    // New methods for user scope filtering

    public function getByLokasiBlcId(int $lokasiBlcId): array
    {
        return TimBlcModel::where('lokasi_blc_id', $lokasiBlcId)
            ->where('is_delete', false)
            ->get()
            ->toArray();
    }

    public function getByLokasiBlcIdAktif(int $lokasiBlcId): array
    {
        return TimBlcModel::where('lokasi_blc_id', $lokasiBlcId)
            ->where('is_delete', false)
            ->where('role', 'instruktur')
            ->get()
            ->toArray();
    }

    public function findByLokasiBlcId(int $lokasiBlcId): ?TimBlc
    {
        $model = TimBlcModel::where('lokasi_blc_id', $lokasiBlcId)
            ->where('is_delete', false)
            ->first();

        if (!$model) return null;

        return new TimBlc(
            $model->id,
            $model->user_id,
            $model->nama_lengkap,
            $model->gender,
            $model->email,
            $model->role,
            $model->avatar,
            $model->phone,
            $model->lokasi_blc_id,
            $model->nama_lokasi,
            $model->username,
            $model->is_delete,
            $model->created_at,
            $model->updated_at,
            $model->can_login ?? false
        );
    }

    public function create(array $data): TimBlc
    {
        $model = TimBlcModel::create($data);
        return new TimBlc(
            $model->id,
            $model->user_id,
            $model->nama_lengkap,
            $model->gender,
            $model->email,
            $model->role,
            $model->avatar,
            $model->phone,
            $model->lokasi_blc_id,
            $model->nama_lokasi,
            $model->username,
            $model->is_delete,
            $model->created_at,
            $model->updated_at,
            $model->can_login ?? false
        );
    }

    public function update(int $id, array $data): TimBlc
    {
        $model = TimBlcModel::findOrFail($id);
        $model->update($data);
        return new TimBlc(
            $model->id,
            $model->user_id,
            $model->nama_lengkap,
            $model->gender,
            $model->email,
            $model->role,
            $model->avatar,
            $model->phone,
            $model->lokasi_blc_id,
            $model->nama_lokasi,
            $model->username,
            $model->is_delete,
            $model->created_at,
            $model->updated_at,
            $model->can_login ?? false
        );
    }

    // New methods for user sync

    public function createWithUser(array $data): TimBlc
    {
        return $this->create($data);
    }

    public function updateWithUserSync(int $id, array $data): TimBlc
    {
        return $this->update($id, $data);
    }

    public function getInstrukturWithUserStatus(): array
    {
        return $this->getInstruktur();
    }
}
