<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_penugasan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tim_blc_id')->nullable()->constrained('tim_blc')->cascadeOnDelete();
            $table->foreignId('dari_lokasi_id')->nullable()->constrained('lokasi_blc')->nullOnDelete();
            $table->foreignId('ke_lokasi_id')->nullable()->constrained('lokasi_blc')->nullOnDelete();
            $table->date('tanggal');
            $table->foreignId('oleh_user_id')->constrained('users')->cascadeOnDelete();
            $table->text('alasan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_penugasan');
    }
};