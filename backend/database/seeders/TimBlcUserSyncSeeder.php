<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;

/**
 * Seeder untuk sinkronisasi TimBLC Instruktur <-> User
 * - Cari TimBLC dengan role='instruktur'
 * - Kalau belum punya user_id (belum punya akun), buat user baru
 * - Link user_id ke TimBLC
 * - Password default: Password123
 */
class TimBlcUserSyncSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn('TimBlcUserSyncSeeder: Dilewati di production.');
            return;
        }

        $instrukturRole = Role::where('slug', Role::INSTRUKTUR)->first();
        if (!$instrukturRole) {
            $this->command?->error('Role instruktur tidak ditemukan. Jalankan RoleSeeder dulu.');
            return;
        }

        // Ambil semua TimBLC instruktur
        $timBlcInstruktur = TimBlcModel::where('role', 'instruktur')
            ->where('is_delete', false)
            ->get();

        $created = 0;
        $linked = 0;
        $skipped = 0;

        foreach ($timBlcInstruktur as $tim) {
            if ($tim->user_id) {
                // Sudah punya user_id, cek apakah user-nya masih ada
                $user = User::find($tim->user_id);
                if ($user) {
                    $linked++;
                    $this->command?->info("Linked: {$tim->nama_lengkap} (TimBLC ID: {$tim->id}) -> User ID: {$user->id}");
                    continue;
                }
                // User terhapus, reset user_id
                $tim->user_id = null;
                $tim->save();
            }

            // Cari user existing berdasarkan email TimBLC
            $existingUser = User::where('email', $tim->email)->first();

            if ($existingUser) {
                // User sudah ada, link ke TimBLC
                $tim->user_id = (string) $existingUser->id;
                $tim->save();
                $linked++;
                $this->command?->info("Linked existing: {$tim->nama_lengkap} (TimBLC ID: {$tim->id}) -> User ID: {$existingUser->id}");
                continue;
            }

            // Buat user baru untuk instruktur ini
            $username = $tim->username ?: $this->generateUsername($tim->nama_lengkap);
            
            // Pastikan username unik
            $originalUsername = $username;
            $counter = 1;
            while (User::where('username', $username)->exists()) {
                $username = $originalUsername . $counter;
                $counter++;
            }

            $user = User::create([
                'role_id' => $instrukturRole->id,
                'nik' => $this->generateNik(),
                'username' => $username,
                'name' => $tim->nama_lengkap,
                'email' => $tim->email,
                'password' => Hash::make('Password123'),
                'status' => 'aktif',
                'tipe' => 'instruktur',
                'is_aktif' => true,
                'email_verified_at' => now(),
            ]);

            // Link ke TimBLC
            $tim->user_id = (string) $user->id;
            $tim->save();

            $created++;
            $this->command?->info("Created: {$tim->nama_lengkap} (TimBLC ID: {$tim->id}) -> User ID: {$user->id} | Email: {$tim->email} | Pass: Password123");
        }

        $this->command?->info("=== TimBlcUserSyncSeeder Summary ===");
        $this->command?->info("Created new users: {$created}");
        $this->command?->info("Linked existing: {$linked}");
        $this->command?->info("Skipped (already synced): {$skipped}");
    }

    private function generateUsername(string $nama): string
    {
        // Ambil inisial nama + nama belakang
        $parts = array_filter(array_map('trim', explode(' ', $nama)));
        if (count($parts) >= 2) {
            $first = strtolower($parts[0]);
            $last = strtolower(end($parts));
            return $first . '.' . $last;
        }
        return strtolower(str_replace(' ', '.', $parts[0] ?? 'instruktur'));
    }

    private function generateNik(): string
    {
        // Generate NIK unik: 3578 + timestamp 6 digit + random 2 digit
        $base = '3578' . date('ymd');
        for ($i = 10; $i <= 99; $i++) {
            $nik = $base . str_pad($i, 2, '0', STR_PAD_LEFT);
            if (!User::where('nik', $nik)->exists() && !TimBlcModel::whereRaw("CAST(user_id AS CHAR) = ?", [$nik])->exists()) {
                return $nik;
            }
        }
        return $base . '99';
    }
}