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
            Route::get('/aktif', [Http\TimBlcController::class, 'aktif']);

            // Daftar lengkap (email, username, phone, is_delete) hanya untuk superadmin.
            // Harus didaftarkan SEBELUM '/{id}' supaya 'admin' tidak dianggap sebagai id.
            Route::middleware(['auth:api', 'role:superadmin'])
                ->get('/admin', [Http\TimBlcController::class, 'daftarAdmin']);

            Route::get('/{id}', [Http\TimBlcController::class, 'show']);
            Route::get('/', [Http\TimBlcController::class, 'index']); // public for ?status=aktif

            Route::middleware(['auth:api', 'role:superadmin'])->group(function (): void {
                Route::post('/', [Http\TimBlcController::class, 'store']);
                Route::put('/{id}', [Http\TimBlcController::class, 'update']);
                Route::patch('/{id}', [Http\TimBlcController::class, 'update']);
                Route::delete('/{id}', [Http\TimBlcController::class, 'destroy']);
            });
        });
    }
}