<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriMateriModel extends Model
{
    protected $table = 'kategori_materi';

    protected $fillable = [
        'nama',
        'deskripsi',
        'urutan',
        'is_aktif',
        'is_delete',
    ];

    protected $casts = [
        'urutan' => 'integer',
        'is_aktif' => 'boolean',
        'is_delete' => 'boolean',
    ];

    public function materi(): HasMany
    {
        return $this->hasMany(MateriPelatihanModel::class, 'kategori_materi_id');
    }
}
