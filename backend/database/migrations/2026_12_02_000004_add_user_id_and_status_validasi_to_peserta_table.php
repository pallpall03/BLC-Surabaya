<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Peserta yang registrasi langsung masuk ke daftar peserta BLC:
     * - peserta.user_id        : menautkan baris peserta ke akun (users) yang mendaftar.
     * - peserta.status_validasi : menunggu | valid | ditolak (is_validated tetap dipakai, true hanya untuk 'valid').
     *
     * Aman dijalankan ulang dan aman jika SQL-nya sudah pernah dijalankan manual (IF NOT EXISTS).
     */
    public function up(): void
    {
        DB::statement('
            ALTER TABLE peserta
                ADD COLUMN IF NOT EXISTS user_id bigint NULL REFERENCES users(id) ON DELETE SET NULL
        ');

        DB::statement("
            ALTER TABLE peserta
                ADD COLUMN IF NOT EXISTS status_validasi varchar(20) NOT NULL DEFAULT 'menunggu'
        ");

        // Satu akun hanya boleh terhubung ke satu baris peserta.
        DB::statement('
            CREATE UNIQUE INDEX IF NOT EXISTS peserta_user_id_unique
                ON peserta (user_id) WHERE user_id IS NOT NULL
        ');

        // Data lama: yang sudah tervalidasi tetap 'valid', sisanya 'menunggu'.
        DB::statement("UPDATE peserta SET status_validasi = 'valid' WHERE is_validated = true AND status_validasi <> 'valid'");
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS peserta_user_id_unique');
        DB::statement('ALTER TABLE peserta DROP COLUMN IF EXISTS status_validasi');
        DB::statement('ALTER TABLE peserta DROP COLUMN IF EXISTS user_id');
    }
};
