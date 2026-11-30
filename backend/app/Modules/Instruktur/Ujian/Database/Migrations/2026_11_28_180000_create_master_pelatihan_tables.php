<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('kategori_materi')) {
            Schema::create('kategori_materi', function (Blueprint $table): void {
                $table->id();
                $table->string('nama')->unique();
                $table->text('deskripsi')->nullable();
                $table->unsignedInteger('urutan')->default(0);
                $table->boolean('is_aktif')->default(true);
                $table->boolean('is_delete')->default(false);
                $table->timestamps();
            });
        }

        if (Schema::hasTable('materi')) {
            Schema::table('materi', function (Blueprint $table): void {
                if (! Schema::hasColumn('materi', 'kategori_materi_id')) {
                    $table->foreignId('kategori_materi_id')
                        ->nullable()
                        ->after('nama_materi')
                        ->constrained('kategori_materi')
                        ->nullOnDelete();
                }

                if (! Schema::hasColumn('materi', 'deskripsi')) {
                    $table->text('deskripsi')->nullable()->after('nama_materi');
                }

                if (! Schema::hasColumn('materi', 'is_aktif')) {
                    $table->boolean('is_aktif')->default(true)->after('id_index');
                }
            });
        }

        if (! Schema::hasTable('materi_modul')) {
            Schema::create('materi_modul', function (Blueprint $table): void {
                $table->id();
                $table->string('materi_id', 50);
                $table->string('nama');
                $table->text('deskripsi')->nullable();
                $table->unsignedInteger('urutan')->default(0);
                $table->boolean('is_aktif')->default(true);
                $table->boolean('is_delete')->default(false);
                $table->timestamps();

                $table->foreign('materi_id')->references('id')->on('materi')->cascadeOnDelete();
                $table->index(['materi_id', 'is_delete']);
            });
        }

        if (! Schema::hasTable('materi_repository')) {
            Schema::create('materi_repository', function (Blueprint $table): void {
                $table->id();
                $table->string('materi_id', 50);
                $table->unsignedBigInteger('materi_modul_id')->nullable();
                $table->string('nama_file');
                $table->string('original_name');
                $table->string('path', 512);
                $table->string('mime')->nullable();
                $table->unsignedBigInteger('ukuran')->default(0);
                $table->unsignedBigInteger('uploaded_by')->nullable();
                $table->boolean('is_delete')->default(false);
                $table->timestamps();

                $table->foreign('materi_id')->references('id')->on('materi')->cascadeOnDelete();
                $table->foreign('materi_modul_id')->references('id')->on('materi_modul')->nullOnDelete();
                $table->index(['materi_id', 'is_delete']);
                $table->index('materi_modul_id');
                $table->index('path');
                $table->index('uploaded_by');
            });
        }

        if (! Schema::hasTable('hasil_ujian')) {
            Schema::create('hasil_ujian', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('master_ujian_id')->constrained('master_ujian')->cascadeOnDelete();
                $table->foreignId('peserta_id')->constrained('peserta')->cascadeOnDelete();
                $table->foreignId('kelas_id')->nullable()->constrained('kelas')->nullOnDelete();
                $table->json('jawaban');
                $table->integer('skor');
                $table->integer('nilai');
                $table->boolean('lulus');
                $table->unsignedBigInteger('waktu_mulai');
                $table->unsignedBigInteger('waktu_selesai');
                $table->unsignedBigInteger('durasi_detik')->nullable();
                $table->timestamps();

                $table->index(['master_ujian_id', 'peserta_id']);
                $table->index(['kelas_id', 'master_ujian_id']);
                $table->index('lulus');
            });
        }

        if (Schema::hasTable('kelas') && ! Schema::hasColumn('kelas', 'kapasitas')) {
            Schema::table('kelas', function (Blueprint $table): void {
                $table->unsignedInteger('kapasitas')->default(15)->after('status');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('materi_repository');
        Schema::dropIfExists('materi_modul');
        Schema::dropIfExists('hasil_ujian');

        if (Schema::hasTable('materi')) {
            Schema::table('materi', function (Blueprint $table): void {
                if (Schema::hasColumn('materi', 'kategori_materi_id')) {
                    if (Schema::hasForeignKey('materi', 'materi_kategori_materi_id_foreign')) {
                        $table->dropForeign(['kategori_materi_id']);
                    }

                    $table->dropColumn('kategori_materi_id');
                }

                foreach (['deskripsi', 'is_aktif'] as $column) {
                    if (Schema::hasColumn('materi', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        if (Schema::hasTable('kelas') && Schema::hasColumn('kelas', 'kapasitas')) {
            Schema::table('kelas', function (Blueprint $table): void {
                $table->dropColumn('kapasitas');
            });
        }

        Schema::dropIfExists('kategori_materi');
    }
};
