<?php

namespace App\Modules\Participant\Pendaftaran;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class PendaftaranServiceProvider extends ServiceProvider
{
    /**
     * Dipanggil dari routes/modules.php (lihat ModuleRegistry).
     *
     * - publik    : daftar kelas yang terbuka untuk landing page (tanpa login)
     * - peserta   : daftar ke kelas, lihat status, batalkan
     * - instruktur: pendaftar online sebuah kelas, terima atau tolak
     */
    public static function routes(): void
    {
        Route::get('publik/kelas-pendaftaran', [Http\PendaftaranController::class, 'kelasTerbuka'])
            ->middleware('throttle:60,1');

        Route::middleware(['auth:api', 'role:peserta'])
            ->prefix('peserta/pendaftaran')
            ->group(function (): void {
                Route::get('/', [Http\PendaftaranController::class, 'saya']);
                Route::post('/', [Http\PendaftaranController::class, 'daftar'])->middleware('throttle:20,1');
                Route::delete('/{id}', [Http\PendaftaranController::class, 'batal'])->whereNumber('id');
            });

        Route::middleware(['auth:api', 'role:instruktur'])
            ->prefix('instruktur/daftar-hadir/kelas')
            ->group(function (): void {
                Route::get('/{id}/pendaftar', [Http\InstrukturPendaftarController::class, 'index'])->whereNumber('id');
                Route::patch('/{id}/pendaftar/{pendaftaranId}', [Http\InstrukturPendaftarController::class, 'proses'])
                    ->whereNumber('id')->whereNumber('pendaftaranId');
            });
    }
}
