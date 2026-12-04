<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pendaftaran peserta ke sebuah kelas dari landing page.
     * status: menunggu (belum divalidasi instruktur) | diterima (sudah masuk kelas_peserta)
     *         | ditolak | batal (dibatalkan peserta).
     */
    public function up(): void
    {
        if (Schema::hasTable('pendaftaran_kelas')) {
            return;
        }

        Schema::create('pendaftaran_kelas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kelas_id')->constrained('kelas')->cascadeOnDelete();
            $table->foreignId('peserta_id')->constrained('peserta')->cascadeOnDelete();
            $table->string('status', 20)->default('menunggu');
            $table->text('catatan')->nullable();
            $table->timestamp('diproses_at')->nullable();
            $table->timestamps();

            $table->unique(['kelas_id', 'peserta_id']);
            $table->index(['kelas_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pendaftaran_kelas');
    }
};
