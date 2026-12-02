<?php

namespace App\Modules\Admin\Data\Artikel\Http;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Data\Artikel\Contracts\ArtikelRepository;
use App\Modules\Admin\Data\Artikel\Infrastructure\ArtikelModel;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

final class ArtikelController extends Controller
{
    public function __construct(
        private readonly ArtikelRepository $repository
    ) {}

    public function index(): JsonResponse
    {
        $artikels = array_map(
            fn ($a) => $a->toArray(),
            $this->repository->getPublished(),
        );
        return response()->json(['data' => $artikels]);
    }

    public function adminIndex(): JsonResponse
    {
        $artikels = array_map(
            fn ($a) => $a->toArray(),
            $this->repository->all(),
        );
        return response()->json(['data' => $artikels]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kategori_artikel_id' => 'nullable|integer|exists:kategori_artikel,id',
            'kategori_ids' => 'nullable|array',
            'kategori_ids.*' => 'integer|exists:kategori_artikel,id',
            'judul' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:artikel,slug',
            'konten' => 'nullable|string',
            'ringkasan' => 'nullable|string|max:500',
            'gambar' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:4096',
            'gambar_utama' => 'nullable|string|max:255',
            'penulis' => 'nullable|string|max:100',
            'tanggal_publikasi' => 'nullable|date',
            'is_aktif' => 'nullable|boolean',
        ]);

        $kategoriIds = $this->normalizeKategoriIds(
            $validated['kategori_ids'] ?? null,
            $validated['kategori_artikel_id'] ?? null,
        );
        if ($kategoriIds === []) {
            return response()->json([
                'message' => 'Pilih minimal satu kategori artikel.',
                'errors' => ['kategori_ids' => ['Pilih minimal satu kategori artikel.']],
            ], 422);
        }

