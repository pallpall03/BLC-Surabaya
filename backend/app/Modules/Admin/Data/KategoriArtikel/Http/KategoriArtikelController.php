<?php

namespace App\Modules\Admin\Data\KategoriArtikel\Http;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Data\KategoriArtikel\Contracts\KategoriArtikelRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class KategoriArtikelController extends Controller
{
    public function __construct(
        private readonly KategoriArtikelRepository $repository
    ) {}

    public function index(): JsonResponse
    {
        $kategoris = array_map(
            fn ($k) => $k->toArray(),
            $this->repository->getAktif(),
        );
        return response()->json(['data' => $kategoris]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama' => 'required_without:nama_kelompok|nullable|string|max:255',
            'nama_kelompok' => 'required_without:nama|nullable|string|max:255',
            'jenis_kategori' => 'nullable|string|max:255',
            'urutan' => 'nullable|integer|min:0',
        ]);

        $nama = trim((string) ($validated['nama_kelompok'] ?? $validated['nama'] ?? ''));

        $kategori = $this->repository->create([
            'nama_kelompok' => $nama,
            'jenis_kategori' => $validated['jenis_kategori'] ?? null,
            'urutan' => (int) ($validated['urutan'] ?? 0),
            'is_delete' => false,
        ]);

        return response()->json(['data' => $kategori->toArray()], 201);
    }

    public function show(int $id): JsonResponse
    {
        $kategori = $this->repository->find($id);
        if (!$kategori) {
            return response()->json(['message' => 'Kategori Artikel not found'], 404);
        }
        return response()->json(['data' => $kategori->toArray()]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $current = $this->repository->find($id);
        if (!$current) {
            return response()->json(['message' => 'Kategori Artikel not found'], 404);
        }

        $validated = $request->validate([
            'nama' => 'sometimes|nullable|string|max:255',
            'nama_kelompok' => 'sometimes|nullable|string|max:255',
            'jenis_kategori' => 'sometimes|nullable|string|max:255',
            'urutan' => 'sometimes|integer|min:0',
        ]);

        $payload = [];
        $namaBaru = $validated['nama_kelompok'] ?? $validated['nama'] ?? null;
        if ($namaBaru !== null && trim((string) $namaBaru) !== '') {
            $payload['nama_kelompok'] = trim((string) $namaBaru);
        }
        if (array_key_exists('jenis_kategori', $validated)) {
            $payload['jenis_kategori'] = $validated['jenis_kategori'];
        }
        if (array_key_exists('urutan', $validated)) {
            $payload['urutan'] = (int) $validated['urutan'];
        }

        $kategori = $this->repository->update($id, $payload);
        return response()->json(['data' => $kategori->toArray()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $current = $this->repository->find($id);
        if (!$current) {
            return response()->json(['message' => 'Kategori Artikel not found'], 404);
        }

        if ($this->repository->isUsedByArtikel($id)) {
            return response()->json([
                'message' => 'Kategori masih digunakan oleh artikel.',
            ], 422);
        }

        $this->repository->softDelete($id);
        return response()->json(['message' => 'Deleted']);
    }
}
