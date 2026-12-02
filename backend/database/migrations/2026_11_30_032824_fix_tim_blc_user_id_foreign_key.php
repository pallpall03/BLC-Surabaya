<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ubah tim_blc.user_id dari string menjadi foreignId ke users.
     *
     * Versi sebelumnya menghapus kolom lama lalu membuat kolom kosong, sehingga SEMUA
     * sambungan akun instruktur ke tim_blc hilang setelah `php artisan migrate`
     * (instruktur lalu kena 403 "tidak memiliki data tim BLC aktif").
     * Versi ini menyalin dulu nilai user_id yang valid ke kolom baru sebelum kolom lama dibuang.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('tim_blc', 'user_id')) {
            Schema::table('tim_blc', function (Blueprint $table) {
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            });

            return;
        }

        $tipe = DB::selectOne(
            "SELECT data_type FROM information_schema.columns WHERE table_name = 'tim_blc' AND column_name = 'user_id'"
        );

        if ($tipe !== null && $tipe->data_type === 'bigint') {
            return;
        }

        Schema::table('tim_blc', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id_baru')->nullable();
        });

        $idUser = DB::table('users')->pluck('id')->flip();

        DB::table('tim_blc')->whereNotNull('user_id')->orderBy('id')->each(function ($baris) use ($idUser): void {
            $nilai = trim((string) $baris->user_id);
            if ($nilai !== '' && ctype_digit($nilai) && $idUser->has((int) $nilai)) {
                DB::table('tim_blc')->where('id', $baris->id)->update(['user_id_baru' => (int) $nilai]);
            }
        });

        Schema::table('tim_blc', function (Blueprint $table) {
            $table->dropColumn('user_id');
        });

        Schema::table('tim_blc', function (Blueprint $table) {
            $table->renameColumn('user_id_baru', 'user_id');
        });

        Schema::table('tim_blc', function (Blueprint $table) {
            $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('tim_blc', function (Blueprint $table) {
            if (Schema::hasColumn('tim_blc', 'user_id')) {
                $table->dropConstrainedForeignId('user_id');
            }
        });

        Schema::table('tim_blc', function (Blueprint $table) {
            $table->string('user_id')->nullable();
        });
    }
};
