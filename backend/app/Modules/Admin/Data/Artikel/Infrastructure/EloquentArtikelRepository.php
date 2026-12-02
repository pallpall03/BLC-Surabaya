<?php

namespace App\Modules\Admin\Data\Artikel\Infrastructure;

use App\Modules\Admin\Data\Artikel\Contracts\ArtikelRepository;
use App\Modules\Admin\Data\Artikel\Domain\Artikel;
use App\Modules\Admin\Data\Artikel\Domain\ArtikelFoto;
use App\Modules\Admin\Data\Artikel\Infrastructure\ArtikelModel;
use App\Modules\Admin\Data\Artikel\Infrastructure\ArtikelFotoModel;

/** Implementasi Repository untuk Artikel menggunakan Eloquent. */
final class EloquentArtikelRepository implements ArtikelRepository
{
    public function all(): array
    {
        return ArtikelModel::with('kategoris')
            ->aktif()
            ->latest()
            ->get()
            ->map(fn ($m) => $this->toDomain($m))
            ->all();
    }

    public function find(int $id): mixed
    {
        $model = ArtikelModel::with('kategoris')->aktif()->find($id);
        return $model ? $this->toDomain($model) : null;
    }

    public function create(array $data): mixed
    {
        $kategoriIds = $data['kategori_ids'] ?? null;
        unset($data['kategori_ids']);

        $model = ArtikelModel::create($data);
        if (is_array($kategoriIds)) {
            $model->kategoris()->sync($kategoriIds);
        } elseif (!empty($model->kategori_artikel_id)) {
            $model->kategoris()->sync([(int) $model->kategori_artikel_id]);
        }

        return $this->toDomain($model->fresh(['kategoris']));
    }

    public function update(int $id, array $data): mixed
    {
        $kategoriIds = $data['kategori_ids'] ?? null;
        unset($data['kategori_ids']);

        $model = ArtikelModel::aktif()->findOrFail($id);
        $model->update($data);

        if (is_array($kategoriIds)) {
            $model->kategoris()->sync($kategoriIds);
        }

        return $this->toDomain($model->fresh(['kategoris']));
    }

    public function delete(int $id): void
    {
        ArtikelModel::findOrFail($id)->update(['is_delete' => true]);
    }

    public function getByKategori(int $kategoriArtikelId): array
    {
        return ArtikelModel::with('kategoris')
            ->published()
            ->where(function ($query) use ($kategoriArtikelId): void {
                $query->where('kategori_artikel_id', $kategoriArtikelId)
                    ->orWhereHas('kategoris', fn ($kq) => $kq->where('kategori_artikel.id', $kategoriArtikelId));
            })
            ->latest()
            ->get()
            ->map(fn ($m) => $this->toDomain($m))
            ->all();
    }

    public function getLatest(int $limit = 10): array
    {
        return ArtikelModel::with('kategoris')
            ->published()
            ->latest()
            ->limit($limit)
            ->get()
            ->map(fn ($m) => $this->toDomain($m))
            ->all();
    }

    public function getArtikelWithFotos(int $id): mixed
    {
        $model = ArtikelModel::with(['fotos', 'kategoris'])->aktif()->find($id);
        if (!$model) {
            return null;
        }

        $artikel = $this->toDomain($model);
        $fotos = $model->fotos->map(fn ($f) => new ArtikelFoto(
            id: $f->id,
            artikelId: $f->artikel_id,
            foto: $f->foto,
            createdAt: $f->created_at?->toIso8601String(),
            updatedAt: $f->updated_at?->toIso8601String(),
        ))->all();

        return ['artikel' => $artikel, 'fotos' => $fotos];
    }

    /** Convert Eloquent Model ke Domain Entity */
    private function toDomain(ArtikelModel $model): Artikel
    {
        $kategoriIds = $model->relationLoaded('kategoris')
            ? $model->kategoris->pluck('id')->map(fn ($id) => (int) $id)->values()->all()
            : [];

        if ($kategoriIds === [] && $model->kategori_artikel_id !== null) {
            $kategoriIds = [(int) $model->kategori_artikel_id];
        }

        return new Artikel(
            id: $model->id,
            kategoriArtikelId: $model->kategori_artikel_id !== null ? (int) $model->kategori_artikel_id : ($kategoriIds[0] ?? null),
            judul: $model->judul ?? '',
            slug: $model->slug,
            keterangan: $model->keterangan ?? '',
            konten: $model->konten,
            ringkasan: $model->ringkasan,
            gambarUtama: $model->gambar_utama,
            penulis: $model->penulis,
            tanggalPublikasi: $model->tanggal_publikasi?->toDateString(),
            isAktif: (bool) ($model->is_aktif ?? true),
            lokasi: $model->lokasi,
            createdBy: $model->created_by,
            sesiId: $model->sesi_id,
            isDelete: (bool) ($model->is_delete ?? false),
            createdAt: $model->created_at?->toIso8601String(),
            updatedAt: $model->updated_at?->toIso8601String(),
            kategoriIds: $kategoriIds,
        );
    }

    public function getAktif(): array
    {
        return $this->getPublished();
    }

    public function getPublished(): array
    {
        return ArtikelModel::with('kategoris')
            ->published()
            ->latest()
            ->get()
            ->map(fn ($m) => $this->toDomain($m))
            ->all();
    }
}
