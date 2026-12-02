<?php

namespace App\Modules\Admin\System\Pengguna\Infrastructure;

use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Admin\System\Pengguna\Contracts\PenggunaRepository;
use App\Modules\Admin\System\Pengguna\Domain\Pengguna;
use App\Modules\Admin\System\Pengguna\Infrastructure\PenggunaModel;
use Illuminate\Support\Facades\Hash;

/**
 * Implementasi Repository untuk Pengguna menggunakan Eloquent (tabel users).
 */
final class EloquentPenggunaRepository implements PenggunaRepository
{
    public function __construct(
        private readonly TimBlcRepository $timBlcRepository
    ) {}

    public function all(): array
    {
        return PenggunaModel::with('role')->latest()->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function find(int $id): mixed
    {
        $model = PenggunaModel::with('role')->find($id);
        return $model ? $this->toDomain($model) : null;
    }

    public function create(array $data): mixed
    {
        // Cek apakah role adalah instruktur (dari role_id atau tipe)
        $isInstruktur = false;
        if (isset($data['role_id'])) {
            $role = Role::find($data['role_id']);
            if ($role && $role->slug === 'instruktur') {
                $isInstruktur = true;
            }
        } elseif (isset($data['tipe']) && $data['tipe'] === 'instruktur') {
            $isInstruktur = true;
        }

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
            $data['plain_password'] = $data['password'];
        }
        if (!isset($data['username']) && isset($data['email'])) {
            $data['username'] = $data['email'];
        }
        if (!isset($data['name']) && isset($data['nama_lengkap'])) {
            $data['name'] = $data['nama_lengkap'];
        }
        if (!isset($data['tipe']) && isset($data['role_id'])) {
            $role = Role::find($data['role_id']);
            if ($role) {
                $data['tipe'] = $role->slug;
                if ($role->slug === 'instruktur') {
                    $isInstruktur = true;
                }
            }
        }
        if (!isset($data['status'])) {
            $data['status'] = 'aktif';
        }
        if (!isset($data['is_aktif'])) {
            $data['is_aktif'] = true;
        }

        $model = PenggunaModel::create($data);

        // Auto-create TimBlc minimal jika role = instruktur
        if ($isInstruktur && !empty($data['email'])) {
            // Tautkan ke Tim BLC yang sudah ada (berdasarkan email) agar tidak terjadi duplikat
            $existing = TimBlcModel::whereNull('user_id')
                ->where('email', $data['email'])
                ->first();

            if ($existing) {
                $existing->update([
                    'user_id' => $model->id,
                    'is_delete' => false,
                    'username' => $existing->username ?: ($data['username'] ?? null),
                ]);
            } elseif (!TimBlcModel::where('user_id', $model->id)->exists()) {
                $this->timBlcRepository->create([
                    'nama_lengkap' => $data['name'] ?? $data['nama_lengkap'] ?? '',
                    'email' => $data['email'],
                    'role' => 'instruktur',
                    'username' => $data['username'] ?? null,
                    'is_delete' => false,
                ]);
            }
        }

        return $this->toDomain($model->fresh()->load('role'));
    }

