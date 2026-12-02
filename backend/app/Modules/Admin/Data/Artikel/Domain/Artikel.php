<?php

namespace App\Modules\Admin\Data\Artikel\Domain;

/**
 * Entitas modul Artikel. Field sengaja belum diisi:
 * skema database admin yang berjalan belum tersedia.
 */
final class Artikel
{
    public function __construct(
        public readonly ?int $id = null,
        public readonly ?int $kategoriArtikelId = null,
        public readonly string $judul = '',
        public readonly ?string $slug = null,
        public readonly string $keterangan = '',
        public readonly ?string $konten = null,
        public readonly ?string $ringkasan = null,
        public readonly ?string $gambarUtama = null,
        public readonly ?string $penulis = null,
        public readonly ?string $tanggalPublikasi = null,
        public readonly bool $isAktif = true,
        public readonly ?string $lokasi = null,
        public readonly ?int $createdBy = null,
        public readonly ?string $sesiId = null,
        public readonly bool $isDelete = false,
        public readonly ?string $createdAt = null,
        public readonly ?string $updatedAt = null,
        public readonly array $kategoriIds = [],
    ) {}

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'kategori_artikel_id' => $this->kategoriArtikelId,
            'kategori_ids' => $this->kategoriIds,
            'judul' => $this->judul,
            'slug' => $this->slug,
            'keterangan' => $this->keterangan,
            'konten' => $this->konten,
            'ringkasan' => $this->ringkasan,
            'gambar_utama' => $this->gambarUtama,
            'penulis' => $this->penulis,
            'tanggal_publikasi' => $this->tanggalPublikasi,
            'is_aktif' => $this->isAktif,
            'lokasi' => $this->lokasi,
            'created_by' => $this->createdBy,
            'sesi_id' => $this->sesiId,
            'is_delete' => $this->isDelete,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}
