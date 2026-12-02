<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use App\Modules\Instruktur\Ujian\Contracts\MasterPelatihanRepository;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

final class EloquentMasterPelatihanRepository implements MasterPelatihanRepository
{
    private const FOLDER = 'instruktur/materi';

    private const EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg', 'txt', 'zip'];

    public function kategori(): array
    {
        return KategoriMateriModel::query()
            ->where('is_delete', false)
            ->withCount(['materi' => fn ($query) => $query->where('is_delete', false)])
            ->orderBy('urutan')
            ->orderBy('nama')
            ->orderBy('id')
            ->get()
            ->map(fn (KategoriMateriModel $kategori): array => [
                'id' => (int) $kategori->id,
                'nama' => $kategori->nama,
                'deskripsi' => $kategori->deskripsi,
                'urutan' => (int) $kategori->urutan,
                'is_aktif' => (bool) $kategori->is_aktif,
                'jumlah_materi' => (int) $kategori->materi_count,
            ])
            ->all();
    }

    public function simpanKategori(array $data): array
    {
        $kategori = KategoriMateriModel::create(array_merge([
            'deskripsi' => null,
            'urutan' => 0,
            'is_aktif' => true,
            'is_delete' => false,
        ], $data));

        $kategori->loadCount(['materi' => fn ($query) => $query->where('is_delete', false)]);

        return $this->kategoriToArray($kategori);
    }

    public function ubahKategori(int $id, array $data): ?array
    {
        $kategori = KategoriMateriModel::query()->where('is_delete', false)->find($id);
        if ($kategori === null) {
            return null;
        }

        $kategori->update($data);
        $kategori->loadCount(['materi' => fn ($query) => $query->where('is_delete', false)]);

        return $this->kategoriToArray($kategori);
    }

    public function hapusKategori(int $id): bool
    {
        return DB::transaction(function () use ($id): bool {
            $kategori = KategoriMateriModel::query()
                ->where('is_delete', false)
                ->lockForUpdate()
                ->find($id);

            if ($kategori === null) {
                return false;
            }

            $digunakan = MateriPelatihanModel::query()
                ->where('kategori_materi_id', $kategori->id)
                ->where('is_delete', false)
                ->where('is_aktif', true)
                ->lockForUpdate()
                ->exists();

            if ($digunakan) {
                throw ValidationException::withMessages([
                    'kategori' => 'Kategori tidak dapat dihapus karena masih digunakan oleh materi aktif.',
                ]);
            }

            $kategori->update(['is_delete' => true]);

            return true;
        });
    }

    public function materi(): array
    {
        return $this->materiQuery()
            ->orderBy('id_index')
            ->orderBy('id')
            ->get()
            ->map(fn (MateriPelatihanModel $materi): array => $this->materiToArray($materi))
            ->all();
    }

    public function findMateri(string $id): ?array
    {
        $materi = $this->materiQuery()->find($id);

        return $materi === null ? null : $this->materiToArray($materi);
    }

    public function simpanMateri(array $data): array
    {
        $values = array_merge([
            'kategori_materi_id' => null,
            'deskripsi' => null,
            'id_index' => 0,
            'is_aktif' => true,
            'is_delete' => false,
        ], $data);

        return DB::transaction(function () use ($values): array {
            $materi = MateriPelatihanModel::query()->lockForUpdate()->find($values['id']);
            if ($materi === null) {
                $materi = MateriPelatihanModel::create($values);
            } else {
                $materi->update($values);
            }

            $result = $this->findMateri($materi->id);
            if ($result === null) {
                throw new RuntimeException('Materi gagal disimpan.');
            }

            return $result;
        });
    }

    public function ubahMateri(string $id, array $data): ?array
    {
        unset($data['id']);
        $materi = $this->materiQuery()->find($id);
        if ($materi === null) {
            return null;
        }

        $materi->update($data);

        return $this->findMateri($id);
    }

    public function hapusMateri(string $id): bool
    {
        $paths = DB::transaction(function () use ($id): ?array {
            $materi = $this->materiQuery()->lockForUpdate()->find($id);
            if ($materi === null) {
                return null;
            }

            $paths = MateriFileModel::query()
                ->where('materi_id', $id)
                ->where('is_delete', false)
                ->pluck('path')
                ->all();

            $materi->update(['is_delete' => true]);
            MateriModulModel::query()->where('materi_id', $id)->where('is_delete', false)->update(['is_delete' => true]);
            MateriFileModel::query()->where('materi_id', $id)->where('is_delete', false)->update(['is_delete' => true]);
            $this->rapikanUrutanMateri();

            return $paths;
        });

        if ($paths === null) {
            return false;
        }

        $this->hapusFileTersimpan($paths);

        return true;
    }

