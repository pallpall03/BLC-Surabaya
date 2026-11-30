<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MateriPelatihanModel extends Model
{
    protected $table = 'materi';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'id',
        'nama_materi',
        'kategori_materi_id',
        'deskripsi',
        'id_index',
        'is_aktif',
        'is_delete',
    ];

    protected $casts = [
        'kategori_materi_id' => 'integer',
        'id_index' => 'integer',
        'is_aktif' => 'boolean',
        'is_delete' => 'boolean',
    ];

    public function kategoriMateri(): BelongsTo
    {
        return $this->belongsTo(KategoriMateriModel::class, 'kategori_materi_id');
    }

    public function modul(): HasMany
    {
        return $this->hasMany(MateriModulModel::class, 'materi_id');
    }

    public function repositoryFiles(): HasMany
    {
        return $this->hasMany(MateriFileModel::class, 'materi_id');
    }
}
