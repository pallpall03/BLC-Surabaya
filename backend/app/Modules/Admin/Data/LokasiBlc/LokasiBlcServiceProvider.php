<?php

namespace App\Modules\Admin\Data\LokasiBlc;

use App\Modules\Admin\Data\LokasiBlc\Contracts\LokasiBlcRepository;
use App\Modules\Admin\Data\LokasiBlc\Infrastructure\EloquentLokasiBlcRepository;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class LokasiBlcServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(LokasiBlcRepository::class, EloquentLokasiBlcRepository::class);
    }

    public static function routes(): void
    {
        Route::prefix('lokasi-blc')->group(function (): void {
            Route::get('/', [Http\LokasiBlcController::class, 'index']);
            Route::get('/aktif', [Http\LokasiBlcController::class, 'aktif']);
            Route::get('/{id}', [Http\LokasiBlcController::class, 'show']);

            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::post('/', [Http\LokasiBlcController::class, 'store']);
                Route::delete('/{id}', [Http\LokasiBlcController::class, 'destroy']);
            });

            // Ketua tim hanya boleh mengubah (data operasional BLC miliknya; dibatasi di controller).
            Route::middleware(['auth:api', 'role:superadmin,ketua_tim'])->group(function (): void {
                Route::put('/{id}', [Http\LokasiBlcController::class, 'update']);
                Route::patch('/{id}', [Http\LokasiBlcController::class, 'update']);
            });
        });
    }
}