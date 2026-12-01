<?php

namespace App\Modules\Instruktur\Ujian\Contracts;

use App\Modules\Instruktur\Ujian\Infrastructure\MateriFileModel;
use Illuminate\Http\UploadedFile;

interface MasterPelatihanRepository
{
    public function kategori(): array;

    public function simpanKategori(array $data): array;

    public function ubahKategori(int $id, array $data): ?array;

    public function hapusKategori(int $id): bool;

    public function materi(): array;

    public function findMateri(string $id): ?array;

    public function simpanMateri(array $data): array;

    public function ubahMateri(string $id, array $data): ?array;

    public function hapusMateri(string $id): bool;

    public function tambahModul(string $materiId, array $data): ?array;

    public function ubahModul(int $id, array $data): ?array;

    public function hapusModul(int $id): bool;

    public function repository(): array;

    public function simpanRepository(int $uploadedBy, array $data, UploadedFile $file): array;

    public function findFile(int $id): ?MateriFileModel;

    public function pathPdf(MateriFileModel $file): ?string;

    public function hapusFile(int $id): bool;
}
