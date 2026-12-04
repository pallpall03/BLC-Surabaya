<?php

namespace App\Modules\Admin\Data\LokasiBlc\Domain;

final class LokasiBlc
{
    public function __construct(
        public readonly ?int $id = null,
        public readonly string $nama_blc = '',
        public readonly ?string $alamat = null,
        public readonly ?string $foto_blc = null,
        public readonly ?string $foto2_blc = null,
        public readonly bool $isDelete = false,
        public readonly ?string $latitude = null,
        public readonly ?string $longitude = null,
        public readonly ?string $area = null,
        public readonly bool $aktif = true,
        public readonly ?int $jumlah_slot_computer = null,
        public readonly ?string $jadwal_blc = null,
        public readonly ?string $wilayah_surabaya = null,
        public readonly ?string $created_at = null,
        public readonly ?string $updated_at = null,
    ) {}
}
