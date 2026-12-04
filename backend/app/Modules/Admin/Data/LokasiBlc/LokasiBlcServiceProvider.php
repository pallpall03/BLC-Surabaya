<?php
namespace App\Modules\Admin\Data\LokasiBlc;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Route;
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

            // POST only for superadmin
            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::post('/', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'store']);
            });

            // PUT|PATCH for superadmin + ketua_tim
            Route::middleware(['auth:api', 'role:superadmin,ketua_tim'])->group(function (): void {
                Route::put('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'update']);
                Route::patch('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'update']);
            });

            // DELETE for superadmin only
            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::delete('/{id}', [\App\Modules\Admin\Data\LokasiBlc\Http\LokasiBlcController::class, 'destroy']);
            });
        });
    }
}
