<?php

namespace App\Modules\Admin\Data\TimBlc\Contracts;

use App\Shared\Contracts\Repository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;

/** @extends Repository<TimBlc> */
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

    // New methods for cakupan filtering
    public function getByLokasiBlcId(int $lokasiBlcId): array;
    public function getByLokasiBlcIdAktif(int $lokasiBlcId): array;
    public function findByLokasiBlcId(int $lokasiBlcId): ?TimBlc;
}
