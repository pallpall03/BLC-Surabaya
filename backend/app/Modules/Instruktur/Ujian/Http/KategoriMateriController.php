<?php

namespace App\Modules\Instruktur\Ujian\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Http\Requests\SimpanKategoriMateriRequest;
use Illuminate\Http\JsonResponse;

final class KategoriMateriController extends Controller
{
    public function __construct(private readonly MasterPelatihanRepository $repository)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->repository->kategori()]);
    }

    public function store(SimpanKategoriMateriRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->simpanKategori($request->validated()),
        ], 201);
    }

    public function update(SimpanKategoriMateriRequest $request, int $id): JsonResponse
    {
        $kategori = $this->repository->ubahKategori($id, $request->validated());

        return $kategori === null ? $this->tidakDitemukan() : response()->json(['data' => $kategori]);
    }

    public function destroy(int $id): JsonResponse
    {
        return $this->repository->hapusKategori($id)
            ? response()->json(['message' => 'Kategori materi dihapus.'])
            : $this->tidakDitemukan();
    }

    private function tidakDitemukan(): JsonResponse
    {
        return response()->json(['message' => 'Kategori materi tidak ditemukan.'], 404);
    }
}