    private function rapikanUrutanMateri(): void
    {
        $materi = MateriPelatihanModel::query()
            ->where('is_delete', false)
            ->orderBy('id_index')
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

        foreach ($materi as $index => $item) {
            $urutan = $index + 1;
            if ((int) $item->id_index !== $urutan) {
                $item->update(['id_index' => $urutan]);
            }
        }
    }

    public function tambahModul(string $materiId, array $data): ?array
    {
        return DB::transaction(function () use ($materiId, $data): ?array {
            $materi = $this->materiQuery()->lockForUpdate()->find($materiId);
            if ($materi === null) {
                return null;
            }

            $fileIds = $this->validasiFileModul($materiId, $data['repository_ids'] ?? []);
            unset($data['repository_ids']);

            $modul = MateriModulModel::create(array_merge([
                'materi_id' => $materiId,
                'deskripsi' => null,
                'urutan' => 0,
                'is_aktif' => true,
                'is_delete' => false,
            ], $data));

            $this->tautkanFileModul($modul->id, $materiId, $fileIds);

            return $this->modulToArray($modul);
        });
    }

    public function ubahModul(int $id, array $data): ?array
    {
        return DB::transaction(function () use ($id, $data): ?array {
            $modul = $this->modulQuery()->lockForUpdate()->find($id);
            if ($modul === null) {
                return null;
            }

            $fileIds = array_key_exists('repository_ids', $data)
                ? $this->validasiFileModul($modul->materi_id, $data['repository_ids'])
                : null;
            unset($data['repository_ids']);

            $modul->update($data);
            if ($fileIds !== null) {
                $this->tautkanFileModul($modul->id, $modul->materi_id, $fileIds);
            }

            return $this->modulToArray($modul);
        });
    }

    public function hapusModul(int $id): bool
    {
        return DB::transaction(function () use ($id): bool {
            $modul = $this->modulQuery()->lockForUpdate()->find($id);
            if ($modul === null) {
                return false;
            }

            $modul->update(['is_delete' => true]);
            MateriFileModel::query()
                ->where('materi_modul_id', $modul->id)
                ->where('is_delete', false)
                ->update(['materi_modul_id' => null]);

            return true;
        });
    }

    private function validasiFileModul(string $materiId, array $fileIds): array
    {
        $ids = array_values(array_unique(array_map('intval', $fileIds)));
        if ($ids === []) {
            return [];
        }

        $jumlah = MateriFileModel::query()
            ->where('materi_id', $materiId)
            ->where('is_delete', false)
            ->whereIn('id', $ids)
            ->count();

        if ($jumlah !== count($ids)) {
            throw ValidationException::withMessages([
                'repository_ids' => 'File repository harus milik materi yang sama dan belum dihapus.',
            ]);
        }

        return $ids;
    }

    private function tautkanFileModul(int $modulId, string $materiId, array $fileIds): void
    {
        MateriFileModel::query()
            ->where('materi_id', $materiId)
            ->where('materi_modul_id', $modulId)
            ->whereNotIn('id', $fileIds)
            ->update(['materi_modul_id' => null]);

        if ($fileIds !== []) {
            MateriFileModel::query()
                ->where('materi_id', $materiId)
                ->whereIn('id', $fileIds)
                ->update(['materi_modul_id' => $modulId]);
        }
    }

    public function repository(): array
    {
        return MateriFileModel::query()
            ->where('materi_repository.is_delete', false)
            ->whereHas('materi', fn ($query) => $query->where('materi.is_delete', false))
            ->with([
                'materi:id,nama_materi',
                'modul' => fn ($query) => $query->where('materi_modul.is_delete', false),
            ])
            ->orderBy('materi_repository.created_at', 'desc')
            ->orderBy('materi_repository.id', 'desc')
            ->get()
            ->map(fn (MateriFileModel $file): array => $this->fileToArray($file))
            ->all();
    }

