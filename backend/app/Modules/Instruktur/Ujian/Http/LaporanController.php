<?php

namespace App\Modules\Instruktur\Ujian\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\DaftarHadir\Contracts\DaftarHadirRepository;
use App\Modules\Instruktur\Ujian\Contracts\LaporanRepository;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class LaporanController extends Controller
{
    public function __construct(
        private readonly LaporanRepository $repository,
        private readonly DaftarHadirRepository $daftarHadirRepository,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->ringkasan($this->instrukturId($request)),
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $data = $this->repository->hasilUjian($this->instrukturId($request), $id);

        return $data === null
            ? response()->json(['message' => 'Ujian tidak ditemukan untuk kelas instruktur ini.'], 404)
            : response()->json(['data' => $data]);
    }

    private function instrukturId(Request $request): int
    {
        $userId = $request->user()?->getAuthIdentifier();
        $instrukturId = $userId === null
            ? null
            : $this->daftarHadirRepository->resolveInstrukturId((string) $userId);

        if ($instrukturId === null) {
            throw new HttpResponseException(response()->json([
                'message' => 'Akun instruktur ini tidak memiliki data tim BLC aktif dengan role instruktur.',
            ], 403));
        }

        return $instrukturId;
    }
}
