<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->json('tanggal_jadwal')->nullable()->after('tanggal');
            $table->string('mode_sesi', 20)->default('otomatis')->after('sesi_id');
            $table->time('jam_mulai')->nullable()->after('mode_sesi');
            $table->time('jam_selesai')->nullable()->after('jam_mulai');
        });
    }

    public function down(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->dropColumn(['tanggal_jadwal', 'mode_sesi', 'jam_mulai', 'jam_selesai']);
        });
    }
};
