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
            Route::get('/', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'index']);
            Route::get('/aktif', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'aktif']);
            Route::get('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'show']);

            Route::middleware(['auth:api', 'role:superadmin', 'role:ketua_tim'])->group(function (): void {
                Route::post('/', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'store']);
                Route::put('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'update']);
                Route::patch('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'update']);
            });

            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::delete('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'destroy']);
            });
        });
    }
}
