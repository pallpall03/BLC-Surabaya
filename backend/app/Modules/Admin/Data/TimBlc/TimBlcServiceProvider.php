<?php

namespace App\Modules\Admin\Data\TimBlc;

use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Infrastructure\EloquentTimBlcRepository;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class TimBlcServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(TimBlcRepository::class, EloquentTimBlcRepository::class);
    }

    public static function routes(): void
    {
        Route::prefix('tim-blc')->group(function (): void {
            Route::get('/aktif', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'aktif']);

            // Daftar lengkap (email, username, phone, is_delete) hanya untuk superadmin.
            // Harus didaftarkan SEBELUM '/{id}' supaya 'admin' tidak dianggap sebagai id.
            Route::middleware(['auth:api', 'role:superadmin', 'role:ketua_tim'])
                ->get('/admin', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'daftarAdmin']);

            // NEW: Endpoint cakupan untuk ketua_tim - ambil BLC milik dirinya sendiri
            Route::middleware(['auth:api', 'role:superadmin', 'role:ketua_tim'])
                ->get('/cakupan', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'cakupan']);

            Route::get('/{id}', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'show']);
            Route::get('/', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'index']); // public for ?status=aktif

            Route::middleware(['auth:api', 'role:superadmin', 'role:ketua_tim'])->group(function (): void {
                Route::post('/', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'store']);
                Route::put('/{id}', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'update']);
                Route::patch('/{id}', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'update']);
            });

            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::delete('/{id}', [\App\Modules\Admin\Data\TimBlc\Http\TimBlcController::class, 'destroy']);
            });
        });
    }
}
