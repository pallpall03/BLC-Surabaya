<?php

namespace App\Modules\Admin\Support;

use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Helper cakupan akses untuk role-based filtering.
 * - superadmin: tanpa batas (mengembalikan null)
 * - ketua_tim: satu lokasi_blc_id (BLC miliknya sendiri)
 * - dirancang mudah diperluas jadi daftar lokasi per wilayah untuk koordinator_wilayah
 */
final class CakupanAkses
{
    /**
     * Dapatkan cakupan berdasarkan user yang login.
     * Returns null for superadmin (tanpa batas), or int lokasi_blc_id for ketua_tim.
     */
    public static function dapatkan(): ?int|bool
    {
        $user = Auth::guard('api')->user();

        if (!$user) {
            return null;
        }

        $roles = $user->roles->pluck('slug')->toArray();

        // Superadmin: tanpa batas
        if (in_array('superadmin', $roles)) {
            return null;
        }

        // Ketua tim: satu lokasi_blc_id
        if (in_array('ketua_tim', $roles)) {
            // Cari BLC milik ketua tim ini
            $timBlc = \App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel::query()
                ->where('user_id', $user->id)
                ->where('is_delete', false)
                ->first();

            if ($timBlc && $timBlc->lokasi_blc_id) {
                return (int) $timBlc->lokasi_blc_id;
            }

            // Jika ketua tim belum punya BLC terkait, return false (akan diproses sebagai 403)
            return false;
        }

        // Role lain: tidak punya akses
        return null;
    }

    /**
     * Cek apakah user superadmin.
     */
    public static function superadmin(): bool
    {
        return Auth::guard('api')->user()?->hasRole(Role::SUPERADMIN) ?? false;
    }

    /**
     * Cek apakah user ketua_tim.
     */
    public static function ketuaTim(): bool
    {
        return Auth::guard('api')->user()?->hasRole('ketua_tim') ?? false;
    }
}