<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->date('tanggal')->nullable()->after('hari');
            $table->index(['instruktur_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->dropIndex(['instruktur_id', 'tanggal']);
            $table->dropColumn('tanggal');
        });
    }
};
