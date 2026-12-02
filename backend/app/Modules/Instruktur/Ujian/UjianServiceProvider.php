<?php

namespace App\Modules\Instruktur\Ujian;

use App\Modules\Instruktur\Ujian\Contracts\LaporanRepository;
use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Contracts\UjianRepository;
use App\Modules\Instruktur\Ujian\Infrastructure\EloquentLaporanRepository;
use App\Modules\Instruktur\Ujian\Infrastructure\EloquentMasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Infrastructure\EloquentUjianRepository;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class UjianServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(UjianRepository::class, EloquentUjianRepository::class);
        $this->app->bind(MasterPelatihanRepository::class, EloquentMasterPelatihanRepository::class);
        $this->app->bind(LaporanRepository::class, EloquentLaporanRepository::class);
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/Database/Migrations');
    }

    /**
     * Dipanggil dari routes/modules.php (lihat ModuleRegistry).
     * Hanya role: instruktur.
     */
    public static function routes(): void
    {
        Route::middleware(['auth:api', 'role:instruktur'])
            ->prefix('instruktur/ujian')
            ->group(function (): void {
                Route::get('/', [Http\UjianController::class, 'index']);
                Route::get('/opsi', [Http\UjianController::class, 'opsi']);
                Route::post('/', [Http\UjianController::class, 'store']);
                Route::post('/jadwal', [Http\UjianController::class, 'storeJadwal']);
                Route::match(['put', 'patch'], '/jadwal/{id}', [Http\UjianController::class, 'updateJadwal'])->whereNumber('id');
                Route::delete('/jadwal/{id}', [Http\UjianController::class, 'destroyJadwal'])->whereNumber('id');
                Route::get('/{id}', [Http\UjianController::class, 'show'])->whereNumber('id');
                Route::match(['put', 'patch'], '/{id}', [Http\UjianController::class, 'update'])->whereNumber('id');
                Route::delete('/{id}', [Http\UjianController::class, 'destroy'])->whereNumber('id');
            });

        Route::middleware(['auth:api', 'role:instruktur'])
            ->prefix('instruktur/master-pelatihan')
            ->group(function (): void {
                Route::get('/kategori', [Http\KategoriMateriController::class, 'index']);
                Route::post('/kategori', [Http\KategoriMateriController::class, 'store']);
                Route::match(['put', 'patch'], '/kategori/{id}', [Http\KategoriMateriController::class, 'update'])->whereNumber('id');
                Route::delete('/kategori/{id}', [Http\KategoriMateriController::class, 'destroy'])->whereNumber('id');

                Route::get('/materi', [Http\MateriController::class, 'index']);
                Route::post('/materi', [Http\MateriController::class, 'store']);
                Route::get('/materi/{id}', [Http\MateriController::class, 'show'])->where('id', '.{1,50}');
                Route::match(['put', 'patch'], '/materi/{id}', [Http\MateriController::class, 'update'])->where('id', '.{1,50}');
                Route::delete('/materi/{id}', [Http\MateriController::class, 'destroy'])->where('id', '.{1,50}');

                Route::post('/materi/{id}/modul', [Http\MateriController::class, 'storeModul'])->where('id', '.{1,50}');
                Route::match(['put', 'patch'], '/modul/{id}', [Http\MateriController::class, 'updateModul'])->whereNumber('id');
                Route::delete('/modul/{id}', [Http\MateriController::class, 'destroyModul'])->whereNumber('id');

                Route::get('/repository', [Http\RepositoryController::class, 'index']);
                Route::post('/repository', [Http\RepositoryController::class, 'store']);
                Route::get('/repository/{id}/unduh', [Http\RepositoryController::class, 'download'])->whereNumber('id');
                Route::get('/repository/{id}/lihat', [Http\RepositoryController::class, 'lihat'])->whereNumber('id');
                Route::delete('/repository/{id}', [Http\RepositoryController::class, 'destroy'])->whereNumber('id');

                Route::get('/laporan', [Http\LaporanController::class, 'index']);
                Route::get('/laporan/ujian/{id}', [Http\LaporanController::class, 'show'])->whereNumber('id');
            });
    }
}
