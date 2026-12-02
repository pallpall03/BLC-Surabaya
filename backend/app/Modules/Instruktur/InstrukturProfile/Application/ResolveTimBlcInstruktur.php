<?php

namespace App\Modules\Instruktur\InstrukturProfile\Application;

use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use Illuminate\Support\Facades\DB;

/**
 * Mencari baris tim_blc milik akun instruktur yang sedang login.
 *
 * Akun instruktur yang dibuat dari admin kadang belum punya baris tim_blc yang
 * terhubung (user_id), sehingga seluruh halaman instruktur menolak dengan 403.
 * Di sini baris itu diperbaiki sendiri, tanpa mengubah modul Admin:
 *  1. pakai baris instruktur aktif yang sudah terhubung ke akun ini;
 *  2. kalau tidak ada, hubungkan baris instruktur aktif dengan email yang sama
 *     yang belum punya akun;
 *  3. kalau tidak ada juga, buat baris minimal (lokasi BLC diisi admin di menu Tim BLC).
 * Baris yang sengaja dihapus admin (is_delete = true) tidak dihidupkan kembali.
 * Hanya akun ber-role instruktur yang diperbaiki.
 */
final class ResolveTimBlcInstruktur
{
    public function handle(string $userId): ?TimBlcModel
    {
        $tim = $this->cari($userId);
        if ($tim !== null) {
            return $tim;
        }

        return DB::transaction(function () use ($userId): ?TimBlcModel {
            // Kunci baris user supaya beberapa request bersamaan (halaman memanggil
            // banyak API sekaligus) tidak membuat baris tim_blc ganda.
            $user = DB::table('users')
                ->join('roles', 'roles.id', '=', 'users.role_id')
                ->where('users.id', $userId)
                ->lockForUpdate()
                ->first(['users.id', 'users.name', 'users.email', 'users.username', 'roles.slug as role_slug']);

            if ($user === null || $user->role_slug !== 'instruktur') {
                return null;
            }

            $tim = $this->cari($userId);
            if ($tim !== null) {
                return $tim;
            }

            $email = mb_strtolower(trim((string) $user->email));
            $belumTerhubung = $email === '' ? null : TimBlcModel::query()
                ->whereNull('user_id')
                ->where('role', 'instruktur')
                ->where('is_delete', false)
                ->whereRaw('lower(email) = ?', [$email])
                ->orderBy('id')
                ->first();

            if ($belumTerhubung !== null) {
                $belumTerhubung->update(['user_id' => $userId]);

                return $belumTerhubung;
            }

            return TimBlcModel::create([
                'user_id' => $userId,
                'nama_lengkap' => $user->name ?: ($user->username ?: 'Instruktur'),
                'email' => $user->email,
                'role' => 'instruktur',
                'username' => $user->username,
                'is_delete' => false,
            ]);
        });
    }

    private function cari(string $userId): ?TimBlcModel
    {
        return TimBlcModel::query()
            ->where('user_id', $userId)
            ->where('role', 'instruktur')
            ->where('is_delete', false)
            ->orderBy('id')
            ->first();
    }
}
