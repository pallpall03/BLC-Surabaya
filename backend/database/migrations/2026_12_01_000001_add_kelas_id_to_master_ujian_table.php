<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('master_ujian', function (Blueprint $table) {
            $table->foreignId('kelas_id')->nullable()->after('materi_id')
                ->constrained('kelas')->nullOnDelete();
            $table->index(['kelas_id', 'is_delete']);
        });
    }

    public function down(): void
    {
        Schema::table('master_ujian', function (Blueprint $table) {
            $table->dropIndex(['kelas_id', 'is_delete']);
            $table->dropConstrainedForeignId('kelas_id');
        });
    }
};