        $isAktif = $request->has('is_aktif') ? $request->boolean('is_aktif') : true;
        $judul = trim($validated['judul']);
        $konten = $validated['konten'] ?? '';
        $ringkasan = trim((string) ($validated['ringkasan'] ?? ''));
        if ($ringkasan === '' && $konten !== '') {
            $ringkasan = Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($konten)) ?? ''), 180);
        }

        $gambarUtama = $validated['gambar_utama'] ?? null;
        if ($request->hasFile('gambar')) {
            $path = Storage::disk('public')->putFile('artikel', $request->file('gambar'));
            $gambarUtama = '/storage/' . $path;
        }

        $penulis = trim((string) ($validated['penulis'] ?? ''));
        if ($penulis === '') {
            $penulis = $request->user()?->nama ?? 'Super Admin';
        }

        $tanggalPublikasi = $validated['tanggal_publikasi'] ?? null;
        if (empty($tanggalPublikasi) && $isAktif) {
            $tanggalPublikasi = Carbon::now('Asia/Jakarta')->toDateString();
        }

        $payload = [
            'kategori_artikel_id' => $kategoriIds[0],
            'kategori_ids' => $kategoriIds,
            'judul' => $judul,
            'slug' => $this->generateUniqueSlug($validated['slug'] ?? $judul),
            'konten' => $konten,
            'ringkasan' => $ringkasan,
            'gambar_utama' => $gambarUtama,
            'penulis' => $penulis,
            'tanggal_publikasi' => $tanggalPublikasi,
            'is_aktif' => $isAktif,
            'created_by' => $request->user()?->id,
            'is_delete' => false,
        ];

        $artikel = $this->repository->create($payload);
        return response()->json(['data' => $artikel->toArray()], 201);
    }

    public function show(int $id): JsonResponse
    {
        $artikel = $this->repository->find($id);
        if (!$artikel) {
            return response()->json(['message' => 'Artikel not found'], 404);
        }
        return response()->json(['data' => $artikel->toArray()]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $current = $this->repository->find($id);
        if (!$current) {
            return response()->json(['message' => 'Artikel not found'], 404);
        }

        $validated = $request->validate([
            'kategori_artikel_id' => 'sometimes|nullable|integer|exists:kategori_artikel,id',
            'kategori_ids' => 'sometimes|array',
            'kategori_ids.*' => 'integer|exists:kategori_artikel,id',
            'judul' => 'sometimes|string|max:255',
            'slug' => 'sometimes|nullable|string|max:255|unique:artikel,slug,' . $id,
            'konten' => 'sometimes|nullable|string',
            'ringkasan' => 'sometimes|nullable|string|max:500',
            'gambar' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:4096',
            'gambar_utama' => 'sometimes|nullable|string|max:255',
            'hapus_gambar' => 'sometimes|boolean',
            'penulis' => 'sometimes|nullable|string|max:100',
            'tanggal_publikasi' => 'sometimes|nullable|date',
            'is_aktif' => 'sometimes|boolean',
        ]);

        $payload = [];

        if (array_key_exists('kategori_ids', $validated) || array_key_exists('kategori_artikel_id', $validated)) {
            $kategoriIds = $this->normalizeKategoriIds(
                $validated['kategori_ids'] ?? null,
                $validated['kategori_artikel_id'] ?? null,
            );
            if ($kategoriIds === []) {
                return response()->json([
                    'message' => 'Pilih minimal satu kategori artikel.',
                    'errors' => ['kategori_ids' => ['Pilih minimal satu kategori artikel.']],
                ], 422);
            }
            $payload['kategori_artikel_id'] = $kategoriIds[0];
            $payload['kategori_ids'] = $kategoriIds;
        }

        if (array_key_exists('judul', $validated)) {
            $payload['judul'] = trim($validated['judul']);
        }
        if (array_key_exists('slug', $validated) && !empty($validated['slug'])) {
            $payload['slug'] = $this->generateUniqueSlug($validated['slug'], $id);
        }
        if (array_key_exists('konten', $validated)) {
            $payload['konten'] = $validated['konten'] ?? '';
        }
        if (array_key_exists('ringkasan', $validated)) {
            $ringkasan = trim((string) ($validated['ringkasan'] ?? ''));
            if ($ringkasan === '' && isset($payload['konten'])) {
                $ringkasan = Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($payload['konten'])) ?? ''), 180);
            }
            $payload['ringkasan'] = $ringkasan;
        }
        if (array_key_exists('penulis', $validated)) {
            $payload['penulis'] = trim((string) ($validated['penulis'] ?? '')) ?: $current->penulis;
        }
        if (array_key_exists('tanggal_publikasi', $validated)) {
            $payload['tanggal_publikasi'] = $validated['tanggal_publikasi'];
        }

        if ($request->has('is_aktif')) {
            $isAktif = $request->boolean('is_aktif');
            $payload['is_aktif'] = $isAktif;
            if ($isAktif && empty($payload['tanggal_publikasi']) && empty($current->tanggalPublikasi)) {
                $payload['tanggal_publikasi'] = Carbon::now('Asia/Jakarta')->toDateString();
            }
        }

        if ($request->hasFile('gambar')) {
            $this->deleteLocalImage($current->gambarUtama);
            $path = Storage::disk('public')->putFile('artikel', $request->file('gambar'));
            $payload['gambar_utama'] = '/storage/' . $path;
        } elseif ($request->boolean('hapus_gambar')) {
            $this->deleteLocalImage($current->gambarUtama);
            $payload['gambar_utama'] = null;
        } elseif (array_key_exists('gambar_utama', $validated)) {
            $payload['gambar_utama'] = $validated['gambar_utama'];
        }

        $artikel = $this->repository->update($id, $payload);
        return response()->json(['data' => $artikel->toArray()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $current = $this->repository->find($id);
        if (!$current) {
            return response()->json(['message' => 'Artikel not found'], 404);
        }

        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    public function latest(): JsonResponse
    {
        $artikels = array_map(
            fn ($a) => $a->toArray(),
            $this->repository->getLatest(10),
        );
        return response()->json(['data' => $artikels]);
    }

    public function byKategori(int $kategoriId): JsonResponse
    {
        $artikels = array_map(
            fn ($a) => $a->toArray(),
            $this->repository->getByKategori($kategoriId),
        );
        return response()->json(['data' => $artikels]);
    }

    private function normalizeKategoriIds(?array $kategoriIds, ?int $singleId): array
    {
        $ids = [];
        if (is_array($kategoriIds)) {
            foreach ($kategoriIds as $id) {
                $intId = (int) $id;
                if ($intId > 0 && !in_array($intId, $ids, true)) {
                    $ids[] = $intId;
                }
            }
        }
        if ($ids === [] && $singleId !== null && $singleId > 0) {
            $ids[] = $singleId;
        }
        return $ids;
    }

    private function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source);
        if ($base === '') {
            $base = 'artikel';
        }

        $slug = $base;
        $counter = 1;
        while (
            ArtikelModel::where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function deleteLocalImage(?string $gambarUtama): void
    {
        if (!$gambarUtama || !str_starts_with($gambarUtama, '/storage/artikel/')) {
            return;
        }
        $relativePath = substr($gambarUtama, strlen('/storage/'));
        if ($relativePath !== '' && Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
