<?php

namespace App\Modules\Instruktur\InstrukturProfile;

use App\Modules\Instruktur\InstrukturProfile\Contracts\InstrukturProfileRepository;
use App\Modules\Instruktur\InstrukturProfile\Infrastructure\EloquentInstrukturProfileRepository;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class InstrukturProfileServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(
            InstrukturProfileRepository::class,
            EloquentInstrukturProfileRepository::class,
        );
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/Database/Migrations');
    }

    public static function routes(): void
    {
        Route::middleware(['auth:api', 'role:instruktur'])
            ->prefix('instruktur/profil')
            ->group(function (): void {
                Route::get('/', [Http\InstrukturProfileController::class, 'current']);
                Route::patch('/', [Http\InstrukturProfileController::class, 'updateCurrent']);
            });
    }
}