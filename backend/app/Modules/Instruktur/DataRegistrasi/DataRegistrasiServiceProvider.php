<?php

namespace App\Modules\Instruktur\DataRegistrasi;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class DataRegistrasiServiceProvider extends ServiceProvider
{
    /**
     * Dipanggil dari routes/modules.php (lihat ModuleRegistry).
     * Hanya role: instruktur. Read-only: sumber data milik Auth (register peserta)
     * dan Admin (Manajemen User + Tim BLC).
     */
    public static function routes(): void
    {
        Route::middleware(['auth:api', 'role:instruktur'])
            ->prefix('instruktur/data-registrasi')
            ->group(function (): void {
                Route::get('/peserta', [Http\DataRegistrasiController::class, 'peserta']);
                Route::get('/akun', [Http\DataRegistrasiController::class, 'akun']);
            });
    }
}