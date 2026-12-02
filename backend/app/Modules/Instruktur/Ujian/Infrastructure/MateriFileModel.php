<?php

namespace App\Modules\Instruktur\Ujian\Infrastructure;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MateriFileModel extends Model
{
    protected $table = 'materi_repository';

    protected $fillable = [
        'materi_id',
        'materi_modul_id',
        'nama_file',
        'original_name',
        'path',
        'pdf_path',
        'mime',
        'ukuran',
        'uploaded_by',
        'is_delete',
    ];

    protected $casts = [
        'materi_modul_id' => 'integer',
        'ukuran' => 'integer',
        'uploaded_by' => 'integer',
        'is_delete' => 'boolean',
    ];

    public function materi(): BelongsTo
    {
        return $this->belongsTo(MateriPelatihanModel::class, 'materi_id');
    }

    public function modul(): BelongsTo
    {
        return $this->belongsTo(MateriModulModel::class, 'materi_modul_id');
    }
}
