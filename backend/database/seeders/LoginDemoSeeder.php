<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/** Menyiapkan akun uji login memakai akun @blc.test yang sudah ada di database (dibuat kalau belum ada).
 * NIK akun yang sudah punya NIK (mis. hasil salinan dari tim_blc) TIDAK diubah.
 * JANGAN dijalankan di produksi: password akun-akun ini di-set menjadi Password123.
 */
class LoginDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            return;
        }

        $akun = [
            ['email' => 'admin@blc.test', 'name' => 'Super Admin', 'username' => 'admin', 'role' => Role::SUPERADMIN, 'nik' => '3578000000000001'],
            ['email' => 'koordinator@blc.test', 'name' => 'Koordinator BLC', 'username' => 'koordinator', 'role' => Role::KOORDINATOR, 'nik' => '3578000000000002'],
            ['email' => 'instruktur@blc.test', 'name' => 'Instruktur BLC', 'username' => 'instruktur', 'role' => Role::INSTRUKTUR, 'nik' => '3578000000000003'],
            ['email' => 'operator@blc.test', 'name' => 'Operator BLC', 'username' => 'operator', 'role' => Role::OPERATOR, 'nik' => '3578000000000004'],
            ['email' => 'peserta@blc.test', 'name' => 'Peserta Uji', 'username' => 'peserta', 'role' => Role::PESERTA, 'nik' => '3578000000000005'],
        ];

        foreach ($akun as $a) {
            $role = Role::firstOrCreate(['slug' => $a['role']], ['name' => Role::daftar()[$a['role']]]);

            // Cari user by email, kalau tidak ada buat baru dengan username unik
            $user = User::where('email', $a['email'])->first();
            if (!$user) {
                // Cek apakah username sudah dipakai, kalau iya tambah suffix
                $baseUsername = $a['username'];
                $username = $baseUsername;
                $counter = 1;
                while (User::where('username', $username)->exists()) {
                    $username = $baseUsername . $counter;
                    $counter++;
                }
                $user = new User();
                $user->email = $a['email'];
                $user->username = $username;
            }
            $user->name = $a['name'];
            $user->role_id = $role->id;
            $user->password = 'Password123';

            if ($user->nik === null || $user->nik === '') {
                $user->nik = $this->nikTersedia($a['nik'], $user);
            }

            $user->forceFill(['status' => 'aktif', 'is_aktif' => true, 'failed_login_attempts' => 0, 'locked_at' => null]);
            $user->save();
        }
    }

    /** NIK contoh tidak boleh bentrok dengan akun lain (mis. hasil PenggunaSeeder atau tim_blc). */
    private function nikTersedia(string $nik, User $user): string
    {
        if (! $this->nikDipakai($nik, $user)) {
            return $nik;
        }

        $prefix = substr($nik, 0, 14);

        for ($urut = 11; $urut <= 99; $urut++) {
            $kandidat = $prefix.str_pad((string) $urut, 2, '0', STR_PAD_LEFT);

            if (! $this->nikDipakai($kandidat, $user)) {
                return $kandidat;
            }
        }

        throw new RuntimeException('Tidak ada NIK demo yang kosong untuk '.$user->email.'.');
    }

    private function nikDipakai(string $nik, User $user): bool
    {
        return User::query()
            ->where('nik', $nik)
            ->when($user->exists, fn ($query) => $query->whereKeyNot($user->getKey()))
            ->exists();
    }
}