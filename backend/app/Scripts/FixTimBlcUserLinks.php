<?php

// Script: Fix all TimBlc user_id links by email matching
// Run: cd /c/Kuliah/Semester\ 5/BLC-Surabaya/backend && php -r "require 'vendor/autoload.php'; \$app = require_once 'bootstrap/app.php'; \$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap(); require 'app/Scripts/FixTimBlcUserLinks.php'; \App\Scripts\FixTimBlcUserLinks::run();"

namespace App\Scripts;

use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;

class FixTimBlcUserLinks
{
    public static function run(): void
    {
        echo "=== Fix TimBlc user_id links by email ===\n";

        $roleInstruktur = Role::where('slug', 'instruktur')->first();
        $roleKoordinator = Role::where('slug', 'koordinator')->first();
        $roleOperator = Role::where('slug', 'operator')->first();

        // 1. Get all TimBlc records
        $allTimBlc = TimBlcModel::select('id', 'nama_lengkap', 'email', 'role', 'lokasi_blc_id', 'user_id', 'username')->get();
        echo "Total TimBlc records: " . $allTimBlc->count() . "\n";

        foreach ($allTimBlc as $tim) {
            echo "\n--- TimBlc ID {$tim->id}: {$tim->nama_lengkap} ({$tim->role}) ---\n";
            echo "Email: {$tim->email}\n";
            echo "Current user_id: " . ($tim->user_id ?? 'NULL') . "\n";

            if (!$tim->email) {
                echo "SKIP: No email\n";
                continue;
            }

            // 2. Find user by email
            $existingUser = User::where('email', $tim->email)->first();

            if ($existingUser) {
                echo "Found user by email: ID={$existingUser->id}\n";
                $tim->user_id = $existingUser->id;
                $tim->save();
                echo "Linked existing user.\n";
            } else {
                echo "No user found with email {$tim->email}\n";

                // 3. Create user for instructors (and optionally koordinator/operator)
                $shouldCreateUser = in_array($tim->role, ['instruktur', 'koordinator', 'operator']);

                if ($shouldCreateUser) {
                    $roleMap = [
                        'instruktur' => $roleInstruktur,
                        'koordinator' => $roleKoordinator,
                        'operator' => $roleOperator,
                    ];

                    $role = $roleMap[$tim->role] ?? $roleInstruktur;
                    if (!$role) {
                        echo "WARNING: Role {$tim->role} not found, using instruktur\n";
                        $role = $roleInstruktur;
                    }

                    // Use TimBlc username, fallback to email prefix
                    $username = $tim->username ?: strtok($tim->email, '@');
                    $username = strtolower(preg_replace('/[^a-z0-9_]/', '', $username));

                    // Ensure unique username
                    $baseUsername = $username;
                    $counter = 1;
                    while (User::where('username', $username)->exists()) {
                        $username = $baseUsername . $counter++;
                    }

                    $user = User::create([
                        'name' => $tim->nama_lengkap,
                        'email' => $tim->email,
                        'username' => $username,
                        'role_id' => $role->id,
                        'is_aktif' => true,
                        'password' => Hash::make('changeme123'), // placeholder
                    ]);

                    echo "Created new user: ID={$user->id}, username={$user->username}, role={$role->slug}\n";

                    $tim->user_id = $user->id;
                    $tim->save();
                    echo "Linked new user.\n";
                } else {
                    echo "Role {$tim->role} doesn't need user account. Skipping.\n";
                }
            }
        }

        echo "\n=== Verification ===\n";
        $verify = TimBlcModel::all(['id', 'nama_lengkap', 'email', 'role', 'user_id', 'username'])->toArray();
        foreach ($verify as $v) {
            $linked = $v['user_id'] ? "User ID: {$v['user_id']}" : 'NO LINK';
            echo "ID {$v['id']}: {$v['nama_lengkap']} ({$v['role']}) - {$linked}\n";
        }

        echo "\n=== Done ===\n";
    }
}