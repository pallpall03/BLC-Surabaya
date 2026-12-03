<?php

namespace App\Modules\Participant\Pendaftaran\Infrastructure;

use App\Modules\Instruktur\DaftarHadir\Infrastructure\KelasModel;
use App\Modules\Instruktur\DaftarPeserta\Infrastructure\PesertaModel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PendaftaranKelasModel extends Model
{
    public const MENUNGGU = 'menunggu';
    public const DITERIMA = 'diterima';
    public const DITOLAK = 'ditolak';
    public const BATAL = 'batal';

    protected $table = 'pendaftaran_kelas';

    protected $fillable = ['kelas_id', 'peserta_id', 'status', 'catatan', 'diproses_at'];

    protected $casts = [
        'diproses_at' => 'datetime',
    ];

    public function kelas(): BelongsTo
    {
        return $this->belongsTo(KelasModel::class, 'kelas_id');
    }

    public function peserta(): BelongsTo
    {
        return $this->belongsTo(PesertaModel::class, 'peserta_id');
    }
}
