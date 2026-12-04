<?php

namespace App\Modules\Admin\Data\TimBlc\Contracts;

use App\Shared\Contracts\Repository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;

/**
 * @extends Repository<TimBlc>
 */
interface TimBlcRepository extends Repository
{
    public function getByRole(string $role): array;
    public function getInstruktur(): array;
    public function getKoordinator(): array;
    public function getAktif(): array;

    // New methods for user sync
    public function createWithUser(array $data): TimBlc;
    public function updateWithUserSync(int $id, array $data): TimBlc;
    public function getInstrukturWithUserStatus(): array;

    // Cakupan ketua tim (satu BLC)
    /** Instruktur (aktif maupun nonaktif) di satu BLC. */
    public function getInstrukturByLokasi(int $lokasiBlcId): array;
    /** Apakah instruktur (tim_blc.id) masih punya kelas aktif (status 1/2). */
    public function adaKelasAktif(int $timBlcId): bool;
    public function catatRiwayat(int $timBlcId, ?int $dariLokasiId, ?int $keLokasiId, int $olehUserId, ?string $alasan = null): void;
}