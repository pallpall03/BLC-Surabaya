<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('riwayat_penugasan', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('tim_blc_id')->nullable();
            $table->unsignedInteger('dari_lokasi_id')->nullable();
            $table->unsignedInteger('ke_lokasi_id')->nullable();
            $table->date('tanggal');
            $table->text('alasan')->nullable();
            $table->unsignedInteger('oleh_user_id');
            $table->timestamps();

            // Foreign keys
            $table->foreign('tim_blc_id')->references('id')->on('tim_blc')->onDelete('cascade');
            $table->foreign('dari_lokasi_id')->references('id')->on('lokasi_blc')->onDelete('set null');
            $table->foreign('ke_lokasi_id')->references('id')->on('lokasi_blc')->onDelete('set null');
            $table->foreign('oleh_user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_penugasan');
    }
};
