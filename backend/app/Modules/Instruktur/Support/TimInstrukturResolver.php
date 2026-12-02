<?php

namespace App\Modules\Instruktur\Support;

use App\Models\User;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;

/**
 * Satu-satunya tempat modul Instruktur mencari baris tim_blc milik akun yang login.
 *
 * Urutan pencarian:
 * 1. tim_blc.user_id = id akun (sambungan normal).
 * 2. Jika belum tersambung (user_id kosong, mis. email di tim_blc beda huruf besar/kecil
 *    atau baris dibuat sebelum akunnya ada), cocokkan lewat email atau username tanpa
 *    membedakan huruf besar/kecil, lalu isi user_id otomatis.
 *
 * Baris yang sudah tersambung ke akun lain tidak pernah diambil alih.
 */
final class TimInstrukturResolver
{
    public static function find(int|string $userId): ?TimBlcModel
    {
        // Kolom tim_blc.user_id bisa varchar (skema lama) atau bigint: bandingkan sebagai string.
        $userId = (string) $userId;

        $tim = self::urut(self::aktif()->where('user_id', $userId))->first();
        if ($tim !== null) {
            return $tim;
        }

        $user = User::query()->find($userId);
        if ($user === null) {
            return null;
        }

        $email = mb_strtolower(trim((string) $user->email));
        $username = mb_strtolower(trim((string) $user->username));
        if ($email === '' && $username === '') {
            return null;
        }

        $kandidat = self::aktif()
            ->whereNull('user_id')
            ->where(function ($q) use ($email, $username): void {
                if ($email !== '') {
                    $q->orWhereRaw('LOWER(TRIM(email)) = ?', [$email]);
                }
                if ($username !== '') {
                    $q->orWhereRaw('LOWER(TRIM(username)) = ?', [$username]);
                }
            })
            ->orderByRaw('CASE WHEN lokasi_blc_id IS NULL THEN 1 ELSE 0 END')
            ->orderBy('id')
            ->first();

        if ($kandidat === null) {
            return null;
        }

        // Update bersyarat agar dua request bersamaan tidak saling menimpa.
        $terisi = TimBlcModel::query()
            ->whereKey($kandidat->id)
            ->whereNull('user_id')
            ->update(['user_id' => $user->id]);

        if ($terisi === 0) {
            return self::urut(self::aktif()->where('user_id', $userId))->first();
        }

        return $kandidat->fresh();
    }

    public static function id(int|string $userId): ?int
    {
        $tim = self::find($userId);

        return $tim === null ? null : (int) $tim->id;
    }

    /** Baris yang sudah punya lokasi BLC didahulukan, lalu id terkecil. */
    private static function urut($query)
    {
        return $query
            ->orderByRaw('CASE WHEN lokasi_blc_id IS NULL THEN 1 ELSE 0 END')
            ->orderBy('id');
    }

    private static function aktif()
    {
        return TimBlcModel::query()
            ->whereRaw('LOWER(role) = ?', ['instruktur'])
            ->where('is_delete', false);
    }
}
