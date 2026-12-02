<?php

namespace App\Modules\Instruktur\DataRegistrasi\Http;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Instruktur\DaftarPeserta\Infrastructure\PesertaModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

final class DataRegistrasiController extends Controller
{
    /** GET /instruktur/data-registrasi/peserta — akun hasil register publik peserta. */
    public function peserta(): JsonResponse
    {
        // Akun dianggap sudah jadi peserta jika NIK atau emailnya sudah ada di tabel peserta (yang belum dihapus).
        $nikPeserta = PesertaModel::query()->whereNotNull('nik')->pluck('nik')
            ->map(fn ($nik): string => trim((string) $nik))->filter()->flip();
        $emailPeserta = PesertaModel::query()->whereNotNull('email')->pluck('email')
            ->map(fn ($email): string => mb_strtolower(trim((string) $email)))->filter()->flip();

        $data = User::query()
            ->whereHas('role', fn ($query) => $query->where('slug', 'peserta'))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (User $user): array => [
                'id' => (int) $user->id,
                'nama' => $user->name,
                'nik' => $user->nik,
                'email' => $user->email,
                'username' => $user->username,
                'is_aktif' => (bool) $user->is_aktif,
                'sudah_peserta' => $nikPeserta->has(trim((string) $user->nik))
                    || $emailPeserta->has(mb_strtolower(trim((string) $user->email))),
                'created_at' => $user->created_at?->toIso8601String(),
            ])
            ->all();

        return response()->json(['data' => $data]);
    }

    /** GET /instruktur/data-registrasi/akun — akun buatan admin (role selain peserta) + tautan tim_blc. */
    public function akun(): JsonResponse
    {
        $users = User::query()
            ->whereHas('role', fn ($query) => $query->where('slug', '!=', 'peserta'))
            ->with('role:id,slug,name')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $tim = TimBlcModel::query()
            ->where('is_delete', false)
            ->whereIn('user_id', $users->pluck('id')->map(fn ($id): string => (string) $id)->all())
            ->with('lokasi:id,nama_blc')
            ->orderBy('id')
            ->get()
            ->groupBy('user_id')
            ->map(fn (Collection $grup): TimBlcModel => $grup->first());

        $data = $users->map(function (User $user) use ($tim): array {
            $personil = $tim->get((string) $user->id);

            return [
                'id' => (int) $user->id,
                'nama' => $user->name,
                'nik' => $user->nik,
                'email' => $user->email,
                'username' => $user->username,
                'role' => $user->role?->slug,
                'role_nama' => $user->role?->name,
                'is_aktif' => (bool) $user->is_aktif,
                'created_at' => $user->created_at?->toIso8601String(),
                'tim_blc' => $personil === null ? null : [
                    'id' => (int) $personil->id,
                    'nama_lengkap' => $personil->nama_lengkap,
                    'role' => $personil->role,
                    'lokasi_blc_id' => $personil->lokasi_blc_id === null ? null : (int) $personil->lokasi_blc_id,
                    'nama_lokasi' => $personil->lokasi?->nama_blc,
                ],
            ];
        })->all();

        return response()->json(['data' => $data]);
    }
}