    public function simpanRepository(int $uploadedBy, array $data, UploadedFile $file): array
    {
        $materi = MateriPelatihanModel::query()
            ->where('id', $data['materi_id'])
            ->where('is_delete', false)
            ->where('is_aktif', true)
            ->lockForUpdate()
            ->first();

        if ($materi === null) {
            throw ValidationException::withMessages([
                'materi_id' => 'Materi tidak ditemukan, sudah dihapus, atau tidak aktif.',
            ]);
        }

        $judulModul = $data['judul_modul'] ?? null;
        unset($data['judul_modul']);

        $modulId = $data['materi_modul_id'] ?? null;
        if ($judulModul === null && $modulId !== null) {
            $modul = MateriModulModel::query()
                ->where('id', $modulId)
                ->where('materi_id', $materi->id)
                ->where('is_delete', false)
                ->where('is_aktif', true)
                ->exists();

            if (! $modul) {
                throw ValidationException::withMessages([
                    'materi_modul_id' => 'Modul harus milik materi yang dipilih serta aktif dan tidak terhapus.',
                ]);
            }
        }

        $extension = strtolower($file->getClientOriginalExtension());
        if (! in_array($extension, self::EXTENSIONS, true)) {
            throw ValidationException::withMessages([
                'file' => 'Ekstensi file tidak didukung.',
            ]);
        }

        $originalName = $file->getClientOriginalName();
        if (Str::length($originalName) > 255) {
            throw ValidationException::withMessages([
                'file' => 'Nama file asli maksimal 255 karakter.',
            ]);
        }

        $filename = Str::uuid()->toString().'.'.$extension;
        $path = $file->storeAs(self::FOLDER, $filename, 'public');
        if ($path === false) {
            throw new RuntimeException('File gagal disimpan.');
        }

        try {
            $item = DB::transaction(function () use ($materi, $judulModul, $modulId, $data, $originalName, $path, $file, $uploadedBy): MateriFileModel {
                if ($judulModul !== null) {
                    $urutan = (int) MateriModulModel::query()
                        ->where('materi_id', $materi->id)
                        ->where('is_delete', false)
                        ->max('urutan') + 1;
                    $modul = MateriModulModel::create([
                        'materi_id' => $materi->id,
                        'nama' => $judulModul,
                        'deskripsi' => null,
                        'urutan' => $urutan,
                        'is_aktif' => true,
                        'is_delete' => false,
                    ]);
                    $modulId = $modul->id;
                }

                return MateriFileModel::create([
                    'materi_id' => $materi->id,
                    'materi_modul_id' => $modulId,
                    'nama_file' => $data['nama_file'] ?? $judulModul ?? $originalName,
                    'original_name' => $originalName,
                    'path' => $path,
                    'mime' => $file->getMimeType(),
                    'ukuran' => $file->getSize(),
                    'uploaded_by' => $uploadedBy,
                    'is_delete' => false,
                ]);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($path);
            throw $exception;
        }

        $item->load(['materi:id,nama_materi', 'modul']);

        return $this->fileToArray($item);
    }

    public function findFile(int $id): ?MateriFileModel
    {
        $file = MateriFileModel::query()
            ->where('materi_repository.is_delete', false)
            ->whereHas('materi', fn ($query) => $query->where('materi.is_delete', false))
            ->find($id);

        return $file !== null && $this->pathAman($file->path) ? $file : null;
    }

    public function pathPdf(MateriFileModel $file): ?string
    {
        $disk = Storage::disk('public');
        $ext = strtolower(pathinfo($file->path, PATHINFO_EXTENSION));
        if ($ext === 'pdf') {
            return $file->path;
        }
        if ($file->pdf_path !== null && $this->pathAman($file->pdf_path) && $disk->exists($file->pdf_path)) {
            return $file->pdf_path;
        }
        if ($ext === 'zip') {
            return null;
        }

        $tmp = (new KonversiPdf())->konversi($disk->path($file->path), $ext);
        if ($tmp === null) {
            return null;
        }

        try {
            $stream = fopen($tmp, 'rb');
            if ($stream === false) {
                return null;
            }
            $target = self::FOLDER.'/'.pathinfo($file->path, PATHINFO_FILENAME).'.pdf';
            $disk->put($target, $stream);
            fclose($stream);
            $file->forceFill(['pdf_path' => $target])->save();

            return $target;
        } catch (Throwable) {
            return null;
        } finally {
            @unlink($tmp);
        }
    }

    public function hapusFile(int $id): bool
    {
        $paths = DB::transaction(function () use ($id): ?array {
            $file = MateriFileModel::query()
                ->where('is_delete', false)
                ->lockForUpdate()
                ->find($id);

            if ($file === null || ! $this->pathAman($file->path)) {
                return null;
            }

            $file->update(['is_delete' => true]);

            return array_values(array_filter([$file->path, $file->pdf_path]));
        });

        if ($paths === null) {
            return false;
        }

        $this->hapusFileTersimpan($paths);

        return true;
    }

    private function materiQuery(): Builder
    {
        return MateriPelatihanModel::query()
            ->where('materi.is_delete', false)
            ->with([
                'kategoriMateri',
                'modul' => fn ($query) => $query
                    ->where('materi_modul.is_delete', false)
                    ->orderBy('materi_modul.urutan')
                    ->orderBy('materi_modul.id'),
            ])
            ->withCount(['repositoryFiles' => fn ($query) => $query->where('materi_repository.is_delete', false)]);
    }

    private function modulQuery(): Builder
    {
        return MateriModulModel::query()
            ->where('materi_modul.is_delete', false)
            ->whereHas('materi', fn ($query) => $query->where('materi.is_delete', false));
    }

    private function kategoriToArray(KategoriMateriModel $kategori): array
    {
        return [
            'id' => (int) $kategori->id,
            'nama' => $kategori->nama,
            'deskripsi' => $kategori->deskripsi,
            'urutan' => (int) $kategori->urutan,
            'is_aktif' => (bool) $kategori->is_aktif,
            'jumlah_materi' => (int) ($kategori->materi_count ?? 0),
        ];
    }

    private function materiToArray(MateriPelatihanModel $materi): array
    {
        $kategori = $materi->kategoriMateri !== null && ! $materi->kategoriMateri->is_delete
            ? $materi->kategoriMateri
            : null;

        return [
            'id' => $materi->id,
            'nama_materi' => $materi->nama_materi,
            'kategori_materi_id' => $materi->kategori_materi_id === null ? null : (int) $materi->kategori_materi_id,
            'kategori' => $kategori === null ? null : [
                'id' => (int) $kategori->id,
                'nama' => $kategori->nama,
            ],
            'deskripsi' => $materi->deskripsi,
            'id_index' => $materi->id_index === null ? null : (int) $materi->id_index,
            'is_aktif' => (bool) $materi->is_aktif,
            'jumlah_modul' => $materi->modul->count(),
            'jumlah_file' => (int) $materi->repository_files_count,
            'modul' => $materi->modul
                ->map(fn (MateriModulModel $modul): array => $this->modulToArray($modul))
                ->all(),
        ];
    }

    private function modulToArray(MateriModulModel $modul): array
    {
        return [
            'id' => (int) $modul->id,
            'materi_id' => $modul->materi_id,
            'nama' => $modul->nama,
            'deskripsi' => $modul->deskripsi,
            'urutan' => (int) $modul->urutan,
            'is_aktif' => (bool) $modul->is_aktif,
        ];
    }

    private function fileToArray(MateriFileModel $file): array
    {
        return [
            'id' => (int) $file->id,
            'materi_id' => $file->materi_id,
            'materi_modul_id' => $file->materi_modul_id === null ? null : (int) $file->materi_modul_id,
            'nama_file' => $file->nama_file,
            'original_name' => $file->original_name,
            'mime' => $file->mime,
            'ukuran' => (int) $file->ukuran,
            'bisa_pdf' => strtolower(pathinfo($file->path, PATHINFO_EXTENSION)) !== 'zip',
            'url' => '/api/v1/instruktur/master-pelatihan/repository/'.$file->id.'/unduh',
            'created_at' => $file->created_at?->toIso8601String(),
            'materi' => [
                'id' => $file->materi->id,
                'nama_materi' => $file->materi->nama_materi,
            ],
            'modul' => $file->modul === null ? null : [
                'id' => (int) $file->modul->id,
                'nama' => $file->modul->nama,
            ],
        ];
    }

    private function pathAman(?string $path): bool
    {
        return $path !== null
            && str_starts_with($path, self::FOLDER.'/')
            && ! str_contains($path, '\\')
            && ! str_contains($path, "\0")
            && ! in_array('..', explode('/', $path), true);
    }

    private function hapusFileTersimpan(array $paths): void
    {
        $safe = array_values(array_filter($paths, fn (string $path): bool => $this->pathAman($path)));
        if ($safe === []) {
            return;
        }

        $disk = Storage::disk('public');
        $existing = array_values(array_filter($safe, fn (string $path): bool => $disk->exists($path)));
        if ($existing !== [] && ! $disk->delete($existing)) {
            throw new RuntimeException('File gagal dihapus dari penyimpanan.');
        }
    }
}
