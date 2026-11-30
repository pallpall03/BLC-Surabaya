<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('foto_kegiatan_pengunjung')) {
            return;
        }

        Schema::table('foto_kegiatan_pengunjung', function (Blueprint $table): void {
            if (! Schema::hasColumn('foto_kegiatan_pengunjung', 'sumber_waktu')) {
                $table->string('sumber_waktu', 20)->default('tanpa_waktu')->after('tanggal');
            }

            if (! Schema::hasColumn('foto_kegiatan_pengunjung', 'waktu_mulai')) {
                $table->time('waktu_mulai')->nullable()->after('sumber_waktu');
            }

            if (! Schema::hasColumn('foto_kegiatan_pengunjung', 'waktu_selesai')) {
                $table->time('waktu_selesai')->nullable()->after('waktu_mulai');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('foto_kegiatan_pengunjung')) {
            return;
        }

        Schema::table('foto_kegiatan_pengunjung', function (Blueprint $table): void {
            $table->dropColumn(['sumber_waktu', 'waktu_mulai', 'waktu_selesai']);
        });
    }
};
