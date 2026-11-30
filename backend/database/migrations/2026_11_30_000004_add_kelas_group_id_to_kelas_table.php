<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->unsignedBigInteger('kelas_group_id')->nullable()->after('id');
            $table->index('kelas_group_id');
        });
    }

    public function down(): void
    {
        Schema::table('kelas', function (Blueprint $table): void {
            $table->dropIndex(['kelas_group_id']);
            $table->dropColumn('kelas_group_id');
        });
    }
};
