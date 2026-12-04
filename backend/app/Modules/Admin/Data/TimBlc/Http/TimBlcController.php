<?php

namespace App\Modules\Admin\Data\TimBlc\Http;

use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Support\CakupanAkses;
use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class TimBlcController extends Controller
{
    public function __construct(
        private readonly TimBlcRepository $repository
    ) {}

    public function index(Request $request): JsonResponse
    {
        // Endpoint ini publik: jangan pernah mengembalikan email/phone/username.
        // Data lengkap tersedia lewat GET /tim-blc/admin (khusus superadmin).
        return $this->aktif();
    }

    public function daftarAdmin(Request $request): JsonResponse
    {
        // Hanya ambil anggota dengan lokasi_blc_id = BLC milik ketua tim ini
        $cakupan = CakupanAkses::dapatkan();

        if ($cakupan === null) {
            // Superadmin: tanpa batas
            return response()->json(['data' => $this->repository->all()]);
        } elseif ($cakupan === false) {
            // Ketua tim tanpa BLC terkait
            return response()->json(['message' => 'Akun ketua tim belum terhubung ke BLC'], 403);
        } else {
            // Ketua tim: filter sesuai lokasi_blc_id-nya
            $tim = $this->repository->getByLokasiBlcId($cakupan);
            return response()->json(['data' => $tim]);
        }
    }

    public function aktif(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dapatkan();

        if ($cakupan !== null && $cakupan !== false) {
            // Ketua tim: filter sesuai lokasi_blc_id-nya
            $tim = $this->repository->getByLokasiBlcIdAktif($cakupan);
            return response()->json(['data' => array_map(fn (TimBlc $item) => $this->publik($item), $tim)]);
        }

        $tim = $this->repository->getAktif();
        return response()->json(['data' => array_map(fn (TimBlc $item) => $this->publik($item), $tim)]);
    }

    public function cakupan(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dapatkan();

        if ($cakupan === null) {
            // Superadmin: bisa ambil semua, tapi kembalikan BLC milik superadmin
            // Untuk sekarang, kita ambil BLC pertama atau kembalikan struktur kosong
            $blc = $this->repository->all()->first();
            if ($blc) {
                $nama = $blc->namaLokasi ?? ($blc->lokasiBlcId ? 'BLC ID ' . $blc->lokasiBlcId : 'Tanpa nama');
                return response()->json(['data' => ['lokasi_blc_id' => $blc->lokasi_blc_id, 'nama_blc' => $nama]]);
            }
            return response()->json(['data' => ['lokasi_blc_id' => null, 'nama_blc' => null]]);
        } elseif ($cakupan === false) {
            // Ketua tim tanpa BLC terkait
            return response()->json(['data' => ['lokasi_blc_id' => null, 'nama_blc' => null]]);
        } else {
            // Ketua tim: kembalikan BLC milik dirinya
            $tim = $this->repository->findByLokasiBlcId($cakupan);
            if ($tim) {
                return response()->json(['data' => ['lokasi_blc_id' => $tim->lokasiBlcId, 'nama_blc' => $tim->namaLokasi ?? 'BLC Milik']]);
            }
            return response()->json(['data' => ['lokasi_blc_id' => null, 'nama_blc' => null]]);
        }
    }

    public function store(Request $request): JsonResponse
    {
        // Ketua tim harus paksa role jadi instruktur dan lokasi_blc_id = BLC miliknya
        $cakupan = CakupanAkses::dapatkan();

        if ($cakupan === false) {
            // Ketua tim tanpa BLC terkait - reject
            return response()->json(['message' => 'Akun ketua tim belum terhubung ke BLC'], 403);
        }

        // Force role = instruktur
        $role = 'instruktur';

        // Force lokasi_blc_id = BLC milik ketua tim ini (abaikan nilai dari request)
        $lokasiBlcId = $cakupan;

        // Validasi: hanya nama_lengkap wajib, role dan lokasi_blc_id akan di-force
        $validated = $request->validate([
            'nama_lengkap' => 'required|string|max:255',
            'role' => 'sometimes|string|max:100',  // akan di-overwrite jadi instruktur
            'lokasi_blc_id' => 'sometimes|integer',  // akan di-overwrite jadi BLC milik ketua tim
            'avatar' => 'nullable|string',
            'gender' => 'nullable|string|in:L,P',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'username' => 'nullable|string|max:100',
            'is_delete' => 'sometimes|boolean',
        ], [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
        ]);

        // Force role dan lokasi_blc_id setelah validasi
        $validated['role'] = $role;
        $validated['lokasi_blc_id'] = $lokasiBlcId;

        // Pastikan email bukan akun non-instruktur
        if ($role === 'instruktur') {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email'] ?? null);
        }

        $tim = $this->repository->create($validated);
        return response()->json(['data' => $tim], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $tim = $this->repository->find($id);
        if (!$tim) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }

        // Ketua tim hanya boleh melihat anggota BLC-nya sendiri
        $cakupan = CakupanAkses::dapatkan();
        if ($cakupan !== null && $cakupan !== false && $tim->lokasiBlcId != $cakupan) {
            return response()->json(['message' => 'Akses ditolak: bukan anggota BLC Anda'], 403);
        }

        if (! $this->admin($request) && $tim->isDelete) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }
        return response()->json(['data' => $this->publik($tim)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $existing = $this->repository->find($id);
        if (!$existing) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
        }

        // Ketua tim hanya boleh mengupdate anggota BLC-nya sendiri
        $cakupan = CakupanAkses::dapatkan();
        if ($cakupan !== null && $cakupan !== false && $existing->lokasiBlcId != $cakupan) {
            return response()->json(['message' => 'Akses ditolak: bukan anggota BLC Anda'], 403);
        }

        // Force role = instruktur untuk ketua tim
        $role = 'instruktur';
        if ($request->user() && in_array('ketua_tim', $request->user()->roles->pluck('slug')->toArray())) {
            $role = 'instruktur';
        }

        // Penentuan apakah request hanya mengandung is_delete (status update saja)
        $hanyaStatus = array_keys($request->all()) === ['is_delete'];

        // Rule email wajib: hanya jika role instruktur DAN ada perubahan data identitas
        // Request yang hanya mengandung lokasi_blc_id dan/atau is_delete tidak boleh memicu error email wajib
        $emailWajib = $role === 'instruktur' && !$hanyaStatus
            && ($request->has('email') || empty($existing->email));

        // Build rules - whitelist field yang boleh diubah
        $rules = [
            'nama_lengkap' => 'sometimes|required|string|max:255',
            'role' => 'sometimes|string|max:100',
            'lokasi_blc_id' => 'nullable|integer',
            'avatar' => 'nullable|string',
            'email' => [
                Rule::requiredIf($emailWajib),
                'nullable',
                'email',
                'max:255',
                Rule::unique('tim_blc', 'email')->ignore($id)->where('is_delete', false),
            ],
            'phone' => 'nullable|string|max:50',
            'gender' => 'nullable|string|in:L,P',
            'username' => 'nullable|string|max:100',
            'is_delete' => 'sometimes|boolean',
        ];

        // Force role menjadi instruktur setelah validasi
        $validated = $request->validate($rules, [
            'email.required' => 'Email wajib diisi untuk Instruktur.',
            'email.unique' => 'Email sudah dipakai akun atau personil lain.',
        ]);

        // Force role setelah validasi - ini yang penting agar ketua tim tidak bisa ganti role
        $validated['role'] = $role;

        // LOGIC BARU: lokasi_blc_id hanya boleh bernilai BLC-nya sendiri atau null
        // Jika user coba pindahkan ke BLC lain, blokir
        if (isset($validated['lokasi_blc_id']) && $validated['lokasi_blc_id'] !== null) {
            // Cek apakah lokasi_blc_id ini sesuai dengan BLC milik user ini
            $timBlcUser = \App\Modules\Admin\Data\TimBlc\Infrastructure\TimBlcModel::query()
                ->where('user_id', $request->user('api')?->id ?? null)
                ->where('is_delete', false)
                ->first();

            if ($timBlcUser && $timBlcUser->lokasi_blc_id != $validated['lokasi_blc_id']) {
                return response()->json([
                    'message' => 'Tidak dapat memindahkan ke BLC lain. Anggota hanya boleh berada di BLC milik ketua tim ini.',
                ], 403);
            }
        }

        // Pastikan email bukan akun non-instruktur
        if ($role === 'instruktur' && !empty($validated['email']) && !$existing->userId) {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email']);
        }

        $tim = $this->repository->update($id, $validated);
        return response()->json(['data' => $tim]);
    }

    public function destroy(int $id): JsonResponse
    {
        // DELETE tetap hanya superadmin
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    /** Email disimpan huruf kecil tanpa spasi agar pencocokan dengan users.email konsisten. */
    private function normalisasiEmail(Request $request): void
    {
        if ($request->has('email')) {
            $email = strtolower(trim((string) $request->input('email')));
            $request->merge(['email' => $email === '' ? null : $email]);
        }
    }

    /** Email instruktur tidak boleh sama dengan akun yang rolenya bukan instruktur. */
    private function pastikanEmailBukanAkunNonInstruktur(?string $email): void
    {
        if (!$email) {
            return;
        }

        $user = \App\Models\User::with('role')->where('email', $email)->first();
        if ($user && ($user->role?->slug ?? null) !== 'instruktur') {
            throw ValidationException::withMessages([
                'email' => 'Email ini sudah dipakai akun dengan peran lain.',
            ]);
        }
    }

    /** @return array<string, mixed> */
    private function publik(TimBlc $tim): array
    {
        return [
            'id' => $tim->id,
            'namaLengkap' => $tim->namaLengkap,
            'role' => $tim->role,
            'avatar' => $tim->avatar,
            'lokasiBlcId' => $tim->lokasiBlcId,
            'namaLokasi' => $tim->namaLokasi,
        ];
    }
}
}