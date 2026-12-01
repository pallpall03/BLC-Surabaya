<?php

namespace App\Modules\Admin\Data\Testimoni\Http;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Modules\Admin\Data\Testimoni\Contracts\TestimoniRepository;
use App\Modules\Admin\Data\Testimoni\Domain\Testimoni;
use App\Modules\Admin\Data\Testimoni\Infrastructure\TestimoniModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class TestimoniController extends Controller
{
    public function __construct(
        private readonly TestimoniRepository $repository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->normalisasiStatus($request);
        $filter = $request->validate([
            'status' => ['nullable', Rule::in(TestimoniModel::STATUS)],
        ]);

        $data = !empty($filter['status'])
            ? $this->repository->getByStatus($filter['status'])
            : $this->repository->all();

        return response()->json(['data' => $data]);
    }

    public function aktif(): JsonResponse
    {
        $testimoni = $this->repository->getAktif();
        return response()->json(['data' => array_map(fn (Testimoni $item) => $this->publik($item), $testimoni)]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->normalisasiStatus($request);
        $validated = $request->validate($this->rules(partial: false));

        $validated['status'] = $this->admin($request)
            ? ($validated['status'] ?? TestimoniModel::PENDING)
            : TestimoniModel::PENDING;

        $testimoni = $this->repository->create($validated);
        return response()->json(['data' => $this->responseData($request, $testimoni)], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $testimoni = $this->repository->find($id);
        if (!$testimoni) {
            return response()->json(['message' => 'Testimoni not found'], 404);
        }
        if (! $this->admin($request) && $testimoni->status !== TestimoniModel::TAMPIL) {
            return response()->json(['message' => 'Testimoni not found'], 404);
        }
        return response()->json(['data' => $this->responseData($request, $testimoni)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'nama' => 'sometimes|required|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'kategori_id' => 'nullable|integer',
            'lokasi_blc_id' => 'nullable|integer|exists:lokasi_blc,id',
            'isi_testimoni' => 'sometimes|required|string',
            'rating' => 'nullable|integer|min:1|max:5',
            'status' => 'sometimes|required|string|in:pending,aktif,nonaktif',
        ]);

        $testimoni = $this->repository->update($id, $validated);
        return response()->json(['data' => $testimoni]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    /** @return array<string, mixed> */
    private function publik(Testimoni $testimoni): array
    {
        return [
            'id' => $testimoni->id,
            'nama' => $testimoni->nama,
            'isiTestimoni' => $testimoni->isiTestimoni,
            'rating' => $testimoni->rating,
            'kategoriId' => $testimoni->kategoriId,
            'lokasiBlcId' => $testimoni->lokasiBlcId,
            'isSurabaya' => $testimoni->isSurabaya,
        ];
    }

    /** Data response: admin lihat full, public hanya field publik. */
    private function responseData(Request $request, Testimoni $testimoni): array
    {
        return $this->admin($request) ? $this->toArray($testimoni) : $this->publik($testimoni);
    }

    /** @return array<string, mixed> */
    private function toArray(Testimoni $testimoni): array
    {
        return [
            'id' => $testimoni->id,
            'nama' => $testimoni->nama,
            'phone' => $testimoni->phone,
            'email' => $testimoni->email,
            'isiTestimoni' => $testimoni->isiTestimoni,
            'rating' => $testimoni->rating,
            'kategoriId' => $testimoni->kategoriId,
            'lokasiBlcId' => $testimoni->lokasiBlcId,
            'isSurabaya' => $testimoni->isSurabaya,
            'status' => $testimoni->status,
            'createdAt' => $testimoni->createdAt?->toISOString(),
            'updatedAt' => $testimoni->updatedAt?->toISOString(),
        ];
    }

    private function rules(bool $partial): array
    {
        $kadang = $partial ? ['sometimes'] : [];

        return [
            'nama' => [...$kadang, 'required', 'string', 'max:255'],
            'isi_testimoni' => [...$kadang, 'required', 'string'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'rating' => ['nullable', 'integer', 'between:1,5'],
            'kategori_id' => ['nullable', 'integer', 'exists:kategori,id'],
            'lokasi_blc_id' => ['nullable', 'integer', 'exists:lokasi_blc,id'],
            'status' => ['nullable', Rule::in(TestimoniModel::STATUS)],
        ];
    }

    /** Terima istilah lama (aktif/nonaktif) dan petakan ke pending/tampil/ditolak. */
    private function normalisasiStatus(Request $request): void
    {
        $peta = ['aktif' => TestimoniModel::TAMPIL, 'nonaktif' => TestimoniModel::PENDING];
        $status = $request->input('status');

        if (is_string($status) && isset($peta[$status])) {
            $request->merge(['status' => $peta[$status]]);
        }
    }

    private function admin(Request $request): bool
    {
        try {
            return $request->user('api')?->hasRole(Role::SUPERADMIN) ?? false;
        } catch (\Throwable) {
            return false;
        }
    }
}
