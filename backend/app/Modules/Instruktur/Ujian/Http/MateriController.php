<?php

namespace App\Modules\Instruktur\Ujian\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Http\Requests\SimpanMateriModulRequest;
use App\Modules\Instruktur\Ujian\Http\Requests\SimpanMateriRequest;
use Illuminate\Http\JsonResponse;

final class MateriController extends Controller
{
    public function __construct(private readonly MasterPelatihanRepository $repository)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->repository->materi()]);
    }

    public function store(SimpanMateriRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->repository->simpanMateri($request->validated()),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $materi = $this->repository->findMateri($id);

        return $materi === null ? $this->tidakDitemukan() : response()->json(['data' => $materi]);
    }

    public function update(SimpanMateriRequest $request, string $id): JsonResponse
    {
        $materi = $this->repository->ubahMateri($id, $request->validated());

        return $materi === null ? $this->tidakDitemukan() : response()->json(['data' => $materi]);
    }

    public function destroy(string $id): JsonResponse
    {
        return $this->repository->hapusMateri($id)
            ? response()->json(['message' => 'Materi dihapus.'])
            : $this->tidakDitemukan();
    }

    public function storeModul(SimpanMateriModulRequest $request, string $id): JsonResponse
    {
        $modul = $this->repository->tambahModul($id, $request->validated());

        return $modul === null ? $this->tidakDitemukan() : response()->json(['data' => $modul], 201);
    }

    public function updateModul(SimpanMateriModulRequest $request, int $id): JsonResponse
    {
        $modul = $this->repository->ubahModul($id, $request->validated());

        return $modul === null ? $this->modulTidakDitemukan() : response()->json(['data' => $modul]);
    }

    public function destroyModul(int $id): JsonResponse
    {
        return $this->repository->hapusModul($id)
            ? response()->json(['message' => 'Modul materi dihapus.'])
            : $this->modulTidakDitemukan();
    }

    private function tidakDitemukan(): JsonResponse
    {
        return response()->json(['message' => 'Materi tidak ditemukan.'], 404);
    }

    private function modulTidakDitemukan(): JsonResponse
    {
        return response()->json(['message' => 'Modul materi tidak ditemukan.'], 404);
    }
}
