<?php

namespace App\Modules\Instruktur\Ujian\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use App\Modules\Instruktur\Ujian\Http\Requests\UnggahRepositoryRequest;
use App\Modules\Instruktur\Ujian\Infrastructure\MateriFileModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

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

    public function download(int $id): Response
    {
        $file = $this->repository->findFile($id);
        if ($file === null || ! Storage::disk('public')->exists($file->path)) {
            abort(404, 'File tidak ditemukan.');
        }

        $pdf = $this->repository->pathPdf($file);
        if ($pdf !== null && $pdf !== $file->path) {
            return Storage::disk('public')->download($pdf, $this->namaPdf($file));
        }

        return Storage::disk('public')->download($pdf ?? $file->path, $file->original_name);
    }

    public function lihat(int $id): Response
    {
        $file = $this->repository->findFile($id);
        if ($file === null || ! Storage::disk('public')->exists($file->path)) {
            abort(404, 'File tidak ditemukan.');
        }

        $pdf = $this->repository->pathPdf($file);
        if ($pdf === null) {
            abort(404, 'PDF untuk file ini tidak tersedia.');
        }

        return Storage::disk('public')->response($pdf, $this->namaPdf($file), ['Content-Type' => 'application/pdf'], 'inline');
    }

    private function namaPdf(MateriFileModel $file): string
    {
        return preg_replace('/\.[A-Za-z0-9]+$/', '', $file->original_name).'.pdf';
    }

    public function destroy(int $id): JsonResponse
    {
        return $this->repository->hapusFile($id)
            ? response()->json(['message' => 'File repository dihapus.'])
            : response()->json(['message' => 'File repository tidak ditemukan.'], 404);
    }
}
