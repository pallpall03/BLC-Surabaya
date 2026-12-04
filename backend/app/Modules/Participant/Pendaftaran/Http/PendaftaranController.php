<?php

namespace App\Modules\Participant\Pendaftaran\Http;

use App\Http\Controllers\Controller;
use App\Modules\Participant\Pendaftaran\Application\PendaftaranKelasService;
use App\Modules\Participant\Pendaftaran\Http\Requests\DaftarKelasRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pendaftaran peserta ke kelas.
 * - publik : daftar kelas yang terbuka (untuk halaman "Pilih Jadwal" di landing page)
 * - peserta: daftar ke kelas, lihat status, batalkan
 */
final class PendaftaranController extends Controller
{
    public function __construct(private readonly PendaftaranKelasService $service)
    {
    }

    /** GET /publik/kelas-pendaftaran */
    public function kelasTerbuka(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'lokasi_blc_id' => ['nullable', 'integer'],
            'materi_id' => ['nullable', 'string', 'max:50'],
            'tanggal' => ['nullable', 'date_format:Y-m-d'],
        ]);

        return response()->json($this->service->kelasTerbuka($filter));
    }

    /** GET /peserta/pendaftaran */
    public function saya(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->service->saya($request->user())]);
    }

    /** POST /peserta/pendaftaran */
    public function daftar(DaftarKelasRequest $request): JsonResponse
    {
        $hasil = $this->service->daftar($request->user(), $request->validated());

        $pesan = $hasil['status'] === 'diterima'
            ? 'Pendaftaran berhasil. Data Anda sudah valid dan Anda sudah masuk ke kelas.'
            : 'Pendaftaran berhasil dikirim. Menunggu validasi instruktur.';

        return response()->json(['message' => $pesan, 'data' => $hasil], 201);
    }

    /** DELETE /peserta/pendaftaran/{id} */
    public function batal(Request $request, int $id): JsonResponse
    {
        return response()->json([
            'message' => 'Pendaftaran dibatalkan.',
            'data' => $this->service->batal($request->user(), $id),
        ]);
    }
}
