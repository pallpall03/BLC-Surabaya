<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('artikel_kategori', function (Blueprint $table) {
            $table->id();
            $table->foreignId('artikel_id')->constrained('artikel')->cascadeOnDelete();
            $table->foreignId('kategori_artikel_id')->constrained('kategori_artikel')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['artikel_id', 'kategori_artikel_id']);
        });

        // Sinkronkan data artikel lama yang sudah memiliki kategori_artikel_id ke tabel pivot.
        $existing = DB::table('artikel')
            ->whereNotNull('kategori_artikel_id')
            ->select('id', 'kategori_artikel_id')
            ->get();

        $now = now();
        foreach ($existing as $row) {
            DB::table('artikel_kategori')->insertOrIgnore([
                'artikel_id' => $row->id,
                'kategori_artikel_id' => $row->kategori_artikel_id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('artikel_kategori');
    }
};
