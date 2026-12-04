<?php

namespace App\Modules\Admin\Data\TimBlc\Infrastructure;

use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\DB;

/**
 * Implementasi Repository untuk Tim BLC menggunakan Eloquent.
 */
final class EloquentTimBlcRepository implements TimBlcRepository
{
    public function all(): array
    {
        return TimBlcModel::with('lokasi')->orderBy('id', 'desc')->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function find(int $id): mixed
    {
        $model = TimBlcModel::with('lokasi')->find($id);
        return $model ? $this->toDomain($model) : null;
    }

    public function create(array $data): mixed
            {
                // Extract user-related fields if role is instruktur
                $role = $data['role'] ?? 'instruktur';
                $userId = null;
                $canLogin = false;

                if ($role === 'instruktur' && isset($data['email']) && !empty($data['email'])) {
                    // Cek apakah sudah ada user dengan email ini
                    $existingUser = User::with('role')->where('email', $data['email'])->first();

                    // Tautkan hanya ke akun berperan instruktur
                    if ($existingUser && ($existingUser->role?->slug ?? null) === 'instruktur') {
                        // Link ke user existing
                        $userId = $existingUser->id;
                        $canLogin = !is_null($existingUser->password) && $existingUser->is_aktif;
                    }
                    // ELSE: user_id tetap null, canLogin = false
                    // Admin harus klik "Set Password" di User Manager untuk buat akun
                }

                $timData = array_merge($data, [
                    'user_id' => $userId,
                ]);

                $model = TimBlcModel::create($timData);
                $domain = $this->toDomain($model->fresh('lokasi'), $canLogin);

                return $domain;
            }

    public function update(int $id, array $data): mixed
        {
            $model = TimBlcModel::findOrFail($id);

            // Update TimBlc fields
            $model->update($data);

            // Sync ke User jika ada user_id yang terlink
            if ($model->user_id) {
                $this->syncTimBlcToUser($model->user_id, $data);
            }

            return $this->toDomain($model->fresh('lokasi'));
        }

        private function syncTimBlcToUser(int $userId, array $data): void
        {
            $user = User::find($userId);
            if (!$user) return;

            // Sync fields: name, email, username, role_id
            if (isset($data['nama_lengkap'])) {
                $user->name = $data['nama_lengkap'];
            }
            if (isset($data['email'])) {
                $user->email = $data['email'];
                // Pastikan username terupdate juga
                if (!isset($data['username']) || empty($data['username'])) {
                    $user->username = strtolower(preg_replace('/[^a-z0-9_]/', '', strtok($data['email'], '@')));
                }
            }
            if (isset($data['username'])) {
                $user->username = $data['username'];
            }

            $user->save();
        }

    public function delete(int $id): void
        {
            $model = TimBlcModel::findOrFail($id);

            // Soft delete: unlink user_id, set is_delete=true
            // JANGAN hapus User terkait (data login, riwayat, dll tetap utuh)
            $model->update([
                'user_id' => null,
                'is_delete' => true,
            ]);
        }

    public function getByRole(string $role): array
    {
        return TimBlcModel::with('lokasi')->where('role', $role)->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function getInstruktur(): array
    {
        return TimBlcModel::with('lokasi')->instruktur()->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function getKoordinator(): array
    {
        return TimBlcModel::with('lokasi')->koordinator()->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function getAktif(): array
    {
        return TimBlcModel::with('lokasi')->aktif()->orderBy('id', 'desc')->get()->map(fn ($m) => $this->toDomain($m))->all();
}
    public function getInstrukturByLokasi(int $lokasiBlcId): array
    {
        return TimBlcModel::with('lokasi')
            ->where('lokasi_blc_id', $lokasiBlcId)
            ->where('role', 'instruktur')
            ->orderBy('id', 'desc')
            ->get()
            ->map(fn ($m) => $this->toDomain($m))
            ->all();
    }

    public function adaKelasAktif(int $timBlcId): bool
    {
        return DB::table('kelas')
            ->where('instruktur_id', $timBlcId)
            ->where('is_delete', false)
            ->whereIn('status', [1, 2]) // 1 = berlangsung, 2 = akan datang
            ->exists();
    }

    public function catatRiwayat(int $timBlcId, ?int $dariLokasiId, ?int $keLokasiId, int $olehUserId, ?string $alasan = null): void
    {
        DB::table('riwayat_penugasan')->insert([
            'tim_blc_id' => $timBlcId,
            'dari_lokasi_id' => $dariLokasiId,
            'ke_lokasi_id' => $keLokasiId,
            'tanggal' => now()->toDateString(),
            'oleh_user_id' => $olehUserId,
            'alasan' => $alasan,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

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
        $timBlcInstruktur = TimBlcModel::with(["lokasi", "user"])
            ->instruktur()
            ->get();

        $result = [];
        foreach ($timBlcInstruktur as $tim) {
            $user = $tim->user;
            $result[] = [
                "tim_blc" => $this->toDomain($tim),
                "user" => $user ? [
                    "id" => $user->id,
                    "name" => $user->name,
                    "email" => $user->email,
                    "username" => $user->username,
                    "role_slug" => $user->role?->slug ?? null,
                    "can_login" => !is_null($user->password),
                ] : null,
                "can_login" => !is_null($tim->user_id) && $tim->user && !is_null($tim->user->password),
            ];
        }

        return $result;
    }

    /**
         * Convert Eloquent Model ke Domain Entity
         */
        private function toDomain(TimBlcModel $model, ?bool $canLogin = null): TimBlc
            {
                $userId = $model->user_id;
                if ($canLogin === null) {
                    $canLogin = false;
                    if ($userId) {
                        $user = User::find($userId);
                        $canLogin = $user && !is_null($user->password) && $user->is_aktif;
                    }
                }

                return new TimBlc(
                id: $model->id,
                userId: $userId,
                namaLengkap: $model->nama_lengkap,
                gender: $model->gender,
                email: $model->email,
                role: $model->role ?? 'instruktur',
                avatar: $model->avatar,
                phone: $model->phone,
                lokasiBlcId: $model->lokasi_blc_id,
                namaLokasi: $model->lokasi?->nama_blc ?? $model->lokasi?->nama_lokasi ?? $model->lokasi?->nama ?? null,
                username: $model->username,
                isDelete: (bool) $model->is_delete,
                createdAt: $model->created_at?->toIso8601String(),
                updatedAt: $model->updated_at?->toIso8601String(),
                canLogin: $canLogin,
            );
        }
}