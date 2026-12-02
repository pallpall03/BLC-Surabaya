<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('buku_tamu', function (Blueprint $table) {
            $table->string('nik', 16)->nullable()->after('nama');
            $table->string('kecamatan', 100)->nullable()->after('alamat');
            $table->string('kelurahan', 100)->nullable()->after('kecamatan');
        });
    }

    public function down(): void
    {
        Schema::table('buku_tamu', function (Blueprint $table) {
            $table->dropColumn(['nik', 'kecamatan', 'kelurahan']);
        });
    }
};
