<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('instruktur_profiles')) {
            return;
        }

        Schema::create('instruktur_profiles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengguna_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('kantor_ku_user_id')->nullable()->unique();
            $table->foreignId('lokasi_blc_id')->constrained('lokasi_blc')->restrictOnDelete();
            $table->string('nip', 16)->nullable()->unique();
            $table->string('bidang_keahlian')->nullable();
            $table->text('riwayat_pendidikan')->nullable();
            $table->text('riwayat_pelatihan')->nullable();
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();
            $table->index('lokasi_blc_id');
        });

        $timInstruktur = DB::table('tim_blc')
            ->where('role', 'instruktur')
            ->where('is_delete', false)
            ->whereNotNull('user_id')
            ->orderBy('id')
            ->get();

        foreach ($timInstruktur as $tim) {
            $pengguna = DB::table('users')->where('id', $tim->user_id)->first();
            $lokasi = DB::table('lokasi_blc')
                ->where('id', $tim->lokasi_blc_id)
                ->where('aktif', true)
                ->where('is_delete', false)
                ->first();

            if ($pengguna === null || $lokasi === null) {
                continue;
            }

            DB::table('instruktur_profiles')->insertOrIgnore([
                'pengguna_id' => $pengguna->id,
                'kantor_ku_user_id' => $tim->username ?: $pengguna->username,
                'lokasi_blc_id' => $lokasi->id,
                'nip' => $pengguna->nik,
                'is_aktif' => (bool) ($pengguna->is_aktif ?? true),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('instruktur_profiles');
    }
};
