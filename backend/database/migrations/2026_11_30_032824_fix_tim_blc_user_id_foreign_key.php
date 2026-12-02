<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Drop existing string column if exists
        if (Schema::hasColumn('tim_blc', 'user_id')) {
            // Check current column type
            $columnType = DB::select("SELECT data_type FROM information_schema.columns WHERE table_name = 'tim_blc' AND column_name = 'user_id'");

            if (!empty($columnType) && $columnType[0]->data_type !== 'bigint') {
                Schema::table('tim_blc', function (Blueprint $table) {
                    $table->dropColumn('user_id');
                });
            }
        }

        // 2. Add proper foreignId column
        Schema::table('tim_blc', function (Blueprint $table) {
            if (!Schema::hasColumn('tim_blc', 'user_id')) {
                $table->foreignId('user_id')
                      ->nullable()
                      ->constrained('users')
                      ->nullOnDelete()
                      ->after('username');
            }
        });
    }

    public function down(): void
    {
        Schema::table('tim_blc', function (Blueprint $table) {
            if (Schema::hasColumn('tim_blc', 'user_id')) {
                $table->dropConstrainedForeignId('user_id');
            }
        });

        // Restore as string (original state)
        Schema::table('tim_blc', function (Blueprint $table) {
            $table->string('user_id')->nullable()->after('username');
        });
    }
};
