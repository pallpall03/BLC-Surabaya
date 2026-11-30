<?php

// Script: Link TimBlc Instruktur ke Users (create user account untuk instruktur yg belum punya)
// Menjalankan: cd /c/Kuliah/Semester\ 5/BLC-Surabaya/backend && php artisan tinker --execute="App\Scripts\LinkTimBlcInstruktur::run()"

namespace App\Scripts;

use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Models\User;
use App\Models\Role;

class LinkTimBlcInstruktur
{
    public static function run(): void
    {
        echo "=== Link TimBlc Instruktur ke Users ===\n";

        // 1. Cari role instruktur
        $roleInstruktur = Role::where('slug', 'instruktur')->first();
        if (!$roleInstruktur) {
            echo "ERROR: Role 'instruktur' not found!\n";
            return;
        }
        echo "Role instruktur ID: " . $roleInstruktur->id . "\n";

        // 2. Dapatkan semua TimBlc instruktur yg user_id = NULL dan ada email
        $timBlcInstruktur = TimBlcModel::where('role', 'instruktur')
            ->whereNull('user_id')
            ->whereNotNull('email')
            ->get();

        echo "Found " . $timBlcInstruktur->count() . " TimBlc instruktur tanpa user account.\n";

        foreach ($timBlcInstruktur as $tim) {
            echo "\n--- Processing TimBlc ID {$tim->id} ---\n";
            echo "Nama: {$tim->nama_lengkap}\n";
            echo "Email: {$tim->email}\n";

            // Cek kalau user email sudah ada di users
            $existingUser = User::where('email', $tim->email)->first();

            if ($existingUser) {
                echo "User dengan email {$tim->email} sudah ada (ID: {$existingUser->id}).\n";
                // Link user_id ke existing user
                $tim->user_id = $existingUser->id;
                $tim->save();
                echo "Sudah di-link: user_id = {$tim->user_id}\n";
            } else {
                // Buat user baru
                $username = strtok($tim->email, '@'); // budi dari budi@blc.go.id

                $user = User::create([
                    'name' => $tim->nama_lengkap,
                    'email' => $tim->email,
                    'username' => $username,
                    'role_id' => $roleInstruktur->id,
                    'is_aktif' => true,
                    'password' => bcrypt('changeme123'), // placeholder hash, admin set nanti
                ]);

                echo "User baru dibuat: ID={$user->id}, username={$user->username}\n";

                // Link ke TimBlc
                $tim->user_id = $user->id;
                $tim->save();

                echo "user_id di TimBlc di-set ke: {$user->id}\n";
            }
        }

        echo "\n=== Selesai ===\n";
    }
}