    public function update(int $id, array $data): mixed
    {
        $model = PenggunaModel::findOrFail($id);
        
        // Ambil role lama sebelum update
        $oldRoleSlug = $model->role?->slug;
        $oldEmail = $model->email;

        if (isset($data['password']) && $data['password']) {
            $data['password'] = Hash::make($data['password']);
            $data['plain_password'] = $data['password'];
        } else {
            unset($data['password'], $data['plain_password']);
        }
        if (isset($data['nama_lengkap'])) {
            $data['name'] = $data['nama_lengkap'];
            unset($data['nama_lengkap']);
        }
        if (isset($data['role_id'])) {
            $role = Role::find($data['role_id']);
            if ($role) {
                $data['tipe'] = $role->slug;
            }
        }
        $model->update($data);

        // Ambil role baru setelah update
        $newRoleSlug = $model->fresh()->role?->slug;

        // Sinkronisasi dua arah: Users -> TimBLC
        $timBlc = TimBlcModel::where('user_id', $id)->first()
            ?? TimBlcModel::whereNull('user_id')
                ->whereIn('email', array_values(array_filter([$oldEmail, $model->email])))
                ->first();

        // Tim BLC dibuat lebih dulu (belum tertaut): tautkan sekarang agar sinkronisasi jalan
        if ($timBlc && $timBlc->user_id === null && $newRoleSlug === 'instruktur') {
            $timBlc->update(['user_id' => $id]);
        }
        
        // Kasus 1: Role berubah DARI instruktur KE role lain -> unlink & soft delete
        if ($oldRoleSlug === 'instruktur' && $newRoleSlug !== 'instruktur') {
            if ($timBlc) {
                $timBlc->update([
                    'user_id' => null,
                    'is_delete' => true,
                ]);
            }
        }
        // Kasus 2: Role berubah KE instruktur DARI role lain -> create/restore TimBlc
        elseif ($oldRoleSlug !== 'instruktur' && $newRoleSlug === 'instruktur') {
            if ($timBlc) {
                // Restore existing soft-deleted TimBlc
                $timBlc->update([
                    'user_id' => $id,
                    'is_delete' => false,
                    'nama_lengkap' => $model->name,
                    'email' => $model->email,
                    'username' => $model->username,
                ]);
            } else {
                // Create new TimBlc
                $this->timBlcRepository->create([
                    'user_id' => $id,
                    'nama_lengkap' => $model->name,
                    'email' => $model->email,
                    'role' => 'instruktur',
                    'username' => $model->username,
                    'is_delete' => false,
                ]);
            }
        }
        // Kasus 3: Masih instruktur -> sync field biasa
        elseif ($newRoleSlug === 'instruktur' && $timBlc) {
            $timBlcUpdates = [];
            if (array_key_exists('name', $data)) {
                $timBlcUpdates['nama_lengkap'] = $model->name;
            }
            if (array_key_exists('email', $data)) {
                $timBlcUpdates['email'] = $model->email;
            }
            if (array_key_exists('username', $data)) {
                $timBlcUpdates['username'] = $model->username;
            }
            if (!empty($timBlcUpdates)) {
                $timBlc->update($timBlcUpdates);
            }
        }

        return $this->toDomain($model->fresh()->load('role'));
    }

    public function delete(int $id): void
    {
        $model = PenggunaModel::findOrFail($id);

        // Soft delete: nonaktifkan user, JANGAN hapus TimBlc terkait
        // TimBlc tetap ada dengan user_id yang terlink (bisa difilter "akun nonaktif" di UI)
        $model->update([
            'is_aktif' => false,
        ]);
    }

    public function getAktif(): array
    {
        return PenggunaModel::aktif()->with('role')->latest()->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function getByEmail(string $email): ?Pengguna
    {
        $model = PenggunaModel::with('role')->where('email', $email)->first();
        return $model ? $this->toDomain($model) : null;
    }

    public function getByRole(string $roleSlug): array
    {
        return PenggunaModel::byRole($roleSlug)->with('role')->latest()->get()->map(fn ($m) => $this->toDomain($m))->all();
    }

    public function createWithRole(array $data, string $roleSlug): Pengguna
    {
        $role = Role::where('slug', $roleSlug)->first();
        if (!$role) {
            throw new \InvalidArgumentException("Role '{$roleSlug}' tidak ditemukan");
        }

        $user = PenggunaModel::create([
            'role_id' => $role->id,
            'username' => $data['email'] ?? $data['username'],
            'password' => Hash::make($data['password']),
            'plain_password' => $data['password'],
            'name' => $data['name'] ?? $data['nama_lengkap'] ?? null,
            'email' => $data['email'],
            'status' => 'aktif',
            'tipe' => $roleSlug,
            'is_aktif' => true,
        ]);

        return $this->toDomain($user->fresh()->load('role'));
    }

    /**
     * Convert Eloquent Model ke Domain Entity
     */
    private function toDomain(PenggunaModel $model): Pengguna
    {
        return new Pengguna(
            id: $model->id,
            levelPenggunaId: $model->role_id,
            levelSlug: $model->role?->slug,
            levelNama: $model->role?->name,
            namaLengkap: $model->name,
            email: $model->email,
            username: $model->username,
            telepon: null,
            alamat: null,
            fotoProfil: null,
            isAktif: $model->is_aktif,
            emailVerifiedAt: $model->email_verified_at?->toIso8601String(),
            createdAt: $model->created_at?->toIso8601String(),
            updatedAt: $model->updated_at?->toIso8601String(),
        );
    }
}