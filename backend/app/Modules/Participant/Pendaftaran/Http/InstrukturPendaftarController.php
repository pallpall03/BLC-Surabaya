<?php

namespace App\Modules\Participant\Pendaftaran\Http;

use App\Http\Controllers\Controller;
use App\Modules\Instruktur\DaftarHadir\Contracts\DaftarHadirRepository;
use App\Modules\Participant\Pendaftaran\Application\PendaftaranKelasService;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Pendaftar online sebuah kelas, dilihat dan diproses oleh instruktur pemilik kelas. */
final class InstrukturPendaftarController extends Controller
{
    public function __construct(
        private readonly PendaftaranKelasService $service,
        private readonly DaftarHadirRepository $kelas,
    ) {
    }

    /** GET /instruktur/daftar-hadir/kelas/{id}/pendaftar */
    public function index(Request $request, int $id): JsonResponse
    {
        $data = $this->service->pendaftarKelas($this->instrukturId($request), $id);

        return $data === null ? $this->tidakDitemukan() : response()->json(['data' => $data]);
    }

    /** PATCH /instruktur/daftar-hadir/kelas/{id}/pendaftar/{pendaftaranId}  body: aksi = terima|tolak */
    public function proses(Request $request, int $id, int $pendaftaranId): JsonResponse
    {
        $input = $request->validate([
            'aksi' => ['required', 'in:terima,tolak'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ], [
            'aksi.required' => 'Aksi wajib diisi.',
            'aksi.in' => 'Aksi harus terima atau tolak.',
        ]);

        $hasil = $this->service->prosesPendaftaran(
            $this->instrukturId($request),
            $id,
            $pendaftaranId,
            $input['aksi'],
            $input['catatan'] ?? null,
        );

        if ($hasil === null) {
            return $this->tidakDitemukan();
        }

        return response()->json([
            'message' => $input['aksi'] === 'terima'
                ? 'Peserta divalidasi dan masuk ke kelas.'
                : 'Pendaftaran ditolak.',
            'data' => $hasil,
        ]);
    }

    private function instrukturId(Request $request): int
    {
        $userId = $request->user()?->getAuthIdentifier();
        $instrukturId = $userId === null ? null : $this->kelas->resolveInstrukturId((string) $userId);

        if ($instrukturId === null) {
            throw new HttpResponseException(response()->json([
                'message' => 'Akun instruktur ini tidak memiliki data tim BLC aktif dengan role instruktur.',
            ], 403));
        }

        return $instrukturId;
    }

    private function tidakDitemukan(): JsonResponse
    {
        return response()->json(['message' => 'Kelas atau pendaftaran tidak ditemukan.'], 404);
    }
}
