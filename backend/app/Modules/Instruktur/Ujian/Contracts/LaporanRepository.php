<?php

namespace App\Modules\Instruktur\Ujian\Contracts;

interface LaporanRepository
{
    public function ringkasan(int $instrukturId): array;

    public function hasilUjian(int $instrukturId, int $ujianId): ?array;
}
