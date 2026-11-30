<?php

namespace App\Modules\Instruktur\InstrukturProfile\Http;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Data\LokasiBlc\Infrastructure\LokasiBlcModel;
use App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel;
use App\Modules\Instruktur\InstrukturProfile\Contracts\InstrukturProfileRepository;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class InstrukturProfileController extends Controller
{
    public function __construct(
        private readonly InstrukturProfileRepository $repository
    ) {}

    public function current(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->currentProfile($request)]);
    }

    public function updateCurrent(Request $request): JsonResponse
    {
        $current = $this->currentProfile($request);

        $validated = $request->validate([
            'kantor_ku_user_id' => ['nullable', 'string', 'max:255', Rule::unique('instruktur_profiles', 'kantor_ku_user_id')->ignore($current['id'])],
            'bidang_keahlian' => 'nullable|string|max:255',
            'riwayat_pendidikan' => 'nullable|string|max:5000',
            'riwayat_pelatihan' => 'nullable|string|max:5000',
        ]);

        $this->repository->update((int) $current['id'], $validated);

        return response()->json(['data' => $this->currentProfile($request)]);
    }

    public function index(): JsonResponse
    {
        return response()->json($this->repository->all());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pengguna_id' => 'required|exists:users,id|unique:instruktur_profiles,pengguna_id',
            'kantor_ku_user_id' => 'nullable|unique:instruktur_profiles,kantor_ku_user_id',
            'lokasi_blc_id' => ['required', Rule::exists('lokasi_blc', 'id')->where('aktif', true)->where('is_delete', false)],
            'nip' => 'nullable|max:16|unique:instruktur_profiles,nip',
            'bidang_keahlian' => 'nullable|string|max:255',
            'riwayat_pendidikan' => 'nullable|string|max:5000',
            'riwayat_pelatihan' => 'nullable|string|max:5000',
            'is_aktif' => 'required|boolean',
        ]);

        $profile = $this->repository->create($validated);

        return response()->json($profile, 201);
    }

    public function show(int $id): JsonResponse
    {
        $profile = $this->repository->find($id);
        return response()->json($profile ?? abort(404));
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pengguna_id' => ['required', 'exists:users,id', Rule::unique('instruktur_profiles', 'pengguna_id')->ignore($id)],
            'kantor_ku_user_id' => ['nullable', 'string', 'max:255', Rule::unique('instruktur_profiles', 'kantor_ku_user_id')->ignore($id)],
            'lokasi_blc_id' => ['required', Rule::exists('lokasi_blc', 'id')->where('aktif', true)->where('is_delete', false)],
            'nip' => ['nullable', 'max:16', Rule::unique('instruktur_profiles', 'nip')->ignore($id)],
            'bidang_keahlian' => 'nullable|string|max:255',
            'riwayat_pendidikan' => 'nullable|string|max:5000',
            'riwayat_pelatihan' => 'nullable|string|max:5000',
            'is_aktif' => 'required|boolean',
        ]);

        $profile = $this->repository->update($id, $validated);

        return response()->json($profile);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Profile deleted']);
    }

    private function currentProfile(Request $request): array
    {
        $pengguna = $request->user();
        if ($pengguna === null) {
            abort(401);
        }

        $penggunaId = (string) $pengguna->getAuthIdentifier();
        $tim = TimBlcModel::query()
            ->where('user_id', $penggunaId)
            ->where('role', 'instruktur')
            ->where('is_delete', false)
            ->orderBy('id')
            ->first();

        if ($tim === null) {
            throw new HttpResponseException(response()->json([
                'message' => 'Akun instruktur ini tidak memiliki data tim BLC aktif dengan role instruktur.',
            ], 403));
        }

        if ($tim->lokasi_blc_id === null) {
            throw ValidationException::withMessages([
                'lokasi_blc_id' => 'Lokasi BLC instruktur belum diatur pada data tim BLC.',
            ]);
        }

        $lokasi = LokasiBlcModel::query()
            ->whereKey($tim->lokasi_blc_id)
            ->where('aktif', true)
            ->where('is_delete', false)
            ->first();

        if ($lokasi === null) {
            throw ValidationException::withMessages([
                'lokasi_blc_id' => 'Lokasi BLC instruktur tidak aktif atau sudah dihapus.',
            ]);
        }

        $profile = $this->repository->findByPenggunaId($penggunaId);
        $lokasiId = (int) $tim->lokasi_blc_id;

        if ($profile === null) {
            $profile = $this->repository->create([
                'pengguna_id' => $penggunaId,
                'kantor_ku_user_id' => $tim->username ?: $pengguna->username,
                'lokasi_blc_id' => $lokasiId,
                'nip' => $pengguna->nik,
                'is_aktif' => true,
            ]);
        } elseif (
            ! $profile->isAktif()
            || $profile->getLokasiBlcId()?->getId() !== (string) $lokasiId
            || $profile->getNip() !== $pengguna->nik
        ) {
            $profile = $this->repository->update((int) $profile->getId()->getId(), [
                'lokasi_blc_id' => $lokasiId,
                'nip' => $pengguna->nik,
                'is_aktif' => true,
            ]);
        }

        return array_merge($profile->jsonSerialize(), [
            'pengguna' => [
                'id' => $pengguna->id,
                'nama_lengkap' => $tim->nama_lengkap ?: $pengguna->name,
                'email' => $pengguna->email ?: $tim->email,
                'username' => $pengguna->username ?: $tim->username,
            ],
            'tim_blc' => [
                'id' => $tim->id,
                'nama_lengkap' => $tim->nama_lengkap,
                'username' => $tim->username,
            ],
            'lokasi_blc' => [
                'id' => $lokasi->id,
                'nama_blc' => $lokasi->nama_blc,
                'alamat' => $lokasi->alamat,
            ],
        ]);
    }
}
