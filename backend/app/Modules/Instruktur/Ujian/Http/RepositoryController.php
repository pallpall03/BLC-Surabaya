<?php

namespace App\Modules\Instruktur\Ujian\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Http\Requests\UnggahRepositoryRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class RepositoryController extends Controller
{
    public function __construct(private readonly MasterPelatihanRepository $repository)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->repository->repository()]);
    }

    public function store(UnggahRepositoryRequest $request): JsonResponse
    {
        $data = $request->safe()->except('file');
        $file = $this->repository->simpanRepository(
            (int) $request->user()->getAuthIdentifier(),
            $data,
            $request->file('file'),
        );

        return response()->json(['data' => $file], 201);
    }

    public function download(int $id): BinaryFileResponse
    {
        $file = $this->repository->findFile($id);
        if ($file === null || ! Storage::disk('public')->exists($file->path)) {
            abort(404, 'File tidak ditemukan.');
        }

        return Storage::disk('public')->download($file->path, $file->original_name);
    }

    public function destroy(int $id): JsonResponse
    {
        return $this->repository->hapusFile($id)
            ? response()->json(['message' => 'File repository dihapus.'])
            : response()->json(['message' => 'File repository tidak ditemukan.'], 404);
    }
}
