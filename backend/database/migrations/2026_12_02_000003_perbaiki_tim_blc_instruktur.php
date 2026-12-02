<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Perbaiki akun instruktur yang kena 403 "tidak memiliki data tim BLC aktif".
     *
     * Penyebab umum: sambungan tim_blc.user_id hilang (mis. oleh versi lama migrasi
     * fix_tim_blc_user_id_foreign_key) atau akun dibuat admin tanpa baris tim_blc.
     * Perbandingan memakai cast text supaya aman baik user_id masih string maupun sudah bigint.
     * Aman dijalankan ulang (tidak membuat baris ganda).
     */
    public function up(): void
    {
        $instruktur = "FROM users u JOIN roles r ON r.id = u.role_id AND r.slug = 'instruktur'";

        // 1. Baris sudah terhubung tapi role/status hapusnya salah -> betulkan.
        DB::statement("
            UPDATE tim_blc t
            SET role = 'instruktur', is_delete = false, updated_at = now()
            FROM users u JOIN roles r ON r.id = u.role_id AND r.slug = 'instruktur'
            WHERE t.user_id::text = u.id::text AND (t.role <> 'instruktur' OR t.is_delete = true)
        ");

        // 2. Baris instruktur yang putus sambungannya -> hubungkan lewat email, lalu lewat username.
        foreach (['email', 'username'] as $kolom) {
            DB::statement("
                UPDATE tim_blc t
                SET user_id = u.id, updated_at = now()
                FROM users u JOIN roles r ON r.id = u.role_id AND r.slug = 'instruktur'
                WHERE t.user_id IS NULL AND t.is_delete = false AND t.role = 'instruktur'
                  AND t.{$kolom} IS NOT NULL AND t.{$kolom} <> ''
                  AND lower(t.{$kolom}) = lower(u.{$kolom})
                  AND NOT EXISTS (
                      SELECT 1 FROM tim_blc x
                      WHERE x.user_id::text = u.id::text AND x.role = 'instruktur' AND x.is_delete = false
                  )
                  AND t.id = (
                      SELECT min(y.id) FROM tim_blc y
                      WHERE y.user_id IS NULL AND y.is_delete = false AND y.role = 'instruktur'
                        AND lower(y.{$kolom}) = lower(u.{$kolom})
                  )
            ");
        }

        // 3. Instruktur yang masih belum punya baris sama sekali -> buat baris minimal.
        DB::statement("
            INSERT INTO tim_blc (user_id, nama_lengkap, email, role, username, is_delete, created_at, updated_at)
            SELECT u.id, COALESCE(NULLIF(u.name, ''), u.username, 'Instruktur'), u.email, 'instruktur', u.username, false, now(), now()
            {$instruktur}
            WHERE NOT EXISTS (
                SELECT 1 FROM tim_blc x
                WHERE x.user_id::text = u.id::text AND x.role = 'instruktur' AND x.is_delete = false
            )
        ");

        // Lokasi BLC baris yang dibuat otomatis tetap diisi admin di menu Tim BLC.
    }

    public function down(): void
    {
        // Perbaikan data, tidak ada yang dibatalkan.
    }
};
