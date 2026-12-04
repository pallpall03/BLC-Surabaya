<?php

namespace App\Modules\Instruktur\Support;

use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;

/**
 * Instruktur yang ditempatkan di BLC yang sama berbagi data kerja (kelas, peserta
 * kelas, daftar hadir, ujian, laporan). Kelas ini menjawab: "id tim_blc siapa saja
 * yang satu BLC dengan instruktur ini?"
 *
 * - Instruktur belum punya lokasi BLC: hanya dirinya sendiri (tidak ada yang dibagi).
 * - Hasil selalu memuat id instruktur itu sendiri.
 */
final class RekanSatuBlc
{
    /** @var array<int, list<int>> */
    private static array $cache = [];

    /** Lokasi BLC tempat instruktur (id tim_blc) ditempatkan, atau null bila belum diatur. */
    public static function lokasiId(int $instrukturId): ?int
    {
        $lokasiId = TimBlcModel::query()->whereKey($instrukturId)->value('lokasi_blc_id');

        return $lokasiId === null ? null : (int) $lokasiId;
    }

    /** Lokasi BLC dari akun instruktur yang login (id user), atau null. */
    public static function lokasiDariUser(int|string|null $userId): ?int
    {
        if ($userId === null) {
            return null;
        }

        $tim = TimInstrukturResolver::find($userId);

        return $tim === null || $tim->lokasi_blc_id === null ? null : (int) $tim->lokasi_blc_id;
    }

    /** @return list<int> */
    public static function ids(int $instrukturId): array
    {
        if (isset(self::$cache[$instrukturId])) {
            return self::$cache[$instrukturId];
        }

        $lokasiId = TimBlcModel::query()->whereKey($instrukturId)->value('lokasi_blc_id');
        if ($lokasiId === null) {
            return self::$cache[$instrukturId] = [$instrukturId];
        }

        $ids = TimBlcModel::query()
            ->whereRaw('LOWER(role) = ?', ['instruktur'])
            ->where('is_delete', false)
            ->where('lokasi_blc_id', $lokasiId)
            ->pluck('id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        if (! in_array($instrukturId, $ids, true)) {
            $ids[] = $instrukturId;
        }

        return self::$cache[$instrukturId] = array_values($ids);
    }
}
