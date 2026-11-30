<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MateriModulModel extends Model
{
    protected $table = 'materi_modul';

    protected $fillable = [
        'materi_id',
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

    public function materi(): BelongsTo
    {
        return $this->belongsTo(MateriPelatihanModel::class, 'materi_id');
    }

    public function repositoryFiles(): HasMany
    {
        return $this->hasMany(MateriFileModel::class, 'materi_modul_id');
    }
}
