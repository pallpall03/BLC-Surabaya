<?php

namespace AppModulesAdminDataTimBlcInfrastructure;

use AppModulesAdminDataTimBlcContractsTimBlcRepository;
use AppModulesAdminDataTimBlcDomainTimBlc;
use AppModulesAdminDataTimBlcInfrastructureTimBlcModel;
use AppModelsUser;
use AppModelsRole;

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
                // Cari user existing berdasarkan email
                $existingUser = User::where('email', $data['email'])->first();

                if ($existingUser) {
                    $userId = $existingUser->id;
                } else {
                    // Buat user baru
                    $roleInstuktur = Role::where('slug', 'instruktur')->first();
                    $username = strtolower(preg_replace('/[^a-z0-9_]/', '', ($data['username'] ?? strtok($data['email'], '@'))));
                    // Pastikan username unik
                    $baseUsername = $username;
                    $counter = 1;
                    while (User::where('username', $username)->exists()) {
                        $username = $baseUsername . $counter++;
                    }

                    $existingUser = User::create([
                        'name' => $data['nama_lengkap'] ?? '',
                        'email' => $data['email'],
                        'username' => $username,
                        'role_id' => $roleInstuktur->id,
                        'is_aktif' => true,
                        'password' => bcrypt('changeme123'), // placeholder
                    ]);
                    $userId = $existingUser->id;
                }
                $canLogin = $existingUser ? true : false;
            }

            $timData = array_merge($data, [
                'user_id' => $userId,
            ]);

            $model = TimBlcModel::create($timData);
            $domain = $this->toDomain($model->fresh('lokasi'));

            // Set canLogin di domain
            $domain->canLogin = $canLogin;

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

            // Jika role berubah, update role_id
            if (isset($data['role'])) {
                $roleMap = ['instruktur' => 3, 'koordinator' => 2, 'operator' => 4];
                if (isset($roleMap[$data['role']])) {
                    $user->role_id = $roleMap[$data['role']];
                }
            }

            $user->save();
        }

    public function delete(int $id): void
    {
        TimBlcModel::findOrFail($id)->delete();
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
    private function toDomain(TimBlcModel $model): TimBlc
        {
            $userId = $model->user_id;
            $canLogin = false;
            if ($userId) {
                $user = User::find($userId);
                $canLogin = $user && !is_null($user->password) && $user->is_aktif;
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
