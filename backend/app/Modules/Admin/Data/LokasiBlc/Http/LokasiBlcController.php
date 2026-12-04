<?php

namespace App\Modules\Admin\Data\LokasiBlc\Http;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Data\LokasiBlc\Contracts\LokasiBlcRepository;
use Illuminate\Http\JsonResponse;
use App\Modules\Admin\Support\CakupanAkses;
use Illuminate\Http\Request;

final class LokasiBlcController extends Controller
{
    public function __construct(
        private readonly LokasiBlcRepository $repository
    ) {}

    public function index(): JsonResponse
    {
        $lokasis = $this->repository->all();
        return response()->json(['data' => $lokasis]);
    }

    public function aktif(): JsonResponse
    {
        $lokasis = $this->repository->getAktif();
        return response()->json(['data' => $lokasis]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_blc' => 'required|string|max:255',
            'alamat' => 'nullable|string',
            'foto_blc' => 'nullable|string|max:255',
            'foto2_blc' => 'nullable|string|max:255',
            'latitude' => 'nullable|string',
            'longitude' => 'nullable|string',
            'area' => 'nullable|string',
            'aktif' => 'sometimes|boolean',
            'jumlah_slot_computer' => 'nullable|integer',
            'jadwal_blc' => 'nullable|string|max:255',
            'wilayah_surabaya' => 'nullable|string|max:255',
        ]);

        $lokasi = $this->repository->create($validated);
        return response()->json(['data' => $lokasi], 201);
    }

    public function show(int $id): JsonResponse
    {
        $lokasi = $this->repository->find($id);
        if (!$lokasi) {
            return response()->json(['message' => 'Lokasi BLC not found'], 404);
        }
        return response()->json(['data' => $lokasi]);
    }

    /** Field operasional yang boleh diubah ketua tim untuk BLC miliknya. */
    private const FIELD_KETUA_TIM = [
        'alamat' => 'sometimes|nullable|string',
        'jumlah_slot_computer' => 'sometimes|nullable|integer|min:0',
        'jadwal_blc' => 'sometimes|nullable|string|max:255',
    ];

    public function update(Request $request, int $id): JsonResponse
    {
        $cakupan = CakupanAkses::dari($request->user('api'));

        if (! $cakupan->tanpaBatas()) {
            if (! $cakupan->terhubung()) {
                return response()->json(['message' => 'Akun ketua tim belum terhubung ke BLC'], 403);
            }
            if (! $cakupan->boleh($id)) {
                return response()->json(['message' => 'Anda hanya dapat mengubah BLC milik Anda'], 403);
            }
            if ($this->repository->find($id) === null) {
                return response()->json(['message' => 'Lokasi BLC not found'], 404);
            }

            $dilarang = array_values(array_diff(array_keys($request->all()), array_keys(self::FIELD_KETUA_TIM)));
            if ($dilarang !== []) {
                return response()->json([
                    'message' => 'Field ini tidak dapat diubah oleh ketua tim: '.implode(', ', $dilarang),
                ], 422);
            }

            $validated = $request->validate(self::FIELD_KETUA_TIM);
            if ($validated === []) {
                return response()->json(['message' => 'Tidak ada data yang diubah'], 422);
            }

            return response()->json(['data' => $this->repository->update($id, $validated)]);
        }

        // Superadmin: perilaku lama, tidak berubah.
        $validated = $request->validate([
            'nama_blc' => 'sometimes|required|string|max:255',
            'alamat' => 'sometimes|nullable|string',
            'foto_blc' => 'sometimes|nullable|string|max:255',
            'foto2_blc' => 'sometimes|nullable|string|max:255',
            'latitude' => 'sometimes|nullable|string',
            'longitude' => 'sometimes|nullable|string',
            'area' => 'sometimes|nullable|string',
            'aktif' => 'sometimes|boolean',
            'jumlah_slot_computer' => 'sometimes|nullable|integer',
            'jadwal_blc' => 'sometimes|nullable|string|max:255',
            'wilayah_surabaya' => 'sometimes|nullable|string|max:255',
        ]);

        $lokasi = $this->repository->update($id, $validated);
        return response()->json(['data' => $lokasi]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }
}