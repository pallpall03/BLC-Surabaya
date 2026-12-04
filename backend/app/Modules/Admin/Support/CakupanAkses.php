<?php

namespace App\Modules\Admin\Support;

use App\Models\Role;
use App\Models\User;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;

/**
 * Cakupan akses data berdasarkan role user yang login.
 *
 * - superadmin          : tanpa batas.
 * - ketua_tim           : satu BLC, yaitu lokasi_blc_id dari baris tim_blc miliknya.
 * - role lain / tanpa BLC: tidak punya cakupan (semua pengecekan ditolak).
 *
 * Disimpan sebagai DAFTAR id lokasi supaya nanti mudah diperluas untuk
 * koordinator_wilayah (cukup isi $lokasiIds dengan semua BLC di wilayahnya).
 */
final class CakupanAkses
{
    /** @param list<int> $lokasiIds */
    private function __construct(
        private readonly bool $tanpaBatas,
        private readonly array $lokasiIds,
    ) {}

    public static function dari(?User $user): self
    {
        if ($user === null) {
            return new self(false, []);
        }

        if ($user->hasRole(Role::SUPERADMIN)) {
            return new self(true, []);
        }

        if ($user->hasRole(Role::KETUA_TIM)) {
            $lokasiId = TimBlcModel::query()
                ->where('user_id', $user->id)
                ->where('is_delete', false)
                ->whereNotNull('lokasi_blc_id')
                ->value('lokasi_blc_id');

            return new self(false, $lokasiId === null ? [] : [(int) $lokasiId]);
        }

        return new self(false, []);
    }

    public function tanpaBatas(): bool
    {
        return $this->tanpaBatas;
    }

    /** True bila user terbatas ke lokasi tertentu (bukan superadmin) dan punya minimal satu. */
    public function terhubung(): bool
    {
        return $this->tanpaBatas || $this->lokasiIds !== [];
    }

    /** @return list<int> */
    public function lokasiIds(): array
    {
        return $this->lokasiIds;
    }

    /** Lokasi tunggal (ketua_tim). Null untuk superadmin atau bila belum terhubung. */
    public function lokasiTunggal(): ?int
    {
        return $this->lokasiIds[0] ?? null;
    }

    public function boleh(?int $lokasiId): bool
    {
        if ($this->tanpaBatas) {
            return true;
        }

        return $lokasiId !== null && in_array($lokasiId, $this->lokasiIds, true);
    }
}