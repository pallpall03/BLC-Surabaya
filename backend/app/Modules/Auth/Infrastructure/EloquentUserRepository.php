<?php

namespace App\Modules\Auth\Infrastructure;

use App\Models\Role;
use App\Models\User;
use App\Modules\Auth\Contracts\UserRepository;
use Illuminate\Support\Facades\DB;

/**
 * Memakai tabel `users` dan `roles` (kolom users.role_id) dari migrasi yang ada.
 */
final class EloquentUserRepository implements UserRepository
{
    public function findByLogin(string $login): ?User
    {
        $login = trim($login);

        return User::query()
            ->with('role')
            ->where(function ($query) use ($login): void {
                $query->where('nik', $login)
                    ->orWhereRaw('lower(username) = ?', [mb_strtolower($login)])
                    ->orWhereRaw('lower(email) = ?', [mb_strtolower($login)]);
            })
            ->first();
    }

    public function findByEmail(string $email): ?User
    {
        return User::query()
            ->with('role')
            ->whereRaw('lower(email) = ?', [mb_strtolower(trim($email))])
            ->first();
    }

    public function createWithRole(array $data, string $roleSlug): User
    {
        $role = Role::query()->firstOrCreate(
            ['slug' => $roleSlug],
            ['name' => Role::daftar()[$roleSlug] ?? ucfirst($roleSlug)],
        );

        return DB::transaction(function () use ($data, $role, $roleSlug): User {
            // password berupa teks biasa: di-hash otomatis oleh cast 'hashed' pada model User.
            $user = User::create([
                'name' => $data['name'],
                'nik' => $data['nik'],
                'email' => mb_strtolower(trim($data['email'])),
                'password' => $data['password'],
                'role_id' => $role->id,
            ]);

            // Peserta yang registrasi langsung masuk ke daftar peserta BLC (status menunggu),
            // lalu instruktur memvalidasi atau menolaknya.
            if ($roleSlug === Role::PESERTA) {
                $this->masukkanKeDaftarPeserta($user);
            }

            return $user->load('role');
        });
    }

    private function masukkanKeDaftarPeserta(User $user): void
    {
        // Jika instruktur sudah lebih dulu mencatat peserta dengan NIK yang sama,
        // cukup hubungkan ke akun ini supaya tidak muncul dobel di daftar.
        $sudahAda = DB::table('peserta')
            ->where('nik', $user->nik)
            ->where('is_delete', false)
            ->whereNull('user_id')
            ->orderBy('id')
            ->first();

        if ($sudahAda !== null) {
            DB::table('peserta')->where('id', $sudahAda->id)->update([
                'user_id' => $user->id,
                'updated_at' => now(),
            ]);

            return;
        }

        DB::table('peserta')->insert([
            'user_id' => $user->id,
            'nik' => $user->nik,
            'nama_lengkap' => $user->name,
            'email' => $user->email,
            'is_surabaya' => true,
            'is_delete' => false,
            'is_validated' => false,
            'status_validasi' => 'menunggu',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
