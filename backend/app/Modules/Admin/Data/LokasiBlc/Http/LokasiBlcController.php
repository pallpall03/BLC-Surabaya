<?php

namespace App\Modules\Admin\Data\LokasiBlc\Http;

use App\Modules\Admin\Data\LokasiBlc\Contracts\LokasiBlcRepository;
use App\Modules\Admin\Support\CakupanAkses;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class LokasiBlcController extends Controller
{
    public function __construct(
        private readonly LokasiBlcRepository $repository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dapatkan();

        // Publik: GET /lokasi-blc dan /aktif tidak diubah
        // Hanya superadmin dan ketua_tim yang bisa akses melalui middleware
        $lokasis = $this->repository->all();
        return response()->json(['data' => $lokasis]);
    }

    public function aktif(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dapatkan();

        // Untuk publik: filter hanya aktif
        $lokasis = $this->repository->getAktif();
        return response()->json(['data' => $lokasis]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $lokasi = $this->repository->find($id);
        if (!$lokasi) {
            return response()->json(['message' => 'Lokasi BLC not found'], 404);
        }

        // Ketua tim hanya boleh melihat lokasi miliknya sendiri
        $cakupan = CakupanAkses::dapatkan();
        if ($cakupan !== null && $cakupan !== false && $lokasi->id != $cakupan && $cakupan !== true) {
            // $cakupan adalah lokasi_blc_id, cek apakah miliknya
            // Cari BLC milik ketua tim ini
            $timBlcUser = \App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel::query()
                ->where('user_id', $request->user('api')?->id ?? null)
                ->where('is_delete', false)
                ->first();
            if ($timBlcUser && $timBlcUser->lokasi_blc_id != $cakupan) {
                return response()->json(['message' => 'Akses ditolak: bukan lokasi BLC Anda'], 403);
            }
        }

        return response()->json(['data' => $lokasi]);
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

    public function update(Request $request, int $id): JsonResponse
    {
        $existing = $this->repository->find($id);
        if (!$existing) {
            return response()->json(['message' => 'Lokasi BLC not found'], 404);
        }

        // Ketua tim hanya boleh mengupdate lokasi miliknya sendiri
        $cakupan = CakupanAkses::dapatkan();
        if ($cakupan !== null && $cakupan !== false && $existing->id != $cakupan) {
            return response()->json(['message' => 'Akses ditolak: bukan lokasi BLC Anda'], 403);
        }

        // Whitelist field OPERASIONAL yang boleh diubah
        // Blokir nama BLC, status aktif, wilayah/area, dan field struktural
        $data = $request->only([
            'alamat',
            'jumlah_slot_computer',
            'jadwal_blc',
            'kontak',  // jika ada di request
        ]);

        // Filter hanya field yang benar-benar diubah (non-empty)
        $validated = [];
        if (isset($data['alamat']) && !empty($data['alamat'])) {
            $validated['alamat'] = $data['alamat'];
        }
        if (isset($data['jumlah_slot_computer']) && $data['jumlah_slot_computer'] !== null) {
            $validated['jumlah_slot_computer'] = $data['jumlah_slot_computer'];
        }
        if (isset($data['jadwal_blc']) && !empty($data['jadwal_blc'])) {
            $validated['jadwal_blc'] = $data['jadwal_blc'];
        }

        // Validasi sisa field yang ada di whitelist
        $rules = [];
        if (isset($validated['alamat'])) {
            $rules['alamat'] = 'sometimes|nullable|string';
        }
        if (isset($validated['jumlah_slot_computer'])) {
            $rules['jumlah_slot_computer'] = 'sometimes|nullable|integer';
        }
        if (isset($validated['jadwal_blc'])) {
            $rules['jadwal_blc'] = 'sometimes|nullable|string|max:255';
        }

        // Jika tidak ada field valid, tolak
        if (empty($validated)) {
            return response()->json([
                'message' => 'Tidak ada field operasional yang diubah. Field yang bisa diubah: alamat, kapasitas slot komputer, jadwal.'
            ], 400);
        }

        $lokasi = $this->repository->update($id, $validated);
        return response()->json(['data' => $lokasi]);
    }

    public function destroy(int $id): JsonResponse
    {
        // DELETE tetap hanya superadmin
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    /** @return array<string, mixed> */
    private function publik($lokasi): array
    {
        return [
            'id' => $lokasi->id,
            'nama_blc' => $lokasi->nama_blc,
            'alamat' => $lokasi->alamat,
            'foto_blc' => $lokasi->foto_blc,
            'foto2_blc' => $lokasi->foto2_blc,
            'latitude' => $lokasi->latitude,
            'longitude' => $lokasi->longitude,
            'area' => $lokasi->area,
            'aktif' => $lokasi->aktif,
            'jumlah_slot_computer' => $lokasi->jumlah_slot_computer,
            'jadwal_blc' => $lokasi->jadwal_blc,
            'wilayah_surabaya' => $lokasi->wilayah_surabaya,
        ];
    }
}
