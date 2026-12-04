<?php

namespace App\Modules\Admin\Data\TimBlc\Http;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Modules\Admin\Data\TimBlc\Contracts\TimBlcRepository;
use App\Modules\Admin\Data\LokasiBlc\Infrastructure\LokasiBlcModel;
use App\Modules\Admin\Data\TimBlc\Domain\TimBlc;
use App\Modules\Admin\Support\CakupanAkses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
        $cakupan = CakupanAkses::dari($request->user('api'));

        if ($cakupan->tanpaBatas()) {
            return response()->json(['data' => $this->repository->all()]);
        }
        if (! $cakupan->terhubung()) {
            return $this->tolakBelumTerhubung();
        }

        // Ketua tim: hanya instruktur di BLC miliknya.
        return response()->json(['data' => $this->repository->getInstrukturByLokasi($cakupan->lokasiTunggal())]);
    }

    /** BLC milik ketua tim yang login. Superadmin tidak terikat BLC, jadi nilainya null. */
    public function cakupan(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dari($request->user('api'));

        if ($cakupan->tanpaBatas()) {
            return response()->json(['data' => ['lokasi_blc_id' => null, 'nama_blc' => null]]);
        }
        if (! $cakupan->terhubung()) {
            return $this->tolakBelumTerhubung();
        }

        $lokasiId = $cakupan->lokasiTunggal();

        return response()->json(['data' => [
            'lokasi_blc_id' => $lokasiId,
            'nama_blc' => LokasiBlcModel::query()->whereKey($lokasiId)->value('nama_blc'),
        ]]);
    }

    public function aktif(): JsonResponse
    {
        $tim = $this->repository->getAktif();
        return response()->json(['data' => array_map(fn (TimBlc $item) => $this->publik($item), $tim)]);
    }

    public function store(Request $request): JsonResponse
    {
        $cakupan = CakupanAkses::dari($request->user('api'));
        $terbatas = ! $cakupan->tanpaBatas();

        if ($terbatas && ! $cakupan->terhubung()) {
            return $this->tolakBelumTerhubung();
        }

        $this->normalisasiEmail($request);
        // Ketua tim selalu menambah instruktur; nilai role dari request diabaikan.
        $role = $terbatas ? 'instruktur' : ($request->input('role') ?: 'instruktur');

        $validated = $request->validate([
            'nama_lengkap' => 'required|string|max:255',
            'role' => 'sometimes|string|max:100',
            'lokasi_blc_id' => 'nullable|integer',
            'avatar' => 'nullable|string',
            // Email wajib & unik hanya untuk Instruktur (identitas untuk akun login di User Manager)
            'email' => [
                Rule::requiredIf($role === 'instruktur'),
                'nullable', 'email', 'max:255',
                Rule::unique('tim_blc', 'email')->where('is_delete', false),
            ],
            'phone' => 'nullable|string|max:50',
            'gender' => 'nullable|string|in:L,P',
            'is_delete' => 'sometimes|boolean',
        ], [
            'email.required' => 'Email wajib diisi untuk Instruktur.',
            'email.unique' => 'Email sudah dipakai personil Tim BLC lain.',
        ]);

        $validated['role'] = $role;

        if ($terbatas) {
            // Abaikan nilai dari request: BLC selalu BLC milik ketua tim, dan tidak boleh langsung nonaktif.
            $validated['lokasi_blc_id'] = $cakupan->lokasiTunggal();
            unset($validated['is_delete']);
        }

        if ($role === 'instruktur') {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email'] ?? null);
        }

        $tim = DB::transaction(function () use ($validated, $terbatas, $cakupan, $request) {
            $tim = $this->repository->create($validated);
            if ($terbatas) {
                $this->repository->catatRiwayat($tim->id, null, $cakupan->lokasiTunggal(), (int) $request->user('api')->id);
            }

            return $tim;
        });

        return response()->json(['data' => $tim], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $tim = $this->repository->find($id);
        if (!$tim) {
            return response()->json(['message' => 'Tim BLC not found'], 404);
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

        $cakupan = CakupanAkses::dari($request->user('api'));
        $terbatas = ! $cakupan->tanpaBatas();

        if ($terbatas) {
            if (! $cakupan->terhubung()) {
                return $this->tolakBelumTerhubung();
            }
            // Hanya instruktur di BLC miliknya yang boleh disentuh.
            if (! $cakupan->boleh($existing->lokasiBlcId) || ($existing->role ?? 'instruktur') !== 'instruktur') {
                return response()->json(['message' => 'Anggota ini bukan bagian dari BLC Anda'], 403);
            }
            // Role tidak boleh diubah oleh ketua tim.
            $request->request->remove('role');
            // BLC hanya boleh tetap BLC sendiri atau null (lepas).
            if ($request->filled('lokasi_blc_id') && ! $cakupan->boleh((int) $request->input('lokasi_blc_id'))) {
                return response()->json(['message' => 'Anggota tidak boleh ditempatkan di BLC lain'], 403);
            }
        }

        $this->normalisasiEmail($request);

        $role = $terbatas
            ? 'instruktur'
            : ($request->has('role') ? ($request->input('role') ?: 'instruktur') : ($existing->role ?? 'instruktur'));

        // Request yang hanya berisi lokasi_blc_id dan/atau is_delete (lepas, aktif/nonaktif)
        // bukan perubahan identitas: jangan dipaksa mengisi email.
        $kunci = array_keys($request->all());
        $hanyaStatus = $kunci !== [] && array_diff($kunci, ['is_delete', 'lokasi_blc_id']) === [];
        $emailWajib = $role === 'instruktur' && !$hanyaStatus
            && ($request->has('email') || empty($existing->email));

        $rules = [
            'nama_lengkap' => 'sometimes|required|string|max:255',
            'role' => 'sometimes|string|max:100',
            'lokasi_blc_id' => 'nullable|integer',
            'avatar' => 'nullable|string',
            'email' => [
                Rule::requiredIf($emailWajib),
                'nullable', 'email', 'max:255',
                Rule::unique('tim_blc', 'email')->ignore($id)->where('is_delete', false),
            ],
            'phone' => 'nullable|string|max:50',
            'gender' => 'nullable|string|in:L,P',
            'username' => 'nullable|string|max:100',
            'is_delete' => 'sometimes|boolean',
        ];

        // Email Tim BLC disalin ke users.email (email login) bila sudah tertaut ke akun
        if ($existing->userId) {
            $rules['email'][] = Rule::unique('users', 'email')->ignore($existing->userId);
        }

        $validated = $request->validate($rules, [
            'email.required' => 'Email wajib diisi untuk Instruktur.',
            'email.unique' => 'Email sudah dipakai akun atau personil lain.',
        ]);

        if ($terbatas) {
            unset($validated['role']);
        }

        if ($role === 'instruktur' && !empty($validated['email']) && !$existing->userId) {
            $this->pastikanEmailBukanAkunNonInstruktur($validated['email']);
        }

        $melepas = $terbatas
            && array_key_exists('lokasi_blc_id', $validated)
            && $validated['lokasi_blc_id'] === null
            && $existing->lokasiBlcId !== null;
        $menonaktifkan = $terbatas
            && ($validated['is_delete'] ?? false) === true
            && ! $existing->isDelete;

        if (($melepas || $menonaktifkan) && $this->repository->adaKelasAktif($id)) {
            return response()->json([
                'message' => 'Anggota masih memiliki kelas aktif, alihkan kelasnya dulu',
            ], 422);
        }

        $tim = DB::transaction(function () use ($id, $validated, $melepas, $existing, $request) {
            $tim = $this->repository->update($id, $validated);
            if ($melepas) {
                $this->repository->catatRiwayat($id, $existing->lokasiBlcId, null, (int) $request->user('api')->id);
            }

            return $tim;
        });

        return response()->json(['data' => $tim]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->repository->delete($id);
        return response()->json(['message' => 'Deleted']);
    }

    private function tolakBelumTerhubung(): JsonResponse
    {
        return response()->json(['message' => 'Akun ketua tim belum terhubung ke BLC'], 403);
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

    private function admin(Request $request): bool
    {
        try {
            return $request->user('api')?->hasRole(Role::SUPERADMIN) ?? false;
        } catch (\Throwable) {
            return false;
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